import os from "node:os";
import path from "node:path";
import { promises as fs } from "node:fs";

import { harnessRpc } from "@/lib/harnessRpc";
import { getLlmConfig, hasLlmConfig } from "@/lib/llm-config";
import { isAuthorizedApiRequest, unauthorizedApiResponse } from "@/lib/app-remote-access";
import {
  getAutonomySnapshot,
  getGatewayStatus,
  listCapabilities,
  superagentStatus,
} from "@/lib/super-anything";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Status = "pass" | "warn" | "fail";
type Check = {
  id: string;
  label: string;
  status: Status;
  detail: string;
  fix?: string;
};

const STORE = path.join(process.env.STUDIO_DATA_DIR ?? path.join(process.cwd(), ".data"), "store.json");

async function probe<T>(fn: () => Promise<T>, ms = 10_000): Promise<{ ok: true; value: T; ms: number } | { ok: false; error: string; ms: number }> {
  const started = Date.now();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`timed out after ${ms}ms`)), ms);
  });
  try {
    const value = await Promise.race([fn(), timeout]);
    return { ok: true, value, ms: Date.now() - started };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e), ms: Date.now() - started };
  } finally {
    if (timer) clearTimeout(timer);
  }
}

const short = (v: unknown, n = 160) => {
  const s = typeof v === "string" ? v : JSON.stringify(v);
  const redacted = s.replace(/token=[A-Za-z0-9_-]+/g, "token=<redacted>").replace(/Bearer\s+[A-Za-z0-9._-]+/g, "Bearer <redacted>");
  return redacted.length > n ? `${redacted.slice(0, n)}…` : redacted;
};

async function storeCheck(): Promise<Check> {
  try {
    const raw = await fs.readFile(STORE, "utf8");
    const data = JSON.parse(raw) as { threads?: unknown[]; messages?: Record<string, unknown[]>; artifacts?: unknown[] };
    const messages = Object.values(data.messages ?? {}).reduce((n, m) => n + (Array.isArray(m) ? m.length : 0), 0);
    const size = Buffer.byteLength(raw);
    return {
      id: "store", label: "Studio data store", status: "pass",
      detail: `${data.threads?.length ?? 0} threads · ${messages} messages · ${data.artifacts?.length ?? 0} artifacts · ${(size / 1024).toFixed(1)} KB`,
    };
  } catch (e) {
    const code = (e as NodeJS.ErrnoException).code;
    return { id: "store", label: "Studio data store", status: code === "ENOENT" ? "warn" : "fail", detail: code === "ENOENT" ? "no data yet (store.json does not exist)" : String(e), fix: "Send one chat message or restart the server." };
  }
}

