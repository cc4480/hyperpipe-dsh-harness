---
name: vault-memory
description: Use this skill at session start and whenever past decisions, project state, or prior session facts matter. The Obsidian vault at ~/Desktop/hyperpipe-dsh-app/vault/ is long-term memory; chat history is short-term only. Read the index, search before answering from memory, pull only needed notes, and write decisions and session summaries back.
---

# Vault Memory

The vault is at `~/Desktop/hyperpipe-dsh-app/vault/`.
It holds long-term memory as markdown notes with [[wikilinks]].
Chat history is short-term memory. Do not re-send history to remember.
Retrieve from the vault instead.

## At session start
1. Read `vault/INDEX.md`. It is small by design.
2. Search for notes on the current task: `grep -ri "keyword" vault/ (or rg if installed)`
3. Read only the notes the task needs. Two or three notes is normal.

## Before you answer from memory
1. Search the vault first. Memory without a search is a guess.
2. If a note and your memory disagree, the note wins until you verify.
3. If no note exists, say so. Do not invent prior state.

## Write back
Write a note when: a decision is made, a session ends, project state changes.
1. Search first. If a note on the topic exists, update it in place.
2. One topic per note. No duplicates.
3. Put the note in the correct section:
   `projects/`, `decisions/`, `people/`, `sessions/`, `reference/`.
4. Decision notes: `decisions/YYYY-MM-DD-short-name.md`.
5. Add [[wikilinks]] to related notes and to [[INDEX]] when it is a decision.

## Note format
```
# Title
Date: YYYY-MM-DD
Facts in STE style. Short sentences. One job each.
Numbers, paths, and names exact. Receipts named.
## Links
- [[related-note]]
```
STE style: instruction sentences 20 words maximum, active voice,
one word one meaning, technical nouns verbatim.

## Rules
- Never put credentials or tokens in the vault.
- A fact with no receipt is a lead. Mark it as a lead.
- Correct a wrong note in place the same turn you find the error.
- Keep INDEX small. It links to sections and current decisions only.
