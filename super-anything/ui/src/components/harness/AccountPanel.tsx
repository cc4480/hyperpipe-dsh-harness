"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { CheckCircle2, ExternalLink, KeyRound, LogIn, LogOut, MessageSquare, RefreshCw, Trash2, XCircle } from "lucide-react";
import { harness, useHarness } from "./useHarness";

const KEY_REF = "DEEPSEEK_API_KEY";
const DEFAULT_CALLBACK = "http://127.0.0.1:3080";

type Attempt = {
  id: string;
  phase: "initializing" | "waiting-browser" | "exchanging" | "committing" | "succeeded" | "cancelled" | "expired" | "failed";
  authorizeUrl?: string;
  expiresAt?: number;
  errorCode?: string;
};
type AccountView = { status: "signed-out" | "credential-stored"; links: { usageUrl: string; topUpUrl: string }; attempt: Attempt | null };
type CredInfo = { configured: boolean; source?: string; writable: boolean; masked?: string };
type Wallet = { currency: string; balance: string };

const clientMeta = () => ({
  version: "studio",
  locale: typeof navigator !== "undefined" ? navigator.language || "en" : "en",
  timezoneOffsetSeconds: -new Date().getTimezoneOffset() * 60,
});

const LIVE = new Set(["initializing", "waiting-browser", "exchanging", "committing"]);
const PHASE_LABEL: Record<string, string> = {
  initializing: "Starting sign-in…",
  "waiting-browser": "Waiting for you to approve in the browser…",
  exchanging: "Completing sign-in…",
  committing: "Saving credentials…",
  succeeded: "Signed in.",
  cancelled: "Sign-in cancelled.",
  expired: "Sign-in link expired. Start again.",
  failed: "Sign-in failed.",
};

/** Shared account + key status (never contains key material). */
function useAccountStatus() {
  const acct = useHarness<AccountView>("account/getState", {});
  const cred = useHarness<Record<string, CredInfo>>("credentials/describe", { refs: [KEY_REF] });
  const reload = useCallback(() => {
    void acct.reload();
    void cred.reload();
  }, [acct, cred]);
  const key = cred.data?.[KEY_REF];
  return {
    account: acct.data,
    key,
    signedIn: acct.data?.status === "credential-stored",
    keyPresent: !!key?.configured,
    loading: acct.loading || cred.loading,
    error: acct.error || cred.error,
    reloadAccount: acct.reload,
    reloadKey: cred.reload,
    reload,
  };
}

function StatusBar({ s }: { s: ReturnType<typeof useAccountStatus> }) {
  const Item = ({ ok, label }: { ok: boolean; label: string }) => (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
      {ok ? <CheckCircle2 size={14} color="#3fb950" /> : <XCircle size={14} style={{ opacity: 0.5 }} />}
      {label}
    </span>
  );
  return (
    <div className="sa-hrow" data-testid="account-status">
      <div className="grow" style={{ display: "flex", gap: 18, flexWrap: "wrap" }}>
        {s.loading && !s.account ? (
          <span className="sa-hmuted">Checking account…</span>
        ) : (
          <>
            <Item ok={s.signedIn} label={s.signedIn ? "Signed in to DeepSeek" : "Not signed in"} />
            <Item ok={s.keyPresent} label={s.keyPresent ? "API key configured" : "No API key"} />
          </>
        )}
      </div>
      <button className="sa-btn sa-btn-ghost" onClick={s.reload} title="Refresh status">
        <RefreshCw size={14} />
      </button>
    </div>
  );
}

function GetStarted() {
  return (
    <div>
      <h3 style={{ margin: "0 0 4px", fontSize: 14 }}>Get started</h3>
      <div className="sa-hmuted">
        Sign in with your DeepSeek account, or add a DeepSeek API key, to start using the harness. Either one is enough.
      </div>
    </div>
  );
}

