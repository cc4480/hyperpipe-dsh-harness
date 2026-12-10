import { json } from "@sveltejs/kit";
import { env } from "$env/dynamic/private";
import { compatConfig, zenBaseURL } from "$lib/server/lanes";

// Lightweight lane health for the model picker. Each lane is probed with a
// short timeout and the result is cached briefly so the header can show a
// live dot without hammering local servers or the hosted APIs.
export type LaneStatus = "up" | "configured" | "down" | "unconfigured";

interface Lane {
  key: "thesys" | "zen" | "muse" | "ember" | "local" | "compat";
  label: string;
  url: string;
  auth: string | undefined;
  remote: boolean;
}

function lanes(): Lane[] {
  const compat = compatConfig();
  return [
    {
      key: "thesys",
      label: "Hosted",
      url: "https://api.thesys.dev/v1/embed/models",
      auth: env.THESYS_API_KEY,
      remote: true,
    },
    {
      key: "zen",
      label: "OpenCode",
      url: zenBaseURL() + "/models",
      auth: "opencode-local",
      remote: false,
    },
    {
      key: "compat",
      label: "Custom endpoint",
      url: (compat?.baseURL ?? "http://localhost:0/v1") + "/models",
      auth: compat?.apiKey,
      remote: true,
    },
    {
      key: "muse",
      label: "Muse tunnel",
      url: "http://localhost:8092/v1/models",
      auth: "muse-tunnel",
      remote: false,
    },
    {
      key: "ember",
      label: "Ember proxy",
      url: "https://ember-proxy-736979321621.us-central1.run.app/v1/models",
      auth: env.EMBER_PROXY_TOKEN,
      remote: true,
    },
    {
      key: "local",
      label: "Local",
      url: "http://localhost:8090/v1/models",
      auth: "local",
      remote: false,
    },
  ];
}

async function probe(lane: Lane): Promise<LaneStatus> {
  if (!lane.auth) return "unconfigured";
  try {
    const res = await fetch(lane.url, {
      headers: { authorization: `Bearer ${lane.auth}` },
      signal: AbortSignal.timeout(lane.remote ? 2500 : 900),
    });
    // A 401/404 still proves the lane is reachable — local adapters often
    // do not implement /models. Only a server error or a network failure
    // means the lane is actually unavailable.
    if (res.status >= 500) return "down";
    return "up";
  } catch {
    // Hosted providers that are configured but unreachable still get
    // "configured" rather than a permanent red dot on a flaky network.
    return lane.remote ? "configured" : "down";
  }
}

let cache: { at: number; body: Record<string, unknown> } | null = null;
const TTL_MS = 20_000;

export async function GET() {
  if (cache && Date.now() - cache.at < TTL_MS) return json(cache.body);

  const list = lanes();
  const statuses = await Promise.all(list.map((lane) => probe(lane)));
  const body = {
    checkedAt: new Date().toISOString(),
    lanes: Object.fromEntries(list.map((lane, i) => [lane.key, statuses[i]])),
  };
  cache = { at: Date.now(), body };
  return json(body);
}
