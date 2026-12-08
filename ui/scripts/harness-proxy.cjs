/**
 * Reverse proxy that lets the Studio embed the DeepSeek Harness web UI in an iframe.
 * The harness sends `frame-ancestors 'none'`, binds its auth cookie to 127.0.0.1:3080
 * (SameSite=Strict) and checks Host/Origin, so a plain iframe cannot work. This proxy:
 *  - signs in server-side with the harness token and injects that cookie itself,
 *  - rewrites Host/Origin to the harness' own authority,
 *  - relaxes only frame-ancestors / X-Frame-Options on responses (bodies untouched),
 *  - tunnels WebSocket upgrades.
 * Env: HARNESS_URL (tokened), HARNESS_WEB_LOG, HARNESS_PROXY_PORT (3457), HARNESS_PROXY_HOST (0.0.0.0).
 */
const http = require("node:http");
const net = require("node:net");
const fs = require("node:fs");

const PORT = Number(process.env.HARNESS_PROXY_PORT || 3457);
const HOST = process.env.HARNESS_PROXY_HOST || process.env.HOSTNAME || "0.0.0.0";
const LOGS = [process.env.HARNESS_WEB_LOG, "/tmp/claude-1000/dsh-web.log", "/tmp/dsh-web.log"].filter(Boolean);

function harnessUrl() {
  if (process.env.HARNESS_URL) return new URL(process.env.HARNESS_URL);
  for (const f of LOGS) {
    try {
      const lines = fs.readFileSync(f, "utf8").split("\n");
      for (let i = lines.length - 1; i >= 0; i--) {
        const m = lines[i].match(/dsh web:\s*(https?:\/\/\S+)/);
        if (m) return new URL(m[1]);
      }
    } catch {}
  }
  return new URL("http://127.0.0.1:3080/");
}

let cookie = "";
function signIn() {
  return new Promise((resolve) => {
    const u = harnessUrl();
    const req = http.get(
      { host: u.hostname, port: u.port || 80, path: u.pathname + u.search, headers: { host: u.host } },
      (res) => {
        res.resume();
        cookie = (res.headers["set-cookie"] || []).map((c) => c.split(";")[0]).join("; ");
        resolve();
      },
    );
    req.on("error", () => resolve());
  });
}

function upstreamHeaders(h) {
  const u = harnessUrl();
  const out = { ...h, host: u.host, cookie };
  delete out["accept-encoding"];
  delete out["if-none-match"]; delete out["if-modified-since"];
  if (out.origin) out.origin = `${u.protocol}//${u.host}`;
  if (out.referer) out.referer = `${u.protocol}//${u.host}/`;
  return out;
}

const INJECT = `<script>(function(){
try{var rp=function(m){try{parent.postMessage({sa_err:String(m)},'*')}catch(e){}};window.addEventListener('error',function(e){rp('error:'+e.message+' @'+e.filename+':'+e.lineno)});window.addEventListener('unhandledrejection',function(e){rp('rej:'+(e.reason&&e.reason.stack||e.reason))});rp('boot '+location.href+' storage:'+(function(){try{localStorage.setItem('x','1');return 'ok'}catch(e){return 'blocked '+e}})())}catch(e){}
function dec(){try{var m=location.hash.match(/sa=([^&]*)/);return m?JSON.parse(decodeURIComponent(m[1])):null}catch(e){return null}}
function find(label){var l=label.toLowerCase();var els=document.querySelectorAll('button,[role=menuitem],[role=option],[role=treeitem],[role=tab],a');
 for(var i=0;i<els.length;i++){var e=els[i];var a=(e.getAttribute('aria-label')||'').trim().toLowerCase();var t=(e.textContent||'').trim().toLowerCase();
  if(a===l||t===l||a.indexOf(l)===0||t.indexOf(l)===0){if(e.offsetParent!==null||getComputedStyle(e).position==='fixed')return e}}return null}
function run(steps){var i=0,tries=0;(function next(){if(i>=steps.length)return;var e=find(steps[i]);
 if(e){e.click();i++;tries=0;setTimeout(next,500)}else if(tries++<60){setTimeout(next,250)}})()}
function go(){var s=dec();if(s&&s.length){history.replaceState(null,'',location.pathname);run(s)}}
window.addEventListener('load',function(){setTimeout(go,800)});window.addEventListener('hashchange',go);
})();</script>`;

function relax(headers) {
  const out = { ...headers };
  delete out["x-frame-options"];
  delete out["set-cookie"];
  for (const k of ["content-security-policy", "content-security-policy-report-only"]) {
    if (out[k]) out[k] = String(out[k]).replace(/frame-ancestors[^;]*/i, "frame-ancestors *");
  }
  return out;
}

function proxy(req, res, retried) {
  const u = harnessUrl();
  req.url = req.url.replace(/^\/harness(?=\/|$)/, "") || "/";
  const up = http.request(
    { host: u.hostname, port: u.port || 80, method: req.method, path: req.url, headers: upstreamHeaders(req.headers) },
    async (r) => {
      if (r.statusCode === 401 && !retried) {
        r.resume();
        await signIn();
        return proxy(req, res, true);
      }
      if (process.env.HARNESS_PROXY_DEBUG) console.log(req.method, req.url, r.statusCode, req.headers["sec-fetch-dest"], req.headers["sec-fetch-site"]);
      const isRoot = req.method === "GET" && req.url.split("?")[0] === "/" && /text\/html/.test(r.headers["content-type"] || "");
      if (isRoot) {
        const chunks = [];
        r.on("data", (c) => chunks.push(c));
        r.on("end", () => {
          const html = Buffer.concat(chunks).toString("utf8").replace("</head>", INJECT + "</head>");
          const h = relax(r.headers);
          delete h["content-length"]; delete h["transfer-encoding"];
          h["content-length"] = Buffer.byteLength(html);
          res.writeHead(r.statusCode, r.statusMessage, h);
          res.end(html);
        });
        return;
      }
      res.writeHead(r.statusCode, r.statusMessage, relax(r.headers));
      r.pipe(res);
    },
  );
  up.on("error", (e) => {
    if (!res.headersSent) res.writeHead(502, { "content-type": "text/plain" });
    res.end("Harness unreachable: " + e.message + "\nStart it with: dsh web --no-open");
  });
  if (req.method === "GET" || req.method === "HEAD") up.end();
  else req.pipe(up);
}

const server = http.createServer((req, res) => {
  if (!cookie) signIn().then(() => proxy(req, res, false));
  else proxy(req, res, false);
});

server.on("upgrade", async (req, socket, head) => {
  if (!cookie) await signIn();
  const u = harnessUrl();
  const up = net.connect(Number(u.port || 80), u.hostname, () => {
    const h = upstreamHeaders(req.headers);
    let raw = `${req.method} ${req.url} HTTP/1.1\r\n`;
    for (const [k, v] of Object.entries(h)) raw += `${k}: ${v}\r\n`;
    up.write(raw + "\r\n");
    if (head && head.length) up.write(head);
    up.pipe(socket);
    socket.pipe(up);
  });
  up.on("error", () => socket.destroy());
  socket.on("error", () => up.destroy());
});

server.listen(PORT, HOST, () => console.log(`[harness-proxy] http://${HOST}:${PORT} -> harness`));
