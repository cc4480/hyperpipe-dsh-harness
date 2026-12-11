import { appendFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import {
  EngagementStore,
  isActive,
  type Engagement,
  type ScopeCall,
  type ScopeDecision,
  type ScopeGate,
  type ScopeKind,
} from "./engagements";
import { isLocalTarget, matchNormal, normalizeTarget, type NormalTarget } from "./match";

/** scope.mjs checks a targetless read call against this pseudo-host. */
const SEARCH_ENGINE: NormalTarget = { type: "host", host: "search-engine" };

/** scope.mjs covers(): the permission must be granted, and a bare "*" ends the scan. */
function covers(engagement: Engagement, target: NormalTarget, kind: ScopeKind): boolean {
  if (kind === "targeted" && engagement.allow.targeted !== true) return false;
  if (kind === "read" && engagement.allow.read !== true) return false;
  for (const pattern of engagement.targets) {
    if (String(pattern).trim() === "*") return engagement.unrestricted === true;
    if (matchNormal(target, pattern)) return true;
  }
  return false;
}

interface Verdict {
  kind: ScopeKind | "local";
  decision: ScopeDecision;
  reason?: string; // for an allowed local call
}

function decide(call: ScopeCall, engagements: () => Engagement[], now: Date): Verdict {
  const targets = call.targets;
  if (call.kind === undefined && !call.network && targets.length === 0) {
    return { kind: "local", decision: { allowed: true, engagement: "" }, reason: "local call" };
  }
  const kind: ScopeKind = call.kind ?? "targeted";
  const deny = (reason: string): Verdict => ({ kind, decision: { allowed: false, reason } });

  const external: { raw: string; normal: NormalTarget }[] = [];
  for (const raw of targets) {
    const normal = typeof raw === "string" ? normalizeTarget(raw) : null;
    if (!normal) return deny("unresolvable target " + String(raw));
    if (!isLocalTarget(normal)) external.push({ raw, normal });
  }
  if (kind === "targeted" && external.length === 0) {
    return deny("targeted tool without a resolvable target");
  }

  const active = engagements().filter((e) => isActive(e, now));
  const hit = active.find((e) =>
    external.length > 0
      ? external.every((t) => covers(e, t.normal, kind))
      : covers(e, SEARCH_ENGINE, kind),
  );
  if (!hit) {
    return deny(
      external.length > 0
        ? "no engagement covers " + external.map((t) => t.raw).join(", ")
        : "no engagement permits " + kind + " calls",
    );
  }
  return { kind, decision: { allowed: true, engagement: hit.id } };
}

/**
 * The fail-closed scope gate. A network-reaching call runs only when one active engagement covers
 * every non-local target. Every decision is appended to `auditFile`; if that append fails, the call
 * is denied. Nothing downstream may override a denial.
 */
export function createScopeGate(options: { dir: string; auditFile: string }): ScopeGate {
  const store = new EngagementStore(options.dir);
  const audit = (record: Record<string, unknown>): void => {
    mkdirSync(dirname(options.auditFile), { recursive: true, mode: 0o700 });
    appendFileSync(options.auditFile, JSON.stringify(record) + "\n", { mode: 0o600 });
  };

  return {
    check(call: ScopeCall, now: Date = new Date()): ScopeDecision {
      let verdict: Verdict;
      try {
        verdict = decide(call, () => store.load(), now);
      } catch (error) {
        verdict = {
          kind: call.kind ?? "targeted",
          decision: { allowed: false, reason: "scope check failed: " + (error as Error).message },
        };
      }
      const { decision } = verdict;
      const record: Record<string, unknown> = {
        ts: now.toISOString(),
        path: call.path,
        kind: verdict.kind,
        targets: Array.isArray(call.targets) ? call.targets : [],
        allowed: decision.allowed,
      };
      if (decision.allowed && verdict.reason) record["reason"] = verdict.reason;
      else if (decision.allowed) record["engagement"] = decision.engagement;
      else record["reason"] = decision.reason;
      try {
        audit(record);
      } catch (error) {
        return { allowed: false, reason: "scope audit failed: " + (error as Error).message };
      }
      return decision;
    },
  };
}
