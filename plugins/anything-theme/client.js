window.__ModuleLoader__.load({
  id: '@local/anything-theme',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    // Anything palette: one dark, one light, same 14 tokens.
    const TOKENS = {
      '--dsw-alias-bg-base':              { dark: '#0B0F14', light: '#F7F9FB' },
      '--dsw-alias-bg-layer-1':           { dark: '#10161D', light: '#FFFFFF' },
      '--dsw-alias-bg-layer-2':           { dark: '#141C25', light: '#EEF3F7' },
      '--dsw-alias-bg-overlay':           { dark: '#141C25', light: '#FFFFFF' },
      '--dsw-alias-border-l1':            { dark: '#1C2733', light: '#E2E8EE' },
      '--dsw-alias-border-l2':            { dark: '#263442', light: '#CBD5DF' },
      '--dsw-alias-brand-primary':        { dark: '#3DF5A3', light: '#0E9F6E' },
      '--dsw-alias-label-primary':        { dark: '#E8EEF4', light: '#0B1620' },
      '--dsw-alias-label-secondary':      { dark: '#9FB0C0', light: '#4A5A68' },
      '--dsw-alias-state-error-primary':  { dark: '#FF6B6B', light: '#C62828' },
      '--dsw-alias-state-idle-primary':   { dark: '#5B6B7A', light: '#8A97A3' },
      '--dsw-alias-state-success-primary':{ dark: '#3DF5A3', light: '#0E9F6E' },
      '--dsw-alias-state-warn-primary':   { dark: '#F5C451', light: '#B26A00' },
      '--dsw-specific-sidebar-fill':      { dark: '#0D1319', light: '#F1F5F9' },
    };

    const SIGNAL = '#3DF5A3';
    const INK = '#0B0F14';

    function Mark({ size = 26, className }) {
      const spokes = [0, 60, 120, 180, 240, 300].map((deg) => {
        const rad = (deg * Math.PI) / 180;
        return h('line', {
          key: deg,
          x1: 256, y1: 256,
          x2: 256 + 150 * Math.cos(rad),
          y2: 256 - 150 * Math.sin(rad),
          stroke: SIGNAL, strokeWidth: 44, strokeLinecap: 'round',
        });
      });
      return h('svg', {
        viewBox: '0 0 512 512', width: size, height: size, 'aria-hidden': true,
        className: className,
        style: { display: 'block', flex: 'none' },
      }, spokes, h('circle', { cx: 256, cy: 256, r: 34, fill: INK }),
         h('circle', { cx: 256, cy: 256, r: 12, fill: SIGNAL }));
    }

    function Name() {
      return h('span', {
        style: { fontWeight: 600, letterSpacing: '-0.01em', lineHeight: 1 },
      }, 'anything');
    }

    const HERO_CSS = `
.anything-hero { display:flex; flex:1 1 auto; flex-direction:column; align-items:center; justify-content:center;
  gap:18px; padding:48px 24px 36px; text-align:center; min-height:52vh; width:100%; }
.anything-hero .mark-wrap { display:flex; align-items:center; justify-content:center; }
.anything-hero .mark { width:120px; height:120px; animation: anything-spin 16s linear infinite; }
.anything-hero .mark circle:last-child { animation: anything-pulse 2.4s ease-in-out infinite; }
.anything-hero h2 { margin:0; font-size:clamp(38px,4.6vw,58px); line-height:1.05; letter-spacing:-.035em; font-weight:600; color:var(--dsw-alias-label-primary); }
.anything-hero p { margin:0; max-width:60ch; font-size:16.5px; line-height:1.6; color:var(--dsw-alias-label-secondary); }
.anything-hero .cta { display:flex; gap:12px; flex-wrap:wrap; justify-content:center; margin-top:8px; }
.anything-hero .btn { display:inline-flex; align-items:center; gap:8px; padding:12px 20px; border-radius:11px; font-size:15px; font-weight:600; text-decoration:none; cursor:pointer; border:1px solid transparent; }
.anything-hero .primary { background:var(--dsw-alias-brand-primary); color:#07120C; }
.anything-hero .ghost { border-color:var(--dsw-alias-border-l2); color:var(--dsw-alias-label-primary); background:transparent; }
.anything-hero .hint { font-family: var(--dsw-font-family-code, monospace); font-size:11.5px; color:var(--dsw-alias-label-secondary); opacity:.7; }
@media (prefers-reduced-motion: reduce) { .anything-hero .mark, .anything-hero .mark circle:last-child { animation:none } }
`;

    function Hero({ hero, children }) {
      const { useState } = React;
      const [copied, setCopied] = useState(false);
      // Blank-session home: show the Anything block above the shipped hero
      // content and hide only its "Into the Unknown" headline row.
      if (hero !== true) return h(React.Fragment, null, children);
      const copy = () => {
        const done = () => { setCopied(true); setTimeout(() => setCopied(false), 2000); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(PROMPT).then(done, done);
        else done();
      };
      return h(React.Fragment, null,
        h('style', null, HERO_CSS),
        h('div', { className: 'anything-hero' },
          h('div', { className: 'mark-wrap' }, h(Mark, { size: 120, className: 'mark' })),
          h('h2', null, 'One call. Every capability.'),
          h('p', null, 'Anything gives your agent 642 tools across 15 apps — and a superagent that takes a goal, opens a ticket and runs it.'),
          h('div', { className: 'cta' },
            h('button', { className: 'btn primary', onClick: copy }, copied ? 'Copied ✓' : 'Try superagent →'),
            h('a', { className: 'btn ghost', href: 'http://127.0.0.1:8788/site/docs/autonomy.html', target: '_blank', rel: 'noreferrer' }, 'How autonomy works')),
          h('div', { className: 'hint' }, 'the button copies a ready prompt — paste it in the composer below')
        ),
        children);
    }

    const PROMPT = 'Use the autonomy-anything tools: queue this goal and run one tick — "list the top-level files of ~/super-anything and report them". Keep mode=observe; do not arm unless I say so.';

    const LANDING_CSS = `
  :root {
    --ink: #0B0F14; --panel: #10161D; --panel-2: #131A22;
    --signal: #3DF5A3; --fog: #E8EEF4; --muted: #8A9AA8;
    --slate: #1C2733; --line: rgba(255,255,255,.07);
    --max: 1120px;
    --font: "Inter", "Segoe UI", system-ui, -apple-system, sans-serif;
    --mono: "SF Mono", "JetBrains Mono", ui-monospace, Menlo, monospace;
  }
  * { box-sizing: border-box; }
  .anything-page { margin: 0; background: var(--ink); color: var(--fog); }
  .anything-page { font-family: var(--font); line-height: 1.6; -webkit-font-smoothing: antialiased; }
  a { color: inherit; text-decoration: none; }
  .wrap { max-width: var(--max); margin: 0 auto; padding: 0 28px; }
  header { position: sticky; top: 0; backdrop-filter: blur(12px); background: rgba(11,15,20,.78); border-bottom: 1px solid var(--line); z-index: 10; }
  .nav { display: flex; align-items: center; gap: 14px; height: 64px; }
  .brand { display: flex; align-items: center; gap: 10px; font-weight: 600; letter-spacing: -.01em; }
  .brand svg { width: 26px; height: 26px; }
  nav { margin-left: auto; display: flex; gap: 22px; font-size: 14px; color: var(--muted); }
  nav a:hover { color: var(--fog); }
  .btn { display: inline-flex; align-items: center; gap: 8px; padding: 10px 16px; border-radius: 10px; font-size: 14px; font-weight: 500; border: 1px solid var(--line); }
  .btn.primary { background: var(--signal); color: #07120C; border-color: transparent; }
  .btn.ghost:hover { border-color: rgba(255,255,255,.2); }
  .hero { display: grid; grid-template-columns: 1.05fr .95fr; gap: 56px; align-items: center; padding: 88px 0 64px; }
  .eyebrow { font-family: var(--mono); font-size: 12px; letter-spacing: .14em; text-transform: uppercase; color: var(--signal); margin-bottom: 18px; }
  h1 { font-size: clamp(40px, 5.2vw, 64px); line-height: 1.04; letter-spacing: -.035em; margin: 0 0 20px; font-weight: 600; }
  h1 span { color: var(--signal); }
  .lede { font-size: 18px; color: var(--muted); max-width: 46ch; margin: 0 0 30px; }
  .cta { display: flex; gap: 12px; flex-wrap: wrap; }
  .code { background: linear-gradient(180deg, var(--panel), var(--panel-2)); border: 1px solid var(--line); border-radius: 16px; overflow: hidden; box-shadow: 0 30px 80px rgba(0,0,0,.45); }
  .code .bar { display: flex; gap: 6px; padding: 14px 16px; border-bottom: 1px solid var(--line); }
  .code .bar i { width: 10px; height: 10px; border-radius: 50%; background: #2A3644; display: block; }
  pre { margin: 0; padding: 20px 22px; font-family: var(--mono); font-size: 12.5px; line-height: 1.7; overflow-x: auto; }
  .k { color: #9DB4FF; } .s { color: var(--signal); } .c { color: #61707E; } .f { color: #FFD479; }
  .stats { display: grid; grid-template-columns: repeat(4, 1fr); border: 1px solid var(--line); border-radius: 16px; overflow: hidden; margin: 8px 0 88px; }
  .stat { padding: 22px 24px; border-right: 1px solid var(--line); background: var(--panel); }
  .stat:last-child { border-right: 0; }
  .stat b { display: block; font-size: 30px; letter-spacing: -.03em; }
  .stat span { font-size: 13px; color: var(--muted); }
  section { padding: 0 0 88px; }
  .sec-head { display: flex; align-items: baseline; justify-content: space-between; gap: 20px; margin-bottom: 26px; }
  h2 { font-size: 30px; letter-spacing: -.025em; margin: 0; font-weight: 600; }
  .sec-head p { color: var(--muted); margin: 6px 0 0; font-size: 15px; }
  .grid3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
  .feature { background: var(--panel); border: 1px solid var(--line); border-radius: 14px; padding: 22px; }
  .feature h3 { margin: 0 0 8px; font-size: 16px; font-weight: 600; }
  .feature p { margin: 0; color: var(--muted); font-size: 14px; }
  .apps { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
  .card { background: var(--panel); border: 1px solid var(--line); border-radius: 12px; padding: 16px 18px; transition: border-color .15s; }
  .card:hover { border-color: rgba(61,245,163,.35); }
  .card-top { display: flex; align-items: center; gap: 9px; }
  .card h3 { margin: 0; font-size: 15px; font-weight: 600; }
  .dot { width: 7px; height: 7px; border-radius: 50%; background: var(--signal); opacity: .8; }
  .count { margin-left: auto; font-family: var(--mono); font-size: 11.5px; color: var(--muted); }
  .card p { margin: 8px 0 0; font-size: 13px; }
  .mono { font-family: var(--mono); color: #6E7F8D; font-size: 12px !important; }
  .steps { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; counter-reset: s; }
  .step { position: relative; padding: 24px; border: 1px solid var(--line); border-radius: 14px; background: linear-gradient(180deg, var(--panel), transparent); }
  .step:before { counter-increment: s; content: "0" counter(s); font-family: var(--mono); color: var(--signal); font-size: 12px; letter-spacing: .12em; }
  .step h3 { margin: 10px 0 6px; font-size: 16px; }
  .step p { margin: 0; color: var(--muted); font-size: 14px; }
  footer { border-top: 1px solid var(--line); padding: 40px 0 56px; }
  .foot { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; color: var(--muted); font-size: 13px; }
  .foot .brand { color: var(--fog); }
  .foot .spacer { margin-left: auto; display: flex; align-items: center; gap: 18px; }
  .foot img { height: 20px; }
  @media (max-width: 900px) {
    .hero { grid-template-columns: 1fr; padding-top: 56px; gap: 36px; }
    .stats { grid-template-columns: repeat(2, 1fr); }
    .apps, .grid3, .steps { grid-template-columns: 1fr; }
    nav { display: none; }
  }
`;
    const LANDING_BODY = `<div class="anything-page">
<header><div class="wrap nav">
  <a class="brand" href="#top">
    <svg viewBox="0 0 512 512" aria-hidden="true"><g stroke="#3DF5A3" stroke-width="44" stroke-linecap="round"><line x1="256" y1="256" x2="256" y2="106"/><line x1="256" y1="256" x2="386" y2="181"/><line x1="256" y1="256" x2="386" y2="331"/><line x1="256" y1="256" x2="256" y2="406"/><line x1="256" y1="256" x2="126" y2="331"/><line x1="256" y1="256" x2="126" y2="181"/></g><circle cx="256" cy="256" r="34" fill="#0B0F14"/><circle cx="256" cy="256" r="12" fill="#3DF5A3"/></svg>
    anything
  </a>
  <nav>
    <a href="#apps">Apps</a><a href="#how">How it works</a><a href="docs/index.html">Docs</a><a href="https://github.com/cc4480/super-anything">GitHub</a>
  </nav>
  <a class="btn primary" href="docs/quickstart.html">Quickstart</a>
</div></header>

<main class="wrap" id="top">
  <section class="hero">
    <div>
      <div class="eyebrow">Open source · code-mode gateway</div>
      <h1>One call.<br>Every <span>capability</span>.</h1>
      <p class="lede">Anything is the open-source capability layer for agents: 642 tools across 15 apps, reached through code instead of a hundred schemas.</p>
      <div class="cta">
        <a class="btn primary" href="docs/quickstart.html">Get started</a>
        <a class="btn ghost" href="https://github.com/cc4480/super-anything">View on GitHub</a>
      </div>
    </div>
    <div class="code">
      <div class="bar"><i></i><i></i><i></i></div>
      <pre><span class="c">// search by intent, not by tool name</span>
<span class="k">const</span> hits = <span class="k">await</span> codemode.<span class="f">search</span>(<span class="s">"reverse this apk"</span>);

<span class="c">// one schema, read on demand</span>
<span class="k">await</span> codemode.<span class="f">describe</span>(
  <span class="s">"rea-android.inspect_android_package"</span>);

<span class="c">// one call, routed to the app</span>
<span class="k">const</span> pkg = <span class="k">await</span> codemode.<span class="f">call</span>(
  <span class="s">"rea-android.inspect_android_package"</span>,
  { path: <span class="s">"./app.apk"</span> });</pre>
    </div>
  </section>

  <div class="stats">
    <div class="stat"><b>642</b><span>tools</span></div>
    <div class="stat"><b>15</b><span>apps</span></div>
    <div class="stat"><b>16</b><span>playbook skills</span></div>
    <div class="stat"><b>1</b><span>gateway</span></div>
  </div>

  <section>
    <div class="sec-head"><div><h2>Built for context, not catalogues</h2><p>Three ideas do the work.</p></div></div>
    <div class="grid3">
      <div class="feature"><h3>Code mode</h3><p>Tool schemas stay out of the prompt until needed. The agent discovers, reads one schema, and writes one call.</p></div>
      <div class="feature"><h3>Playbooks, not just tools</h3><p>Every app ships a skill: when to use it, which tool first, the order, and the gates that must pass.</p></div>
      <div class="feature"><h3>Autonomy with a gate</h3><p>A goal queue turns tickets into worker sessions. Observe by default; arming is a deliberate act.</p></div>
    </div>
  </section>

  <section id="apps">
    <div class="sec-head"><div><h2>Fifteen apps. One call.</h2><p>Each with a first tool and a rulebook.</p></div><a class="btn ghost" href="docs/apps/README.html">All apps</a></div>
    <div class="apps">
      <article class="card">
        <div class="card-top"><span class="dot"></span><h3>rea</h3><span class="count">274 tools</span></div>
        <p class="muted">Reverse engineering</p>
        <p class="mono">bind a binary, inspect, annotate</p>
      </article>
      <article class="card">
        <div class="card-top"><span class="dot"></span><h3>rea-android</h3><span class="count">117 tools</span></div>
        <p class="muted">Android RE</p>
        <p class="mono">APK, ADB, Frida, JADX</p>
      </article>
      <article class="card">
        <div class="card-top"><span class="dot"></span><h3>alterego</h3><span class="count">109 tools</span></div>
        <p class="muted">Desktop control</p>
        <p class="mono">screen, windows, input, files</p>
      </article>
      <article class="card">
        <div class="card-top"><span class="dot"></span><h3>craft-anything</h3><span class="count">30 tools</span></div>
        <p class="muted">Clean-room rebuild</p>
        <p class="mono">evidence to rebuild</p>
      </article>
      <article class="card">
        <div class="card-top"><span class="dot"></span><h3>rust-anything</h3><span class="count">25 tools</span></div>
        <p class="muted">Rust migration</p>
        <p class="mono">replay-verified ports</p>
      </article>
      <article class="card">
        <div class="card-top"><span class="dot"></span><h3>superagent</h3><span class="count">14 tools</span></div>
        <p class="muted">Orchestration</p>
        <p class="mono">tickets and workers</p>
      </article>
      <article class="card">
        <div class="card-top"><span class="dot"></span><h3>webcrawl-anything</h3><span class="count">10 tools</span></div>
        <p class="muted">Web research</p>
        <p class="mono">search, read, crawl, extract</p>
      </article>
      <article class="card">
        <div class="card-top"><span class="dot"></span><h3>api-anything</h3><span class="count">9 tools</span></div>
        <p class="muted">API learning</p>
        <p class="mono">learn a site, call it</p>
      </article>
      <article class="card">
        <div class="card-top"><span class="dot"></span><h3>mcp-anything</h3><span class="count">5 tools</span></div>
        <p class="muted">MCP building</p>
        <p class="mono">generate and grade servers</p>
      </article>
      <article class="card">
        <div class="card-top"><span class="dot"></span><h3>autonomy-anything</h3><span class="count">5 tools</span></div>
        <p class="muted">Autonomy loop</p>
        <p class="mono">goal queue with a gate</p>
      </article>
      <article class="card">
        <div class="card-top"><span class="dot"></span><h3>binary-anything</h3><span class="count">4 tools</span></div>
        <p class="muted">Code-mode binaries</p>
        <p class="mono">list, help, run</p>
      </article>
      <article class="card">
        <div class="card-top"><span class="dot"></span><h3>CLI-Anything</h3><span class="count">3 tools</span></div>
        <p class="muted">App harnesses</p>
        <p class="mono">discover and install CLIs</p>
      </article>
      <article class="card">
        <div class="card-top"><span class="dot"></span><h3>binbridge</h3><span class="count">3 tools</span></div>
        <p class="muted">Binary whitelist</p>
        <p class="mono">17 vetted executables</p>
      </article>
      <article class="card">
        <div class="card-top"><span class="dot"></span><h3>skarn</h3><span class="count">3 tools</span></div>
        <p class="muted">Tool discovery</p>
        <p class="mono">find a tool, read its schema</p>
      </article>
      <article class="card">
        <div class="card-top"><span class="dot"></span><h3>parse-anything</h3><span class="count">1 tool</span></div>
        <p class="muted">Documents</p>
        <p class="mono">PDF, DOCX, HTML to text</p>
      </article>
    </div>
  </section>

  <section id="how">
    <div class="sec-head"><div><h2>How a request runs</h2><p>Three steps, every time.</p></div></div>
    <div class="steps">
      <div class="step"><h3>Search</h3><p>By intent — "reverse this apk", "port to rust" — not by memorised tool names.</p></div>
      <div class="step"><h3>Describe</h3><p>One schema, loaded only when the step needs it. No 600-tool prompt.</p></div>
      <div class="step"><h3>Execute</h3><p>The gateway routes it, the app answers, the playbook says what is next.</p></div>
    </div>
  </section>
</main>

<footer><div class="wrap foot">
  <span class="brand"><svg viewBox="0 0 512 512" style="width:20px;height:20px"><g stroke="#3DF5A3" stroke-width="44" stroke-linecap="round"><line x1="256" y1="256" x2="256" y2="106"/><line x1="256" y1="256" x2="386" y2="181"/><line x1="256" y1="256" x2="386" y2="331"/><line x1="256" y1="256" x2="256" y2="406"/><line x1="256" y1="256" x2="126" y2="331"/><line x1="256" y1="256" x2="126" y2="181"/></g></svg>anything</span>
  <span>·</span><span>The open-source capability layer for agents.</span>
  <span class="spacer">
    <a href="docs/index.html">Docs</a><a href="docs/quickstart.html">Quickstart</a><a href="https://github.com/cc4480/super-anything">GitHub</a>
    <a href="https://github.com/deepseek-ai/deepseek-harness"><img src="https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white" alt="powered by dsh"></a>
  </span>
</div></footer>
</div>`;

    function Welcome() {
      // Always the first screen on load; dismissal lasts for this view only.
      const [open, setOpen] = React.useState(true);
      const hostRef = React.useRef(null);
      const close = () => {
        setOpen(false);
        setTimeout(() => {
          const input = document.querySelector('textarea, [contenteditable="true"]');
          if (input && input.focus) input.focus();
        }, 60);
      };
      React.useEffect(() => {
        if (!open || !hostRef.current || hostRef.current.shadowRoot) return;
        const root = hostRef.current.attachShadow({ mode: 'open' });
        root.innerHTML = '<style>' + LANDING_CSS + '</style>' + LANDING_BODY;
        const onClick = (event) => {
          const anchor = event.target && event.target.closest ? event.target.closest('a') : null;
          if (!anchor) return;
          const href = anchor.getAttribute('href') || '';
          const label = (anchor.textContent || '').trim().toLowerCase();
          if (href.startsWith('#')) { event.preventDefault(); close(); return; }
          if (href.startsWith('docs/') || href.startsWith('./docs/') || href.startsWith('/site/')) {
            event.preventDefault();
            if (label.includes('get started') || label.includes('quickstart')) { close(); return; }
            window.open('http://127.0.0.1:8788/site/' + href.replace(/^\.?\/?/, ''), '_blank', 'noopener');
          }
        };
        root.addEventListener('click', onClick);
        return () => root.removeEventListener('click', onClick);
      }, [open]);
      if (!open) return null;
      return h('div', { style: { position: 'fixed', inset: 0, zIndex: 2147483000, overflow: 'auto', background: '#0B0F14' } },
        h('div', { ref: hostRef }),
        h('button', { onClick: close, style: { position: 'fixed', right: 20, bottom: 20, zIndex: 2147483001, background: '#3DF5A3', color: '#07120C', border: 'none', borderRadius: 10, padding: '10px 16px', fontWeight: 600, fontSize: 14, cursor: 'pointer' } }, 'Start →'));
    }

    return {
      inject: ['theme', 'slots'],
      apply(ctx) {
        ctx.effect(() => ctx.theme.overrideTokens('anything', TOKENS), 'anything-theme: tokens');
        ctx.effect(() => {
          const style = document.createElement('style');
          style.textContent = '[data-phase="hero"] [class*="headline"]{display:none !important}';
          document.head.appendChild(style);
          return () => style.remove();
        }, 'anything-theme: hide shipped hero headline');

        // Single slots take no id. If the shipped brand plugin already occupies
        // them, the registration throws; theme tokens still apply.
        const put = (slot, Component) => {
          try {
            ctx.slots.inject(slot, () => ctx.slots.register({ name: slot }, Component));
          } catch (error) {
            console.warn('[anything-theme] ' + slot + ' is occupied; keeping the host mark', error);
          }
        };
        put('sidebar.brand.mark', () => h(Mark, { size: 26 }));
        put('sidebar.brand.name', Name);
        put('conversation.hero.brand.mark', () => h(Mark, { size: 44 }));
        try {
          ctx.slots.inject('shell.overlay', () => ctx.slots.register({ name: 'shell.overlay', id: 'anything-welcome', order: -100 }, Welcome));
        } catch (error) {
          console.warn('[anything-theme] welcome overlay not registered', error);
        }
        try {
          ctx.slots.inject('conversation.hero.frame', () => ctx.slots.register({ name: 'conversation.hero.frame', id: 'anything-hero', order: 10 }, Hero));
        } catch (error) {
          console.warn('[anything-theme] hero frame layer not registered', error);
        }

        // Favicon: the wildcard, inline so it needs no asset route.
        ctx.effect(() => {
          const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="112" fill="' + INK + '"/><g stroke="' + SIGNAL + '" stroke-width="44" stroke-linecap="round"><line x1="256" y1="256" x2="256" y2="106"/><line x1="256" y1="256" x2="386" y2="181"/><line x1="256" y1="256" x2="386" y2="331"/><line x1="256" y1="256" x2="256" y2="406"/><line x1="256" y1="256" x2="126" y2="331"/><line x1="256" y1="256" x2="126" y2="181"/></g><circle cx="256" cy="256" r="34" fill="' + INK + '"/><circle cx="256" cy="256" r="12" fill="' + SIGNAL + '"/></svg>';
          const link = document.createElement('link');
          link.rel = 'icon';
          link.type = 'image/svg+xml';
          link.href = 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
          document.head.appendChild(link);
          return () => link.remove();
        }, 'anything-theme: favicon');
      },
    };
  },
});