export async function GET(request: Request) {
  // AUDIT N2: paired app session (or loopback) required in-handler.
  if (!isAuthorizedApiRequest(request)) return unauthorizedApiResponse();
  const checks: Check[] = [];

  checks.push({
    id: "runtime", label: "Runtime", status: "pass",
    detail: `node ${process.version} · ${process.platform}/${process.arch} · pid ${process.pid} · uptime ${Math.round(process.uptime())}s`,
  });

  const memory = process.memoryUsage();
  checks.push({
    id: "memory", label: "Memory", status: memory.rss > 1.5 * 1024 ** 3 ? "warn" : "pass",
    detail: `rss ${(memory.rss / 1024 ** 2).toFixed(0)} MB · heap ${(memory.heapUsed / 1024 ** 2).toFixed(0)}/${(memory.heapTotal / 1024 ** 2).toFixed(0)} MB`,
    fix: "Restart the Studio server if it keeps growing.",
  });

  checks.push(await storeCheck());

  const llm = getLlmConfig();
  checks.push({
    id: "llm", label: "Chat model config", status: hasLlmConfig() ? "pass" : "fail",
    detail: `${llm.providerName} · ${llm.model} · key from ${llm.keySource}${llm.baseUrl ? ` · ${llm.baseUrl}` : ""}`,
    fix: "Open the model menu and pick a provider, or add a key in Settings · Models.",
  });

  const sessions = await probe(async () => {
    const r = await harnessRpc<{ items: Array<{ sessionId: string }> }>("session/list", { _request: {} });
    if (!r.ok) throw new Error(`${r.error.code}: ${r.error.message}`);
    return r.value.items ?? [];
  });
  const studioSessions = sessions.ok ? sessions.value.filter((s) => s.sessionId.startsWith("studio-")).length : 0;
  checks.push({
    id: "harness", label: "DeepSeek Harness RPC", status: sessions.ok ? (sessions.value.length > 0 ? "pass" : "warn") : "fail",
    detail: sessions.ok ? `${sessions.value.length} sessions (${studioSessions} studio) · ${sessions.ms}ms` : sessions.error,
    fix: "The harness web gateway must be running (port 7777) and its URL present in the HARNESS_WEB_LOG file.",
  });

  const perms = await probe(async () => {
    const r = await harnessRpc<{ options: Array<{ value: string }> }>("permissionPresets/catalog", {});
    if (!r.ok) throw new Error(r.error.message);
    return r.value.options ?? [];
  });
  checks.push({
    id: "permissions", label: "Permission presets", status: perms.ok ? "pass" : "warn",
    detail: perms.ok ? perms.value.map((o) => o.value).join(", ") : perms.error,
    fix: "Reload the harness web gateway; the Auto review option comes from the auto-review bundle.",
  });

  const remote = await probe(async () => {
    const r = await harnessRpc<{ url: string; availability: string }>("remoteConnection/status", { id: null });
    if (!r.ok) throw new Error(r.error.message);
    return r.value;
  });
  checks.push({
    id: "remote", label: "Remote connection", status: remote.ok ? (remote.value.availability === "available" ? "pass" : "warn") : "warn",
    detail: remote.ok ? `${remote.value.url} · ${remote.value.availability}` : remote.error,
    fix: "Bind the harness to the LAN address (dsh web --host <lan-ip> --public-url http://<lan-ip>:7777/).",
  });

  const models = await probe(async () => {
    const r = await harnessRpc<{ groups: Array<{ id: string; models: unknown[] }> }>("session/modelCatalog", {});
    if (!r.ok) throw new Error(r.error.message);
    return r.value.groups ?? [];
  });
  checks.push({
    id: "models", label: "Model catalog", status: models.ok ? (models.value.length > 0 ? "pass" : "warn") : "warn",
    detail: models.ok ? models.value.map((g) => `${g.id}:${g.models.length}`).join(" · ") : models.error,
    fix: "Declare providers under Settings · Models.",
  });

  const gateway = await probe(() => getGatewayStatus());
  checks.push({
    id: "gateway", label: "Code-mode gateway", status: gateway.ok ? "pass" : "warn",
    detail: gateway.ok ? short(gateway.value) : gateway.error,
    fix: "Check .mcp-cli-bridge/codemode/upstreams.json and the codemode server path.",
  });

  const caps = await probe(async () => Promise.resolve(listCapabilities()));
  checks.push({
    id: "capabilities", label: "Capability map", status: caps.ok ? "pass" : "warn",
    detail: caps.ok ? `${caps.value.totals.apps} apps · ${caps.value.totals.entries} tools · ${caps.value.totals.unique} unique` : caps.error,
    fix: "Run: node .mcp-cli-bridge/caps.mjs map",
  });

  const autonomy = await probe(() => getAutonomySnapshot());
  checks.push({
    id: "autonomy", label: "Autonomy & Superagent", status: autonomy.ok ? (autonomy.value.bridge.configured ? "pass" : "warn") : "warn",
    detail: autonomy.ok ? `mode ${autonomy.value.mode} · queue ${autonomy.value.queue.pending} pending · bridge ${autonomy.value.bridge.configured ? "configured" : autonomy.value.bridge.error ?? "not configured"}` : autonomy.error,
    fix: "Set SUPERAGENT_BRIDGE_TOKEN and start dsh-superagent.",
  });

  const bridge = await probe(() => superagentStatus());
  checks.push({
    id: "superagent", label: "Superagent orchestrator", status: bridge.ok ? "pass" : "warn",
    detail: bridge.ok ? short(bridge.value) : bridge.error,
    fix: "Complete the Superagent setup (GitHub source + account + model) so its main Session loads.",
  });

  const disk = await probe(async () => {
    const s = await fs.statfs(path.dirname(STORE));
    return { free: s.bavail * s.bsize, total: s.blocks * s.bsize };
  });
  checks.push({
    id: "disk", label: "Disk", status: disk.ok ? (disk.value.free < 1024 ** 3 ? "fail" : disk.value.free < 10 * 1024 ** 3 ? "warn" : "pass") : "warn",
    detail: disk.ok ? `${(disk.value.free / 1024 ** 3).toFixed(1)} GB free of ${(disk.value.total / 1024 ** 3).toFixed(1)} GB` : disk.error,
  });

  checks.push({
    id: "host", label: "Host", status: "pass",
    detail: `${os.hostname()} · ${os.type()} ${os.release()} · ${os.cpus().length} cpus · load ${os.loadavg().map((n) => n.toFixed(2)).join(" ")}`,
  });

  const summary = {
    pass: checks.filter((c) => c.status === "pass").length,
    warn: checks.filter((c) => c.status === "warn").length,
    fail: checks.filter((c) => c.status === "fail").length,
  };
  return Response.json(
    { generatedAt: new Date().toISOString(), ok: summary.fail === 0, summary, checks },
    { headers: { "cache-control": "no-store" } },
  );
}