function SignInSection({ s }: { s: ReturnType<typeof useAccountStatus> }) {
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [callback, setCallback] = useState(DEFAULT_CALLBACK);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { reloadAccount } = s;

  const profile = useHarness<{ status: string; value?: { name: string | null; contact: string | null } } | null>(
    "account/getProfile",
    { client: clientMeta() },
  );
  const balance = useHarness<{ status: string; value?: Wallet[]; bonusWallets?: Wallet[] } | null>(
    "account/getBalance",
    { client: clientMeta() },
  );

  const apply = useCallback(
    (v: AccountView) => {
      setAttempt(v.attempt);
      if (v.status === "credential-stored") {
        void reloadAccount();
        void profile.reload();
        void balance.reload();
      }
    },
    [reloadAccount, profile, balance],
  );

  // Poll while an attempt is live. Chained timeouts (not setInterval) plus
  // the `dead` flag: a slow RPC can never overlap or write after unmount.
  const live = !!attempt && LIVE.has(attempt.phase);
  const applyRef = useRef(apply);
  useEffect(() => {
    applyRef.current = apply;
  }, [apply]);
  useEffect(() => {
    if (!live) return;
    let dead = false;
    const tick = async () => {
      const r = await harness<AccountView>("account/getState", {});
      if (dead) return;
      if (r.ok) applyRef.current(r.value);
      timer.current = setTimeout(tick, 1500);
    };
    timer.current = setTimeout(tick, 1500);
    return () => {
      dead = true;
      if (timer.current) clearTimeout(timer.current);
    };
  }, [live]);

  // Adopt an attempt already in progress on the harness, once per attempt id:
  // a stale `s.account` snapshot must never resurrect an attempt we cleared.
  const adopted = useRef<string | null>(null);
  useEffect(() => {
    const a = s.account?.attempt;
    if (!a || adopted.current === a.id) return;
    adopted.current = a.id;
    setAttempt((cur) => cur ?? a);
  }, [s.account]);

  const start = async () => {
    const origin = callback.trim().replace(/\/+$/, "");
    const port = /^http:\/\/(?:localhost|127\.0\.0\.1|\[::1\]):([0-9]+)$/i.exec(origin)?.[1];
    if (port === undefined || Number(port) === 0) {
      setErr("Callback origin must be a loopback HTTP origin with an explicit port, e.g. http://127.0.0.1:3080");
      return;
    }
    setBusy(true);
    setErr(null);
    const r = await harness<AccountView>("account/startSignIn", { client: clientMeta(), callbackOrigin: origin, loginSource: "web" });
    setBusy(false);
    if (r.ok) apply(r.value);
    else setErr(r.error.message);
  };
  const cancel = async () => {
    if (!attempt || busy) return;
    setBusy(true);
    setErr(null);
    const r = await harness<AccountView>("account/cancelSignIn", { attemptId: attempt.id });
    setBusy(false);
    if (r.ok) apply(r.value);
    else setErr(r.error.message);
  };
  const signOut = async () => {
    setBusy(true);
    setErr(null);
    const r = await harness<AccountView>("account/signOut", { client: clientMeta() });
    setBusy(false);
    if (r.ok) {
      setAttempt(null);
      void s.reloadAccount();
      void profile.reload();
      void balance.reload();
    } else setErr(r.error.message);
  };

  const prof = profile.data?.status === "ready" ? profile.data.value : null;
  const profileFailed = profile.data?.status === "failed" || !!profile.error;
  const bal = balance.data?.status === "ready" ? balance.data : null;
  const balanceFailed = balance.data?.status === "failed" || !!balance.error;

  return (
    <>
      {s.signedIn ? (
        <>
          <div className="sa-hrow">
            <CheckCircle2 size={16} color="#3fb950" />
            <div className="grow">
              <div>{prof?.name || "Signed in to DeepSeek"}</div>
              {prof?.contact && <div className="sa-hmuted">{prof.contact}</div>}
              {!prof && profileFailed && <div className="sa-hmuted">Profile unavailable.</div>}
            </div>
            <button className="sa-btn sa-btn-ghost" onClick={signOut} disabled={busy}>
              <LogOut size={14} /> Sign out
            </button>
          </div>
          {(bal || balanceFailed) && (
            <div className="sa-hrow">
              <div className="grow">
                <div>Balance</div>
                <div className="sa-hmuted">
                  {bal
                    ? bal.value?.length
                      ? bal.value.map((w) => `${w.balance} ${w.currency}`).join(" · ")
                      : "—"
                    : "Balance unavailable."}
                  {bal?.bonusWallets?.length ? ` (bonus: ${bal.bonusWallets.map((w) => `${w.balance} ${w.currency}`).join(", ")})` : ""}
                </div>
              </div>
            </div>
          )}
          <div className="sa-hrow">
            <div className="grow sa-hmuted">Account links</div>
            {s.account && (
              <>
                <a className="sa-btn sa-btn-ghost" href={s.account.links.usageUrl} target="_blank" rel="noreferrer">
                  Usage <ExternalLink size={12} />
                </a>
                <a className="sa-btn sa-btn-ghost" href={s.account.links.topUpUrl} target="_blank" rel="noreferrer">
                  Top up <ExternalLink size={12} />
                </a>
              </>
            )}
          </div>
        </>
      ) : (
        <>
          <GetStarted />
          {attempt && (
            <div className="sa-hrow" style={{ flexDirection: "column", alignItems: "stretch" }}>
              <div>{PHASE_LABEL[attempt.phase] ?? attempt.phase}</div>
              {attempt.errorCode && <div className="sa-hmuted">Error: {attempt.errorCode}</div>}
              {attempt.authorizeUrl && live && (
                <>
                  <div className="sa-hmuted">Open this link to approve the sign-in:</div>
                  <a href={attempt.authorizeUrl} target="_blank" rel="noreferrer" style={{ wordBreak: "break-all", fontSize: 12 }}>
                    {attempt.authorizeUrl}
                  </a>
                  {attempt.expiresAt && <div className="sa-hmuted">Expires {new Date(attempt.expiresAt).toLocaleTimeString()}</div>}
                </>
              )}
            </div>
          )}
          <div className="sa-hrow">
            <div className="grow">
              <label className="sa-hmuted" style={{ display: "block", marginBottom: 4 }}>
                Callback origin (must be reachable by your browser)
              </label>
              <input style={{ width: "100%" }} value={callback} onChange={(e) => setCallback(e.target.value)} disabled={live} />
            </div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button className="sa-btn sa-btn-primary" onClick={start} disabled={busy || live}>
              <LogIn size={14} /> Sign in with DeepSeek
            </button>
            {live && (
              <button className="sa-btn sa-btn-ghost" onClick={cancel} disabled={busy}>
                Cancel
              </button>
            )}
          </div>
        </>
      )}
      {err && <div style={{ color: "#f85149", fontSize: 13 }}>{err}</div>}
    </>
  );
}

