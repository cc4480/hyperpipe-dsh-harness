import { posix, win32 } from "node:path";
import { OUI_NAME } from "../name";

export interface OuiPaths {
  config: string;
  data: string;
  workspace: string;
  binaries: string;
  engagements: string;
  scopeAudit: string;
  skills: string;
  db: string;
}

export function resolvePaths(
  env: Record<string, string | undefined>,
  platform: NodeJS.Platform,
  home: string,
): OuiPaths {
  const p = platform === "win32" ? win32 : posix;
  let config: string;
  let data: string;
  if (platform === "darwin") {
    config = data = p.join(home, "Library", "Application Support", OUI_NAME);
  } else {
    config = p.join(env["XDG_CONFIG_HOME"] || p.join(home, ".config"), OUI_NAME);
    data = p.join(env["XDG_DATA_HOME"] || p.join(home, ".local", "share"), OUI_NAME);
  }
  return {
    config,
    data,
    workspace: env["OUI_WORKSPACE"] || p.join(home, "OpenUI Workspace"),
    binaries: p.join(config, "binaries"),
    engagements: p.join(config, "engagements"),
    scopeAudit: p.join(data, "scope-audit.jsonl"),
    skills: p.join(data, "skills"),
    db: p.join(data, `${OUI_NAME}.db`),
  };
}
