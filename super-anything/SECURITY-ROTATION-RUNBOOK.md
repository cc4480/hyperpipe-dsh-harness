# Security rotation runbook — compromised credentials (AUDIT C1)

> **OWNER ONLY.** An agent must **never** rotate keys at a provider,
> rewrite git history, force-push, or edit the live credential store
> values. Agents may only remove literal secrets from tracked config,
> untrack secret files (`git rm --cached`), and extend `.gitignore`.
> Every step below that touches a provider console, git history, a
> remote, or secret values is for the repository owner to run by hand.

Why this runbook exists: live credentials were committed to git
(AUDIT.md §C1). `.dsh-standalone/home/.credentials.yaml` was tracked
(commits `012b4dd`, `69eb96e`) holding refs for `DEEPSEEK_API_KEY`,
`OPENCODE_API_KEY`, `LOCAL_LLAMA_API_KEY`, `QWEN_API_KEY` plus two
browser-session grant secrets. The DeepSeek key was also duplicated as
literals in both tracked profiles
(`.dsh-standalone/home/profiles/web/cordis.patch.yml` and
`.../superagent/cordis.patch.yml`). **Treat every value that ever
appeared in git history as compromised**, even after it is removed
from the working tree. Untracking + gitignore stops future leaks;
only rotation + history purge removes the exposure.

What the agent-side remediation (fix1-secrets) already did:

- Replaced the four profile literals (2 per profile) with
  `!!js "process.env.DEEPSEEK_API_KEY ?? ''"` references — see
  "How the profiles reference the key now" below.
- Ran `git rm --cached .dsh-standalone/home/.credentials.yaml`
  (the file remains on disk, `0600`, untracked and now gitignored).
  No commit was made; the untracking is staged for your review.
- Added gitignore rules: `.dsh-standalone/home/.credentials.yaml*`,
  `.deepai-transport.json*`, `*.bak-token-*` (`*.log` and `.assembly/`
  were also added by the concurrent hygiene change).
- Deleted three stale, untracked, superseded backup files
  (`ui/next.config.ts.bak-20261209-chatfix`,
  `ui/src/lib/llm-config.ts.bak-20261209`, and the two
  `ui/.env.local.bak-20261209-*` files were **left in place** — see
  "Backup files"; they were not exact stale copies).

Nothing in that list rotates a key or rewrites history. Both remain
owner actions, below.

---

## 1. Rotate every exposed key at its provider (owner, by hand)

Rotate **all** of these; assume anyone with a clone of this repo
history has them:

| Secret | Where it lived | Rotate at |
| --- | --- | --- |
| DeepSeek API key (`DEEPSEEK_API_KEY`) | credentials store + 4 profile literals | DeepSeek platform console → API keys → revoke + create new |
| OpenCode key (`OPENCODE_API_KEY`) | credentials store | OpenCode console → API keys → revoke + create new |
| Qwen / DashScope key (`QWEN_API_KEY`) | credentials store | Alibaba Cloud DashScope console → API-KEY management → revoke + create new |
| Browser-session grant secrets (2 × 43-char records: `client-remote-connection/browser-session`, `client-connection/browser-session`) | credentials store records | Revoke/rotate via the harness remote-connection sign-in flow; signing out everywhere / re-pairing devices invalidates outstanding grants. Do not hand-edit record payloads. |
| Local LLaMA key (`LOCAL_LLAMA_API_KEY`) | credentials store (local/dummy value) | No remote exposure if it is a local placeholder; rotate anyway if it was ever a real key. |

Order matters: **create the replacement keys first, seat them (§4),
verify the harness works, then revoke the old keys** — or accept a
brief outage and revoke first. Never leave both old and new keys
active longer than the cutover needs.

Also check for sibling exposures before finishing: dated
`.bak-token-*` copies written beside the store by
`deploy/remote-access/bin/dsh-deepai-token-refresh`, any
`.deepai-transport.json`, and `ui/.env.local` (untracked, but confirm
it never entered history: `git log --all --oneline -- ui/.env.local`).

## 2. Purge git history (owner only — destructive, coordinate first)