function ApiKeySection({ s }: { s: ReturnType<typeof useAccountStatus> }) {
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const v = value.trim();
    if (!v) return;
    setBusy(true);
    setErr(null);
    setMsg(null);
    const r = await harness("credentials/set", { ref: KEY_REF, value: v });
    setBusy(false);
    setValue(""); // never retain the key in UI state
    if (r.ok) {
      setMsg("API key saved.");
      void s.reloadKey();
    } else setErr(r.error.message);
  };
  const remove = async () => {
    setBusy(true);
    setErr(null);
    setMsg(null);
    const r = await harness("credentials/unset", { ref: KEY_REF });
    setBusy(false);
    if (r.ok) {
      setMsg("API key removed.");
      void s.reloadKey();
    } else setErr(r.error.message);
  };

  return (
    <>
      <GetStarted />
      <div className="sa-hrow">
        <KeyRound size={16} />
        <div className="grow">
          <div>DeepSeek API key</div>
          <div className="sa-hmuted" data-testid="key-state">
            {s.loading && !s.key
              ? "Checking…"
              : s.keyPresent
                ? `Configured${s.key?.masked ? ` (${s.key.masked})` : ""}${s.key?.source ? ` · source: ${s.key.source}` : ""}`
                : "Not configured"}
          </div>
        </div>
        {s.keyPresent && s.key?.writable && (
          <button className="sa-btn sa-btn-ghost" onClick={remove} disabled={busy}>
            <Trash2 size={14} /> Remove
          </button>
        )}
      </div>
      <form onSubmit={save} className="sa-hrow" style={{ flexDirection: "column", alignItems: "stretch" }} autoComplete="off">
        <label className="sa-hmuted">{s.keyPresent ? "Replace API key" : "Add API Key"}</label>
        <input
          type="password"
          name="deepseek-api-key"
          autoComplete="new-password"
          spellCheck={false}
          placeholder="sk-…"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          disabled={busy || s.key?.writable === false}
        />
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <button type="submit" className="sa-btn sa-btn-primary" disabled={busy || !value.trim() || s.key?.writable === false}>
            Save API key
          </button>
          <span className="sa-hmuted">Stored by the harness; it is never displayed again.</span>
        </div>
      </form>
      {msg && <div style={{ color: "#3fb950", fontSize: 13 }}>{msg}</div>}
      {err && <div style={{ color: "#f85149", fontSize: 13 }}>{err}</div>}
    </>
  );
}

