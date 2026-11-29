/** Library entry: `import { call } from "api-anything"`. */
export { callReads } from "./batch.js";
export { browserAvailable, browserChoice, closeBrowser } from "./browser.js";
export { classify } from "./classify.js";
export { describeOperation } from "./describe.js";
export { call, heal, } from "./execute.js";
export { addOperation, capturePage, healOperation } from "./heal.js";
export { learnOperation, rankCandidates } from "./learn.js";
export { prepareLink } from "./links.js";
export { createServer, serveStdio } from "./mcp.js";
export { pull, search } from "./registry.js";
export { shutdown } from "./report.js";
export { getResult } from "./results.js";
export { parseSite, } from "./spec.js";
export { exportSite, listSites, loadSite, saveSite } from "./store.js";