> ⚠️ Rewriting history changes every commit hash. Anyone with an
> existing clone **must** discard it and re-clone (§3). Branches,
> tags, PRs and open work based on old hashes will need rebasing.
> Announce the window to collaborators before you start. Take a
> throwaway local backup clone first (outside any synced folder).

```bash
# 0. Full backup (disposable, off-repo), then work in a fresh clone
#    so filter-repo's safety checks pass on a clean tree.
git clone <this-repo> ~/super-anything-purge && cd ~/super-anything-purge

# 1. Install git-filter-repo (once):
#    pip install git-filter-repo   # or: apt/brew install git-filter-repo

# 2. Purge the credential store and profile literals from ALL history.
#    --path removes the file from every commit (and going forward).
#    Create the replacement file first with your editor \u2014 one
#    literal-to-replacement pair per line. Do NOT paste real keys into
#    it; the line below uses only the common leaked-key prefix:
#      printf 'sk-==>sk-REMOVED-\n' > /tmp/replace.txt
#    Then run BOTH filters (path purge + literal redaction):
git filter-repo --force \
  --path .dsh-standalone/home/.credentials.yaml \
  --path .dsh-standalone/home/.anonymous-user-id \
  --replace-text /tmp/replace.txt

# 3. Expire reflogs / GC so purged blobs are actually gone locally:
git reflog expire --expire=now --all && git gc --prune=now --aggressive

# 4. Verify BEFORE pushing (docs: gitleaks is not installed on this box
#    by default — install it, e.g. `brew install gitleaks` /
#    `apt install gitleaks`, or download the release binary):
gitleaks detect --source . --log-opts="--all" --redact
git log --all --oneline -- .dsh-standalone/home/.credentials.yaml   # expect: no output
grep -r "sk-" --include="cordis.patch.yml" .                # expect: no matches
```

Then push the rewritten history:

```bash
# 5. FORCE-PUSH — this is the destructive step. It overwrites the
#    remote branch histories. Confirm the remote has no other active
#    branches you would strand, then:
git push --force --all
#    (+ prune stale remote refs if filter-repo left any:
#     git push origin --prune)
```

Notes:

- `git filter-repo` refuses to run on a dirty/non-bare clone by
  design; the fresh-clone step above satisfies it. Use `--force`
  only inside that disposable clone.
- If the remote is a local path only (AUDIT.md notes origin is a
  local path, no hosted remote seen), the "push" is to that path —
  still treat it as the point of no return and refresh every clone.
- Alternatives (`git filter-branch`, BFG) work too; filter-repo is
  recommended because it is faster and finishes with the GC step.
- Purging history does **not** revoke compromised keys. Rotation
  (§1) is what neutralizes copies anyone may already hold. Do both,
  rotation first.

## 3. Refresh clones (every collaborator + every local copy)

```bash
# Preferred: discard and re-clone. Do NOT `git pull` a rewritten repo.
rm -rf ~/super-anything && git clone <this-repo> ~/super-anything
```

If a clone must be salvaged instead (uncommitted work to keep):

```bash
git fetch origin
git reset --hard origin/<branch>   # discards local commits on old history
git clean -fdx                      # ⚠️ deletes untracked + ignored files —
#                                     #    including .dsh-standalone/home/.credentials.yaml
#                                     #    and ui/.env.local. Back them up first (§4).
```

Any machine that keeps the old `.credentials.yaml` must re-seat keys
from §4 rather than trusting the old file — its values are the
compromised ones.

## 4. Re-seat new keys (owner, via store refs — never literals)

The harness credentials store is the single home for secret values;
config (`apiKeyEnv: …`) and profile env blocks reference **names**,
never values. Two seating paths, matching how this box already works:

**A. LLM providers — the credentials store (`home/.credentials.yaml`).**
In the harness web UI, open Settings → Models (the page writes the
store) and save each rotated key under its existing ref name:
`DEEPSEEK_API_KEY`, `OPENCODE_API_KEY` (superagent/llm-pi-ai
profiles), `QWEN_API_KEY` (web llm-pi-ai profile),
`LOCAL_LLAMA_API_KEY`. Store precedence: the managed file wins over
the launching environment, so a stored value is authoritative until
unset. Rotation then applies to the next request with no config edit
and no restart. (Equivalently, an operator with shell access may use
the credentials service `set` operation; never hand-edit values into
tracked YAML.)