const CATEGORIES: { id: string; label: string }[] = [
  { id: "task-result", label: "Task result" },
  { id: "instruction-following", label: "Instruction following" },
  { id: "product-interaction", label: "Product interaction" },
  { id: "service-stability", label: "Service stability" },
  { id: "resource-cost", label: "Resource cost" },
  { id: "security-privacy-permission", label: "Security, privacy & permissions" },
  { id: "other", label: "Other" },
];

function FeedbackSection() {
  const sessions = useHarness<{ items: { sessionId: string; updatedAt: number; cwd?: string }[] }>("session/list", { _request: {} });
  const [sessionId, setSessionId] = useState("");
  const [category, setCategory] = useState("");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const items = sessions.data?.items ?? [];
  useEffect(() => {
    if (!items.length) return;
    if (!items.some((it) => it.sessionId === sessionId)) setSessionId(items[0].sessionId);
  }, [items, sessionId]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    setMsg(null);
    const request: Record<string, unknown> = { sessionId };
    if (text.trim()) request.text = text.trim();
    if (category) request.category = category;
    const r = await harness<{ ok: boolean; error?: { code: string } }>("sessionFeedback/record", { request });
    setBusy(false);
    if (!r.ok) setErr(r.error.message);
    else if (!r.value.ok) setErr(r.value.error?.code === "session-not-found" ? "That session is not live on the harness." : (r.value.error?.code ?? "Failed"));
    else {
      setMsg("Feedback recorded. Thank you.");
      setText("");
    }
  };

  return (
    <form onSubmit={submit} className="sa-hpanel-body">
      <div className="sa-hmuted">
        Feedback is attached to a session&apos;s log. Pick the session it is about, optionally choose a category, and describe what happened.
      </div>
      {sessions.error && <div style={{ color: "#f85149", fontSize: 13 }}>{sessions.error}</div>}
      <label className="sa-hmuted">Session</label>
      <select value={sessionId} onChange={(e) => setSessionId(e.target.value)} disabled={sessions.loading}>
        {sessions.loading && <option>Loading sessions…</option>}
        {!sessions.loading && !items.length && <option value="">No sessions</option>}
        {items.map((it) => (
          <option key={it.sessionId} value={it.sessionId}>
            {it.sessionId} · {new Date(it.updatedAt).toLocaleString()}
          </option>
        ))}
      </select>
      <label className="sa-hmuted">Category (optional)</label>
      <select value={category} onChange={(e) => setCategory(e.target.value)}>
        <option value="">— none —</option>
        {CATEGORIES.map((c) => (
          <option key={c.id} value={c.id}>
            {c.label}
          </option>
        ))}
      </select>
      <label className="sa-hmuted">Comments (optional)</label>
      <textarea rows={6} value={text} onChange={(e) => setText(e.target.value)} placeholder="What went well or wrong?" />
      <div>
        <button type="submit" className="sa-btn sa-btn-primary" disabled={busy || !sessionId}>
          <MessageSquare size={14} /> Send feedback
        </button>
      </div>
      {msg && <div style={{ color: "#3fb950", fontSize: 13 }}>{msg}</div>}
      {err && <div style={{ color: "#f85149", fontSize: 13 }}>{err}</div>}
    </form>
  );
}

export default function AccountPanel({ section }: { section?: string }) {
  // Feedback talks to sessions and never needs the account/key probes below.
  if (section === "feedback") return <FeedbackSection />;
  return <AccountSections section={section} />;
}

function AccountSections({ section }: { section?: string }) {
  const s = useAccountStatus();
  return (
    <div className="sa-hpanel-body">
      <StatusBar s={s} />
      {s.error && <div style={{ color: "#f85149", fontSize: 13 }}>{s.error}</div>}
      {section === "api-key" ? <ApiKeySection s={s} /> : <SignInSection s={s} />}
    </div>
  );
}