**B. Subagent subprocess pipelines — the `DEEPSEEK_API_KEY` environment
variable.** The `subagent-claude-code` / `subagent-codex` providers
take a literal `env` dict (`Record<string,string>`) layered over the
credential-scrubbed parent environment; they do **not** resolve
`apiKeyEnv`/store refs, and the loader's `!!js` interpolation is
synchronous (it cannot await the async credentials service). Both
tracked profiles therefore reference the variable by name:

```yaml
ANTHROPIC_AUTH_TOKEN: !!js "process.env.DEEPSEEK_API_KEY ?? ''"
DEEPSEEK_API_KEY:     !!js "process.env.DEEPSEEK_API_KEY ?? ''"
```

`process.env` here is the harness process environment, which the
boot loader materializes from (highest first): inherited shell env →
invoking-directory `.env` → **harness-home `.env`**
(`.dsh-standalone/home/.env`; note `DSH_HOME` for this standalone
install is `.dsh-standalone/home`, so the file is
`.dsh-standalone/home/.env`). So seat the rotated DeepSeek key for
the subagents by putting `DEEPSEEK_API_KEY=<new-key>` in the harness
home `.env` (create it `0600`; it is already covered by the home
history exclusions — verify with `git check-ignore` before relying
on it) **or** exporting it in the launching shell/systemd unit
`Environment=`. The home `.env` may legally carry `DEEPSEEK_API_KEY`:
the boot loader only rejects bootstrap-only names (process/runtime/
network routing names, plus `DSH_HOME`); credential names pass
through, and values materialize without replacing inherited ones.

⚠️ Until one of those sources provides `DEEPSEEK_API_KEY`, the
subagent env values resolve to `''` and the claude-code/codex
subagent pipelines will fail authentication (the main harness LLM
routes are unaffected — they resolve through the store). This is
fail-closed by design: no key in tracked config, ever. After seating,
restart/recompose the harness so the loader re-evaluates the
profiles, then smoke-test a `subagent_claude_code` and a
`subagent_codex` run.

Also confirm `ui/.env.local` still holds only current values (it
carries its own `QWEN_API_KEY`/`DASHSCOPE_API_KEY` copies for the
Studio UI — rotate those copies too if they were ever committed;
they are untracked today).

## 5. Verify (owner)

```bash
gitleaks detect --source . --log-opts="--all" --redact   # expect: clean

grep -rn "sk-" .dsh-standalone/home/profiles/web/cordis.patch.yml \
            .dsh-standalone/home/profiles/superagent/cordis.patch.yml
# expect: no matches

git ls-files .dsh-standalone/home/.credentials.yaml      # expect: no output
git check-ignore -v .dsh-standalone/home/.credentials.yaml
# expect: matched by the .credentials.yaml* rule above

ls -l .dsh-standalone/home/.credentials.yaml              # file still on disk, 0600
```

Then confirm in the product: Models page shows each provider
configured (masked), one chat turn succeeds per provider, and one
claude-code + one codex subagent run succeed.

## Backup files (agent disposition, for owner awareness)

- Deleted (untracked, superseded stale copies):
  `ui/next.config.ts.bak-20261209-chatfix`,
  `ui/src/lib/llm-config.ts.bak-20261209`.
- **Left in place** (not exact stale copies — differing values, owner
  to adjudicate): `ui/.env.local.bak-20261209-bundle`,
  `ui/.env.local.bak-20261209-recovery`. Both are untracked and
  matched by `*.bak-*`; delete them yourself once you confirm the
  live `ui/.env.local` is the intended config. Note they contain
  key material — treat as secrets until deleted.

## Out of scope here (tracked elsewhere)

Untracking `.dsh-standalone/home/.anonymous-user-id` (also tracked
today — purge it in §2 as listed; untrack with `git rm --cached` if
you want it gone before the rewrite), the
`dsh-deepai-token-refresh` writer that recreates dated token backups
beside the store, and any LAN/token-transport hardening (AUDIT
H1–H3). Rotate first; harden second; purge whenever — but do all
three.
