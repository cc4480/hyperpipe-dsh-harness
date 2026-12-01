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
:host{
  --ink:#0B0F14; --ink2:#0E141B; --panel:#10161D; --panel2:#131B24; --slate:#1C2733;
  --signal:#3DF5A3; --signal-dim:rgba(61,245,163,.14); --fog:#E8EEF4; --muted:#8A9AA8;
  --line:rgba(255,255,255,.08); --line2:rgba(255,255,255,.14);
  --font:"Inter","Segoe UI",system-ui,-apple-system,sans-serif; --mono:"JetBrains Mono",ui-monospace,SFMono-Regular,Menlo,monospace;
}
*{box-sizing:border-box}
html,body{margin:0}
body{background:var(--ink);color:var(--fog);font:16px/1.65 var(--font);-webkit-font-smoothing:antialiased;overflow-x:hidden}
.landing{--mx:0;--my:0;position:relative;min-height:100vh;background:
  radial-gradient(1100px 620px at 18% -10%, rgba(61,245,163,.14), transparent 60%),
  radial-gradient(900px 560px at 92% 8%, rgba(61,245,163,.07), transparent 60%),
  linear-gradient(180deg,#0B0F14 0%,#0B0F14 60%,#0A0E13 100%);}
.grid{position:fixed;inset:0;pointer-events:none;opacity:.35;background-image:
  linear-gradient(rgba(255,255,255,.035) 1px,transparent 1px),
  linear-gradient(90deg,rgba(255,255,255,.035) 1px,transparent 1px);
  background-size:72px 72px;mask-image:radial-gradient(1000px 700px at 50% 0%,#000 20%,transparent 75%)}
.wrap{max-width:1200px;margin:0 auto;padding:0 32px}
nav{display:flex;align-items:center;gap:32px;height:78px;position:relative;z-index:3}
.brand{display:flex;align-items:center;gap:11px;font-weight:650;letter-spacing:-.02em;font-size:17px;color:var(--fog)}
.brand svg{width:27px;height:27px}
.navlinks{display:flex;gap:28px;margin-left:auto;font-size:14.5px}
.navlinks a{color:var(--muted);text-decoration:none;transition:color .2s}
.navlinks a:hover{color:var(--fog)}
.nav-cta{padding:10px 18px;border-radius:10px;background:var(--signal);color:#06120C;font-weight:650;font-size:14px;text-decoration:none;transition:box-shadow .25s,transform .2s}
.nav-cta:hover{box-shadow:0 0 0 1px rgba(61,245,163,.5),0 8px 30px rgba(61,245,163,.28);transform:translateY(-1px)}
.hero{position:relative;display:grid;grid-template-columns:1.04fr .96fr;gap:64px;align-items:center;padding:70px 0 84px;z-index:2}
.ghost-wheel{position:absolute;right:-120px;top:-90px;width:640px;height:640px;opacity:.05;pointer-events:none;transform:translate(calc(var(--mx)*26px),calc(var(--my)*26px));transition:transform .6s cubic-bezier(.2,.7,.2,1)}
.ghost-wheel svg{width:100%;height:100%;animation:spin 90s linear infinite}
.eyebrow{font:600 11.5px/1 var(--mono);letter-spacing:.2em;text-transform:uppercase;color:var(--signal);display:flex;align-items:center;gap:10px;margin-bottom:22px}
.eyebrow::before{content:"";width:26px;height:1px;background:linear-gradient(90deg,var(--signal),transparent)}
h1{margin:0;font-size:clamp(58px,6.6vw,94px);line-height:.98;letter-spacing:-.045em;font-weight:640}
h1 .dim{color:var(--fog)} h1 .sig{color:var(--signal)}
.lead{margin:26px 0 0;max-width:560px;font-size:17.5px;line-height:1.66;color:var(--muted)}
.lead b{color:var(--fog);font-weight:600}
.ctas{display:flex;gap:14px;flex-wrap:wrap;margin-top:34px}
.btn{display:inline-flex;align-items:center;gap:9px;padding:13px 22px;border-radius:11px;font-size:15px;font-weight:650;text-decoration:none;border:1px solid transparent;cursor:pointer;transition:transform .2s,box-shadow .25s,border-color .2s}
.btn.primary{background:var(--signal);color:#06120C}
.btn.primary:hover{transform:translateY(-2px);box-shadow:0 0 0 1px rgba(61,245,163,.55),0 14px 44px rgba(61,245,163,.3)}
.btn.ghost{border-color:var(--line2);color:var(--fog);background:rgba(255,255,255,.02)}
.btn.ghost:hover{border-color:rgba(61,245,163,.45);box-shadow:0 0 26px rgba(61,245,163,.14);transform:translateY(-2px)}
.proof{display:flex;gap:28px;margin-top:44px;padding-top:26px;border-top:1px solid var(--line)}
.proof div b{display:block;font-size:15px;color:var(--fog)}
.proof div span{font-size:12.5px;color:var(--muted)}
.wheel-hero{width:132px;height:132px;margin-bottom:26px;position:relative}
.wheel-hero svg{width:100%;height:100%;overflow:visible}
.wheel-hero .ring{animation:spin 18s linear infinite;transform-origin:50% 50%}
.wheel-hero .core{animation:pulse 2.6s ease-in-out infinite;transform-origin:50% 50%}
.wheel-hero .halo{position:absolute;inset:-26px;border-radius:50%;background:radial-gradient(circle,rgba(61,245,163,.22),transparent 62%);filter:blur(6px);animation:breathe 4.5s ease-in-out infinite}
.code-card{position:relative;background:linear-gradient(180deg,rgba(19,27,36,.96),rgba(14,20,27,.96));border:1px solid var(--line2);border-radius:16px;padding:0 0 18px;box-shadow:0 30px 90px rgba(0,0,0,.55),0 0 0 1px rgba(61,245,163,.05);transform:translate3d(calc(var(--mx)*-14px),calc(var(--my)*-12px),0) rotateX(calc(var(--my)*4deg)) rotateY(calc(var(--mx)*-5deg));transition:transform .35s cubic-bezier(.2,.7,.2,1),box-shadow .35s;transform-style:preserve-3d}
.code-card:hover{box-shadow:0 40px 110px rgba(0,0,0,.6),0 0 44px rgba(61,245,163,.16)}
.code-card .bar{display:flex;align-items:center;gap:7px;padding:13px 16px;border-bottom:1px solid var(--line)}
.code-card .dot{width:10px;height:10px;border-radius:50%;background:#243341}
.code-card .dot:first-child{background:#3DF5A3aa}
.code-card pre{margin:0;padding:20px 22px;font:13.3px/1.85 var(--mono);color:#B9C7D4;overflow:auto}
.code-card .c{color:#5C7183}.code-card .k{color:#3DF5A3}.code-card .s{color:#9BE8C8}.code-card .n{color:#E8EEF4}
.code-card .glow{position:absolute;inset:-1px;border-radius:16px;pointer-events:none;background:linear-gradient(120deg,rgba(61,245,163,.18),transparent 40%);opacity:.55}
.stats{border-top:1px solid var(--line);border-bottom:1px solid var(--line);background:rgba(255,255,255,.012);position:relative;z-index:2}
.stats .wrap{display:grid;grid-template-columns:repeat(4,1fr);gap:24px;padding-top:34px;padding-bottom:34px}
.stat b{display:block;font-size:44px;line-height:1;letter-spacing:-.04em;font-weight:620}
.stat b em{font-style:normal;color:var(--signal)}
.stat span{display:block;margin-top:9px;font-size:13px;color:var(--muted);letter-spacing:.02em}
section{position:relative;z-index:2}
.sec{padding:96px 0 40px}
.sec h2{margin:0 0 14px;font-size:clamp(30px,3.4vw,44px);letter-spacing:-.035em;line-height:1.08;font-weight:620}
.sec .sub{color:var(--muted);max-width:640px;font-size:16.5px;margin:0}
.cards{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;margin-top:44px}
.card{position:relative;background:linear-gradient(180deg,rgba(19,27,36,.7),rgba(14,20,27,.7));border:1px solid var(--line);border-radius:14px;padding:26px;transition:transform .28s,border-color .28s,box-shadow .28s}
.card:hover{transform:translateY(-5px);border-color:rgba(61,245,163,.38);box-shadow:0 22px 60px rgba(0,0,0,.45),0 0 34px rgba(61,245,163,.1)}
.card .ico{width:38px;height:38px;border-radius:10px;display:grid;place-items:center;background:var(--signal-dim);border:1px solid rgba(61,245,163,.25);margin-bottom:18px}
.card h3{margin:0 0 8px;font-size:19px;letter-spacing:-.02em}
.card p{margin:0;color:var(--muted);font-size:14.5px}
.apps{display:flex;flex-wrap:wrap;gap:9px;margin-top:34px}
.chip{padding:7px 13px;border:1px solid var(--line);border-radius:999px;font:500 12.5px var(--mono);color:var(--muted);transition:color .2s,border-color .2s,box-shadow .2s}
.chip:hover{color:var(--fog);border-color:rgba(61,245,163,.45);box-shadow:0 0 18px rgba(61,245,163,.14)}
.band{margin:96px 0 0;padding:64px 0;border-top:1px solid var(--line);background:radial-gradient(700px 300px at 50% 0%,rgba(61,245,163,.12),transparent 70%)}
.band .wrap{display:flex;align-items:center;justify-content:space-between;gap:32px;flex-wrap:wrap}
.band h2{margin:0;font-size:clamp(26px,3vw,38px);letter-spacing:-.03em}
.band p{margin:8px 0 0;color:var(--muted)}
footer{padding:30px 0 42px;color:#61707E;font-size:12.5px;display:flex;align-items:center;gap:14px;flex-wrap:wrap}
footer .badge{margin-left:auto;display:inline-flex;align-items:center;gap:7px;padding:4px 9px;border:1px solid var(--line);border-radius:999px;font-size:11px;color:var(--muted)}
footer .badge b{color:var(--signal);font-weight:650}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes pulse{0%,100%{opacity:.55;transform:scale(.92)}50%{opacity:1;transform:scale(1.05)}}
@keyframes breathe{0%,100%{opacity:.5}50%{opacity:1}}
@media (max-width:980px){.hero{grid-template-columns:1fr;gap:44px;padding-top:44px}.ghost-wheel{display:none}.stats .wrap{grid-template-columns:repeat(2,1fr)}.cards{grid-template-columns:1fr}.navlinks{display:none}}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}

.code-card pre.code{min-height:23.5em;position:relative}
.code-line{white-space:pre-wrap;min-height:1.85em}
.code-line.active{background:linear-gradient(90deg,rgba(61,245,163,.07),transparent);box-shadow:inset 2px 0 0 rgba(61,245,163,.7)}
.caret{display:inline-block;width:8px;height:15px;margin-left:2px;vertical-align:-2px;background:var(--signal);box-shadow:0 0 10px rgba(61,245,163,.9);animation:blink 1s steps(1) infinite}
.code-card .scan{position:absolute;inset:0;border-radius:16px;overflow:hidden;pointer-events:none}
.code-card .scan::after{content:"";position:absolute;left:0;right:0;height:45%;background:linear-gradient(180deg,transparent,rgba(61,245,163,.055),transparent);animation:scan 7s linear infinite}
@keyframes blink{50%{opacity:0}}
@keyframes scan{0%{top:-45%}100%{top:115%}}
.code-card .glow{animation:cardGlow 6s ease-in-out infinite}
.code-card .term-status{margin-left:auto;font:500 10.5px var(--mono);letter-spacing:.14em;text-transform:uppercase;color:#3DF5A3;opacity:.8;display:flex;align-items:center;gap:6px}
.code-card .term-status::before{content:"";width:6px;height:6px;border-radius:50%;background:#3DF5A3;box-shadow:0 0 8px #3DF5A3;animation:blink 1.6s ease-in-out infinite}
@keyframes cardGlow{0%,100%{opacity:.45}50%{opacity:.8}}
`;
    const LANDING_HTML = `<div class="landing" id="landing">
  <div class="grid"></div>
  <div class="wrap"><nav>
    <a class="brand" href="#"><svg viewBox="0 0 512 512"><g stroke="#3DF5A3" stroke-width="46" stroke-linecap="round"><line x1="256" y1="256" x2="256" y2="96"/><line x1="256" y1="256" x2="394" y2="176"/><line x1="256" y1="256" x2="394" y2="336"/><line x1="256" y1="256" x2="256" y2="416"/><line x1="256" y1="256" x2="118" y2="336"/><line x1="256" y1="256" x2="118" y2="176"/></g><circle cx="256" cy="256" r="30" fill="#0B0F14"/><circle cx="256" cy="256" r="10" fill="#3DF5A3"/></svg>anything</a>
    <div class="navlinks"><a href="#" data-doc="apps/README">Apps</a><a href="#" data-doc="architecture">How it works</a><a href="#" data-doc="index">Docs</a><a href="#" data-doc="quickstart">Quickstart</a><a href="https://github.com/cc4480/super-anything">GitHub</a></div>
    <a class="nav-cta" href="#" data-enter>Get started</a>
  </nav></div>

  <div class="wrap hero">
    <div class="ghost-wheel"><svg viewBox="0 0 512 512"><g stroke="#3DF5A3" stroke-width="18" stroke-linecap="round" fill="none"><circle cx="256" cy="256" r="238" opacity=".35"/><line x1="256" y1="256" x2="256" y2="30"/><line x1="256" y1="256" x2="452" y2="142"/><line x1="256" y1="256" x2="452" y2="370"/><line x1="256" y1="256" x2="256" y2="482"/><line x1="256" y1="256" x2="60" y2="370"/><line x1="256" y1="256" x2="60" y2="142"/></g></svg></div>
    <div>
      <div class="wheel-hero">
        <div class="halo"></div>
        <svg viewBox="0 0 512 512">
          <g class="ring" stroke="#3DF5A3" stroke-width="44" stroke-linecap="round">
            <line x1="256" y1="256" x2="256" y2="86"/><line x1="256" y1="256" x2="403" y2="171"/>
            <line x1="256" y1="256" x2="403" y2="341"/><line x1="256" y1="256" x2="256" y2="426"/>
            <line x1="256" y1="256" x2="109" y2="341"/><line x1="256" y1="256" x2="109" y2="171"/>
          </g>
          <circle class="core" cx="256" cy="256" r="34" fill="#0B0F14" stroke="#3DF5A3" stroke-width="10"/>
        </svg>
      </div>
      <div class="eyebrow">Open source · code-mode gateway</div>
      <h1>One call.<br><span class="sig">Every</span> capability.</h1>
      <p class="lead">Anything is the open-source capability layer for agents: <b>642 tools across 15 apps</b>, reached through code instead of a hundred schemas. The superagent takes a goal, opens a ticket, and runs it.</p>
      <div class="ctas">
        <a class="btn primary" href="#" data-enter>Get started <span>→</span></a>
        <a class="btn ghost" href="https://github.com/cc4480/super-anything">View on GitHub</a>
      </div>
      <div class="proof">
        <div><b>15 apps</b><span>one gateway</span></div>
        <div><b>16 playbooks</b><span>when, not just how</span></div>
        <div><b>MIT</b><span>open source</span></div>
      </div>
    </div>
    <div class="code-card">
      <div class="glow"></div><div class="scan"></div>
      <div class="bar"><span class="dot"></span><span class="dot"></span><span class="dot"></span><span class="term-status">● streaming</span></div>
      <pre class="code" id="code-stream"></pre>
    </div>
  </div>

  <div class="stats"><div class="wrap">
    <div class="stat"><b>642</b><span>tools through one gateway</span></div>
    <div class="stat"><b><em>15</em></b><span>apps, each with a playbook</span></div>
    <div class="stat"><b>16</b><span>capability skills</span></div>
    <div class="stat"><b>1</b><span>call to route them all</span></div>
  </div></div>

  <section class="sec" id="how"><div class="wrap">
    <h2>Built for context, not catalogues</h2>
    <p class="sub">Three ideas do the work: keep schemas out of the prompt, ship judgement with the tools, and make autonomy deliberate.</p>
    <div class="cards">
      <div class="card"><div class="ico">⌘</div><h3>Code mode</h3><p>Tool schemas stay out of the prompt until needed. The agent discovers, reads one schema, and writes one call.</p></div>
      <div class="card"><div class="ico">✦</div><h3>Playbooks, not just tools</h3><p>Every app ships a skill: when to use it, which tool first, the order, and the gates that must pass.</p></div>
      <div class="card"><div class="ico">⛨</div><h3>Autonomy with a gate</h3><p>A goal queue turns tickets into worker sessions. Observe by default; arming is a deliberate act.</p></div>
    </div>
    <div class="apps" id="apps">
      <span class="chip">rea</span><span class="chip">rea-android</span><span class="chip">craft-anything</span><span class="chip">rust-anything</span><span class="chip">webcrawl</span><span class="chip">api-anything</span><span class="chip">parse-anything</span><span class="chip">mcp-anything</span><span class="chip">CLI-Anything</span><span class="chip">alterego</span><span class="chip">binary-anything</span><span class="chip">autonomy-anything</span><span class="chip">superagent</span><span class="chip">skarn</span><span class="chip">binbridge</span>
    </div>
  </div></section>

  <div class="band"><div class="wrap">
    <div><h2>Give your agent every capability.</h2><p>Start a session, or copy a superagent prompt and watch it run.</p></div>
    <div class="ctas"><a class="btn primary" href="#" data-enter>Start building →</a><a class="btn ghost" href="#" data-doc="index">Read the docs</a></div>
  </div></div>

  <div class="wrap"><footer><span>Anything · the capability layer for agents</span><span class="badge">powered by <b>dsh</b></span></footer></div>
</div>`;

    const DOCS = [{"slug": "index", "title": "Anything", "html": "<p align=\"center\"><img src=\"/brand/png/anything-mark-512.png\" width=\"72\" alt=\"Anything\"></p>\n<h1>Anything</h1>\n<p><strong>The open-source capability layer for agents.</strong> 642 tools · 15 apps · one call.</p>\n<p>Anything puts a code-mode gateway in front of every capability an agent needs: reverse engineering, Rust migration, clean-room rebuilds, web research, document extraction, desktop control, binaries, and an autonomy loop. The agent writes a short JavaScript call instead of carrying hundreds of tool schemas in its prompt.</p>\n<h2>Why it exists</h2>\n<p>MCP made tools composable but expensive: every server is attached wholesale, and a dozen servers mean hundreds of tools competing for context. Code mode flips it — one <code>execute</code> tool, discovery by search, and only the code for the current step.</p>\n<p>Anything adds the layer above: <strong>curated apps with playbooks</strong>. Each app ships a skill that says when to use it, which tool to call first, the order of operations, and the gates that must pass. The gateway routes; the playbook directs.</p>\n<h2>What is in it</h2>\n<table><thead><tr><th>area</th><th>what it is</th></tr></thead><tbody><tr><td>15 apps</td><td>rea, rea-android, craft-anything, rust-anything, webcrawl, api-anything, parse-anything, mcp-anything, CLI-Anything, alterego, binary-anything, autonomy-anything, superagent, skarn, binbridge</td></tr><tr><td>642 tools</td><td>exposed through one gateway, discovered on demand</td></tr><tr><td>16 skills</td><td>one <code>cap-*</code> per app plus <code>cap-routing</code></td></tr><tr><td>autonomy</td><td>superagent tickets + the autonomy-anything goal queue</td></tr><tr><td>self-healing</td><td>generated configs, drift checks, health loop</td></tr></tbody></table>\n<h2>Start here</h2>\n<ol><li><a href=\"#\" data-doc=\"quickstart\">Quickstart</a> — five minutes to a working call.</li><li><a href=\"#\" data-doc=\"apps/README\">Apps</a> — every app with triggers and recipes.</li><li><a href=\"#\" data-doc=\"use-cases\">Use cases</a> — eight scenarios with exact first calls.</li><li><a href=\"#\" data-doc=\"architecture\">Architecture</a> — how the gateway, manifest and skills fit.</li><li><a href=\"#\" data-doc=\"autonomy\">Autonomy</a> — the ticket loop and its safety gate.</li></ol>\n<h2>The tools come from 17 upstream repos</h2>\n<p>This repository is <strong>separate from the projects it drives</strong> (<code>~/anything-suite/</code>). Their licenses stay theirs; this repo owns the gateway configuration, the three in-house apps, the skills and the docs.</p>\n<hr>\n<p><a href=\"https://github.com/deepseek-ai/deepseek-harness\"><img alt=\"\" src=\"https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white\"></a></p>"}, {"slug": "quickstart", "title": "Quickstart", "html": "<p align=\"center\"><img src=\"/brand/png/anything-mark-512.png\" width=\"56\" alt=\"Anything\"></p>\n<h1>Quickstart</h1>\n<p>A working capability call in five minutes.</p>\n<h2>1. Check the checkout</h2>\n<pre><code class=\"language-sh\">cd .mcp-cli-bridge\nnode caps.mjs verify     # configs match manifest.json\nnode caps.mjs doctor     # every upstream command resolves\nnode caps.mjs list       # what is attached right now</code></pre>\n<p>If a generated file drifted, <code>node caps.mjs gen</code> rewrites it. If an upstream is broken, <code>doctor</code> names the missing path.</p>\n<h2>2. Attach the gateway</h2>\n<p>Anything is an MCP server: <code>node .mcp-cli-bridge/codemode/server.js</code> with</p>\n<pre><code class=\"language-\">CODEMODE_CONFIG  .mcp-cli-bridge/codemode/upstreams.json\nCODEMODE_CATALOG .mcp-cli-bridge/codemode/.catalog.json</code></pre>\n<p>A DSH profile mounts it as <code>@deepseek-ai/dsh-mcp-client</code> (see the profile's <code>cordis.patch.yml</code>). After changing the manifest, regenerate and refresh the gateway from your client.</p>\n<h2>3. First call</h2>\n<p>The gateway exposes three meta-tools: <code>search</code>, <code>describe</code>, <code>execute</code>.</p>\n<pre><code class=\"language-js\">const hits = await codemode.search('parse a pdf');\nconst tool = await codemode.describe('cli-bridge.parse_document');\nconst out  = await codemode.call('cli-bridge.parse_document',\n  { path: '/home/you/file.pdf', format: 'content' });</code></pre>\n<p>That is the whole pattern: search by intent, describe to see the schema, execute with a real call.</p>\n<h2>4. Three recipes</h2>\n<table><thead><tr><th>goal</th><th>call</th></tr></thead><tbody><tr><td>extract a document</td><td><code>cli-bridge.parse_document {path, format}</code></td></tr><tr><td>run a binary</td><td><code>binary-anything.binary_run {name:\"jq\", args:[\"-n\",\"{}\"]}</code></td></tr><tr><td>look at the desktop</td><td><code>alterego.desktop_state {}</code></td></tr></tbody></table>\n<h2>5. Where to go next</h2>\n<ul><li><a href=\"#\" data-doc=\"apps/README\">Apps</a> for triggers and rules per app</li><li><a href=\"#\" data-doc=\"use-cases\">Use cases</a> for multi-step scenarios</li><li><a href=\"#\" data-doc=\"autonomy\">Autonomy</a> to turn goals into tickets</li></ul>\n<h2>Troubleshooting</h2>\n<table><thead><tr><th>symptom</th><th>cause</th><th>fix</th></tr></thead><tbody><tr><td><code>catalog STALE</code></td><td>manifest changed, gateway not refreshed</td><td>regenerate, then refresh</td></tr><tr><td><code>unknown binary</code></td><td>not in the whitelist</td><td>add it to <code>binaries.json</code></td></tr><tr><td>empty output, exit 0</td><td>a wrapper that prints nothing</td><td>check the wrapper's expected output</td></tr><tr><td><code>unauthorized</code> on the panel</td><td>DSH host auth</td><td>use the bridge tools, not the panel API</td></tr></tbody></table>\n<hr>\n<p><a href=\"https://github.com/deepseek-ai/deepseek-harness\"><img alt=\"\" src=\"https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white\"></a></p>"}, {"slug": "use-cases", "title": "Use cases", "html": "<p align=\"center\"><img src=\"/brand/png/anything-mark-512.png\" width=\"56\" alt=\"Anything\"></p>\n<h1>Use cases</h1>\n<p>Eight things the app can do today, with the first call for each.</p>\n<h2>1. Reverse an Android app</h2>\n<p><strong>Ask:</strong> \"reverse this APK\" <strong>Starts with:</strong> <code>rea-android.inspect_android_package {path}</code> — manifest, SDK, permissions <strong>Then:</strong> <code>inspect_apk_signature</code> → <code>decode_android_resources</code> → <code>list_adb_devices</code> for runtime work</p>\n<h2>2. Understand a desktop binary</h2>\n<p><strong>Ask:</strong> \"what does this binary do\" <strong>Starts with:</strong> <code>rea.binary_session</code> → <code>rea.open_binary {path}</code> → <code>rea.binary_overview</code> <strong>Then:</strong> targeted <code>inspect_*</code> by question; <code>annotate_native_function</code> to record findings</p>\n<h2>3. Port a codebase to Rust</h2>\n<p><strong>Ask:</strong> \"port this to Rust\" <strong>Starts with:</strong> <code>rust-anything.analyze {repo}</code> for the ranked plan <strong>Then:</strong> <code>bridge</code> → implement → <code>record</code> → <code>build</code> → <code>diff</code> → <code>gate</code> → <code>enable</code> → <code>report</code></p>\n<h2>4. Rebuild an app from evidence</h2>\n<p><strong>Ask:</strong> \"figure out how this works and rebuild it\" <strong>Starts with:</strong> <code>craft-anything.core_target_open {path}</code> → <code>core_brief_write</code> <strong>Then:</strong> <code>list_toolsets</code>, evidence → hypotheses → findings → <code>rebuild_check</code> → report</p>\n<h2>5. Research the web</h2>\n<p><strong>Ask:</strong> \"find out how X handles Y\" <strong>Starts with:</strong> <code>webcrawl-anything.web_search {query}</code> <strong>Then:</strong> <code>web_read</code> the top results, <code>web_extract</code> for fields, <code>web_rerank</code> against the question</p>\n<h2>6. Learn a site's API</h2>\n<p><strong>Ask:</strong> \"call this site's API\" <strong>Starts with:</strong> <code>api-anything.find_sites</code> → <code>list_operations</code> <strong>Then:</strong> <code>call_operation</code>, poll <code>get_job</code> / <code>get_result</code></p>\n<h2>7. Extract a document</h2>\n<p><strong>Ask:</strong> \"extract the text from this PDF\" <strong>Starts with:</strong> <code>cli-bridge.parse_document {path, format:\"content\"}</code> <strong>Then:</strong> <code>format:\"json\"</code> when you need structure</p>\n<h2>8. Drive the desktop</h2>\n<p><strong>Ask:</strong> \"what's on my screen\" / \"click Save\" <strong>Starts with:</strong> <code>alterego.desktop_state {}</code> <strong>Then:</strong> <code>list_windows</code> → <code>focus_window</code> → <code>type_text</code> / <code>mouse_click</code> → <code>desktop_state</code> to verify</p>\n<h2>9. Run one autonomous goal</h2>\n<p><strong>Ask:</strong> \"queue this and let it run\" <strong>Starts with:</strong> <code>autonomy-anything.autonomy_queue {action:\"add\", text}</code> <strong>Then:</strong> <code>autonomy_config {mode:\"armed\"}</code> on an explicit decision, <code>autonomy_loop {action:\"tick\"}</code></p>\n<h2>10. Generate or grade an MCP server</h2>\n<p><strong>Ask:</strong> \"make an MCP server from this spec\" <strong>Starts with:</strong> <code>cli-bridge.mcp_analyze {source}</code> <strong>Then:</strong> <code>mcp_generate</code> / <code>mcp_quick</code> → <code>mcp_validate</code> → <code>mcp_eval</code></p>\n<hr>\n<p><a href=\"https://github.com/deepseek-ai/deepseek-harness\"><img alt=\"\" src=\"https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white\"></a></p>"}, {"slug": "architecture", "title": "Architecture", "html": "<p align=\"center\"><img src=\"/brand/png/anything-mark-512.png\" width=\"56\" alt=\"Anything\"></p>\n<h1>Architecture</h1>\n<p>One gateway, one manifest, generated configs, skills on top.</p>\n<pre><code class=\"language-\">manifest.json ──gen──&gt; upstreams.json / tools.json / binaries.json\n      │                        │\n      │                        ▼\n      │              codemode gateway (MCP)\n      │                 search · describe · execute\n      │                        │\n      │                        ▼\n      │            15 apps / 642 tools\n      │\n      └──map/docs──&gt; capability-map.json + cap-* skills + docs/apps</code></pre>\n<h2>Pieces</h2>\n<table><thead><tr><th>piece</th><th>role</th></tr></thead><tbody><tr><td><code>manifest.json</code></td><td>single source of truth: upstreams, wrappers, binaries, guidance</td></tr><tr><td><code>caps.mjs</code></td><td><code>gen</code>, <code>verify</code>, <code>doctor</code>, <code>map</code>, <code>docs</code></td></tr><tr><td><code>codemode/</code></td><td>gateway runtime, generated configs, live catalog</td></tr><tr><td><code>capability-map.json</code></td><td>app → tools → entry points, generated</td></tr><tr><td><code>skills/cap-*</code></td><td>one playbook per app, generated from the map</td></tr><tr><td><code>docs/</code></td><td>this site; app pages generated, narrative pages authored</td></tr></tbody></table>\n<h2>Request flow</h2>\n<ol><li>The agent searches by intent (<code>codemode.search</code>).</li><li>It reads one schema (<code>describe</code>), never the whole catalog.</li><li>It writes one call (<code>execute</code> / <code>call</code>), which the gateway routes to the app.</li><li>The app answers; the agent acts on the result.</li></ol>\n<p>Tool schemas never enter the prompt until they are needed — that is the code-mode trade: a small fixed surface, discovery on demand.</p>\n<h2>Drift guards</h2>\n<table><thead><tr><th>guard</th><th>catches</th></tr></thead><tbody><tr><td><code>caps.mjs verify</code></td><td>generated configs differing from the manifest</td></tr><tr><td><code>caps.mjs map --check</code></td><td>capability-map or skills drifting</td></tr><tr><td><code>caps.mjs docs --check</code></td><td>app docs drifting from the live catalog</td></tr><tr><td><code>doctor</code></td><td>upstream commands or cwds that no longer resolve</td></tr><tr><td>self-check</td><td>all of the above plus gateway heartbeat</td></tr></tbody></table>\n<h2>Adding a capability</h2>\n<pre><code class=\"language-sh\">cd .mcp-cli-bridge\nnode caps.mjs gen &amp;&amp; node caps.mjs verify &amp;&amp; node caps.mjs doctor\nnode caps.mjs map &amp;&amp; node caps.mjs docs</code></pre>\n<p>Then refresh the gateway. A binary costs one entry in <code>repos/binary-anything/binaries.json</code>; an app costs one <code>guidance</code> block.</p>\n<hr>\n<p><a href=\"https://github.com/deepseek-ai/deepseek-harness\"><img alt=\"\" src=\"https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white\"></a></p>"}, {"slug": "autonomy", "title": "Autonomy", "html": "<p align=\"center\"><img src=\"/brand/png/anything-mark-512.png\" width=\"56\" alt=\"Anything\"></p>\n<h1>Autonomy</h1>\n<p>Two pieces: <strong>superagent</strong> runs the tickets, <strong>autonomy-anything</strong> feeds them.</p>\n<h2>What superagent does</h2>\n<p>A DeepSeek Harness bundle that turns authorized requests into Tickets, runs each in its own DSH session and directory, and reports back — with a panel showing what needs a person. In this install: 14 <code>orchestrator_*</code> tools over a loopback bridge, GitHub source disabled, eval mode <code>observe</code>, zero tickets.</p>\n<h2>What autonomy-anything adds</h2>\n<p>Superagent's tools can route work but nothing can create a trigger. Autonomy-anything is the intake: a goal queue, an observe/armed gate, and an interval loop.</p>\n<table><thead><tr><th>tool</th><th>role</th></tr></thead><tbody><tr><td><code>autonomy_status</code></td><td>mode, queue, loop, bridge health</td></tr><tr><td><code>autonomy_queue</code></td><td>stage goals (never submits)</td></tr><tr><td><code>autonomy_config</code></td><td><code>observe</code> or <code>armed</code>, max in flight, interval</td></tr><tr><td><code>autonomy_submit</code></td><td>one goal, armed + <code>confirm:true</code></td></tr><tr><td><code>autonomy_loop</code></td><td>start / stop / tick</td></tr></tbody></table>\n<h2>The loop</h2>\n<pre><code class=\"language-\">goal → queue → arm → tick → POST /work → ticket → worker session → report</code></pre>\n<p>A tick submits only when armed and below <code>max_in_flight</code> (default 1). Every submitted goal is recorded in the queue as <code>submitted</code> with its ticket id.</p>\n<h2>Activation</h2>\n<p>Two files, one restart:</p>\n<ol><li><code>repos/autonomy-anything/patch/0001-bridge-work-route.patch</code> — adds <code>POST /work</code></li></ol>\n<p>to superagent's bridge (bearer token, loopback only).</p>\n<ol><li><code>patch/worker-codemode.yml</code> — mounts the codemode gateway in the worker preset so</li></ol>\n<p>workers see all 642 tools.</p>\n<p><code>patch/apply.sh</code> applies both with backups and rebuilds. The running process keeps its old code until restarted.</p>\n<h2>Safety</h2>\n<ul><li>Observe by default; direct submit needs <code>armed + confirm:true</code>.</li><li>Workers run <code>danger-full-access</code> as you — arm deliberately, keep one in flight.</li><li>No internet triggers: the GitHub source is disabled, so autonomy here is goal-driven.</li><li>The bridge token is a privilege: it can drive the orchestrator.</li></ul>\n<hr>\n<p><a href=\"https://github.com/deepseek-ai/deepseek-harness\"><img alt=\"\" src=\"https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white\"></a></p>"}, {"slug": "apps/README", "title": "Apps", "html": "<p align=\"center\"><img src=\"/brand/png/anything-mark-512.png\" width=\"56\" alt=\"Anything\"></p>\n<h1>Apps</h1>\n<p>Everything the gateway can reach, with the first tool to call. Each page has triggers, recipes, rules and gates.</p>\n<table><thead><tr><th>app</th><th>tools</th><th>domain</th><th>first tool</th><th>skill</th></tr></thead><tbody><tr><td><a href=\"#\" data-doc=\"rea\"><code>rea</code></a></td><td>274</td><td>reverse-engineering</td><td><code>binary_session</code></td><td><code>cap-rea</code></td></tr><tr><td><a href=\"#\" data-doc=\"rea-android\"><code>rea-android</code></a></td><td>117</td><td>android-reverse-engineering</td><td><code>inspect_android_package</code></td><td><code>cap-rea-android</code></td></tr><tr><td><a href=\"#\" data-doc=\"alterego\"><code>alterego</code></a></td><td>109</td><td>desktop-control</td><td><code>desktop_state</code></td><td><code>cap-alterego</code></td></tr><tr><td><a href=\"#\" data-doc=\"craft-anything\"><code>craft-anything</code></a></td><td>30</td><td>clean-room-rebuild</td><td><code>core_targets_list</code></td><td><code>cap-craft-anything</code></td></tr><tr><td><a href=\"#\" data-doc=\"rust-anything\"><code>rust-anything</code></a></td><td>25</td><td>rust-migration</td><td><code>analyze</code></td><td><code>cap-rust-anything</code></td></tr><tr><td><a href=\"#\" data-doc=\"superagent\"><code>superagent</code></a></td><td>14</td><td>agent-orchestration</td><td><code>orchestrator_read</code></td><td><code>cap-superagent</code></td></tr><tr><td><a href=\"#\" data-doc=\"webcrawl-anything\"><code>webcrawl-anything</code></a></td><td>10</td><td>web-research</td><td><code>web_search</code></td><td><code>cap-webcrawl-anything</code></td></tr><tr><td><a href=\"#\" data-doc=\"api-anything\"><code>api-anything</code></a></td><td>9</td><td>api-learning</td><td><code>list_sites</code></td><td><code>cap-api-anything</code></td></tr><tr><td><a href=\"#\" data-doc=\"autonomy-anything\"><code>autonomy-anything</code></a></td><td>6</td><td>autonomy-loop</td><td><code>autonomy_status</code></td><td><code>cap-autonomy-anything</code></td></tr><tr><td><a href=\"#\" data-doc=\"mcp-anything\"><code>mcp-anything</code></a></td><td>5</td><td>mcp-building</td><td><code>mcp_analyze</code></td><td><code>cap-mcp-anything</code></td></tr><tr><td><a href=\"#\" data-doc=\"binary-anything\"><code>binary-anything</code></a></td><td>4</td><td>binary-execution</td><td><code>binary_list</code></td><td><code>cap-binary-anything</code></td></tr><tr><td><a href=\"#\" data-doc=\"CLI-Anything\"><code>CLI-Anything</code></a></td><td>3</td><td>app-harnesses</td><td><code>cli_hub_list</code></td><td><code>cap-cli-anything</code></td></tr><tr><td><a href=\"#\" data-doc=\"binbridge\"><code>binbridge</code></a></td><td>3</td><td>binary-execution</td><td><code>list_binaries</code></td><td><code>cap-binbridge</code></td></tr><tr><td><a href=\"#\" data-doc=\"skarn\"><code>skarn</code></a></td><td>3</td><td>tool-discovery</td><td><code>search</code></td><td><code>cap-skarn</code></td></tr><tr><td><a href=\"#\" data-doc=\"parse-anything\"><code>parse-anything</code></a></td><td>1</td><td>documents</td><td><code>parse_document</code></td><td><code>cap-parse-anything</code></td></tr></tbody></table>\n<hr>\n<p><a href=\"https://github.com/deepseek-ai/deepseek-harness\"><img alt=\"\" src=\"https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white\"></a></p>"}, {"slug": "apps/CLI-Anything", "title": "CLI-Anything", "html": "<p align=\"center\"><img src=\"/brand/png/anything-mark-512.png\" width=\"56\" alt=\"Anything\"></p>\n<h1>CLI-Anything</h1>\n<p><strong>app-harnesses</strong> · 3 tools (3 unique) · skill <code>cap-cli-anything</code></p>\n<p><strong>Trigger:</strong> \"cli anything\", \"install a cli harness\", \"blender cli\"</p>\n<p>Discover, inspect, or install a per-application CLI harness (Blender, Audacity, Calibre, ChromaDB, ...).</p>\n<blockquote><p>Not for: Driving the GUI itself (alterego), or generic coding.</p></blockquote>\n<h2>Start here</h2>\n<table><thead><tr><th>tool</th><th>what it does</th></tr></thead><tbody><tr><td><code>cli_hub_list</code></td><td>List installable CLIs in the CLI-Anything catalog.</td></tr><tr><td><code>cli_hub_info</code></td><td>Show catalog details for one CLI-Anything CLI.</td></tr><tr><td><code>cli_hub_install</code></td><td>Install a CLI-Anything harness by name.</td></tr></tbody></table>\n<h2>Rules</h2>\n<ul><li>Only the cli-hub catalogue is wired (3 wrappers); the ~69 harnesses themselves are not installed.</li><li>cli-hub resolves from the same stale scratch venv as mcp-anything.</li></ul>\n<h2>Gates</h2>\n<ul><li>Only the catalogue is wired; harnesses are not installed until you install them.</li></ul>\n<h2>Wiring</h2>\n<ul><li>server prefix: <code>CLI-Anything.</code></li><li>docs: <code>/home/celos/anything-suite/CLI-Anything/README.md</code></li><li>discover: <code>codemode.search(\"CLI-Anything\")</code> then <code>describe</code> then <code>execute</code></li></ul>\n<hr>\n<p><a href=\"https://github.com/deepseek-ai/deepseek-harness\"><img alt=\"\" src=\"https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white\"></a></p>"}, {"slug": "apps/alterego", "title": "alterego", "html": "<p align=\"center\"><img src=\"/brand/png/anything-mark-512.png\" width=\"56\" alt=\"Anything\"></p>\n<h1>alterego</h1>\n<p><strong>desktop-control</strong> · 109 tools (108 unique) · skill <code>cap-alterego</code></p>\n<p><strong>Trigger:</strong> \"alterego\", \"control my desktop\", \"click on screen\", \"what's on my screen\"</p>\n<p>See and act on the real desktop: screenshots, window list/control, clipboard, native UI, files, keyboard/mouse, audio, power.</p>\n<blockquote><p>Not for: Anything reachable with shell/file tools; UI Automation (uia_*) does not exist on Linux; web pages belong to the browser/CDP tools.</p></blockquote>\n<h2>Start here</h2>\n<table><thead><tr><th>tool</th><th>what it does</th></tr></thead><tbody><tr><td><code>desktop_state</code></td><td>One call: windows, focused window, its UI elements, screenshot.</td></tr><tr><td><code>screenshot</code></td><td>Capture the primary monitor as PNG (base64)</td></tr><tr><td><code>list_windows</code></td><td>List visible windows: handle, pid, title</td></tr><tr><td><code>read_file</code></td><td>Read a UTF-8 text file (<=1MB)</td></tr><tr><td><code>shell_exec</code></td><td>Run a command in cmd.exe</td></tr><tr><td><code>type_text</code></td><td>Type text into the focused window</td></tr></tbody></table>\n<h2>Recipes</h2>\n<h3>See and describe the screen</h3>\n<ol><li><code>desktop_state</code> — windows, focus and a screenshot in one call</li><li><code>screenshot</code> only when you need visual detail</li><li><code>list_windows</code> to get a handle for an action</li></ol>\n<h3>Act on a window</h3>\n<ol><li><code>list_windows</code> then <code>focus_window</code></li><li><code>type_text</code>, <code>hotkey</code> or <code>mouse_click</code></li><li><code>desktop_state</code> again to verify the action landed</li></ol>\n<h2>Rules</h2>\n<ul><li>109 tools. Window control is KWin-specific (KDE Wayland).</li><li>Keyboard/mouse injection needs the one-time input-group + ydotoold setup; without it type_text/hotkey/mouse raise that instruction.</li><li>web_search here duplicates webcrawl's; prefer webcrawl for research.</li><li>Hot reload is on by default (hot_reload status|trigger).</li></ul>\n<h2>Gates</h2>\n<ul><li>Keyboard/mouse needs the input-group + ydotoold setup; without it those tools raise the setup instruction.</li><li>uia_* is Windows-only and unsupported here.</li><li>Always verify after acting.</li></ul>\n<h2>Wiring</h2>\n<ul><li>server prefix: <code>alterego.</code></li><li>docs: <code>/home/celos/super-anything/repos/alterego/pc-agent/README.md</code></li><li>discover: <code>codemode.search(\"alterego\")</code> then <code>describe</code> then <code>execute</code></li><li>overlaps: <code>webcrawl-anything</code></li></ul>\n<hr>\n<p><a href=\"https://github.com/deepseek-ai/deepseek-harness\"><img alt=\"\" src=\"https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white\"></a></p>"}, {"slug": "apps/api-anything", "title": "api-anything", "html": "<p align=\"center\"><img src=\"/brand/png/anything-mark-512.png\" width=\"56\" alt=\"Anything\"></p>\n<h1>api-anything</h1>\n<p><strong>api-learning</strong> · 9 tools (9 unique) · skill <code>cap-api-anything</code></p>\n<p><strong>Trigger:</strong> \"api anything\", \"call this site's api\", \"learn this site's api\"</p>\n<p>Learn a website's read operations from captured browser traffic, then call them as typed operations.</p>\n<blockquote><p>Not for: A one-off page fetch (webcrawl), or an API whose schema you already have.</p></blockquote>\n<h2>Start here</h2>\n<table><thead><tr><th>tool</th><th>what it does</th></tr></thead><tbody><tr><td><code>list_sites</code></td><td>List the websites api-anything can call, with how many operations each has.</td></tr><tr><td><code>find_sites</code></td><td>Find websites someone already turned into operations: the shared registry and this machine's sites, best match first</td></tr><tr><td><code>list_operations</code></td><td>List a site's operations, each with a JSON Schema of its args (inputSchema), output cardinality and field type hints (unknown when not recorded), links to other</td></tr><tr><td><code>call_operation</code></td><td>Call a site's read operation</td></tr><tr><td><code>get_result</code></td><td>Read or reshape a kept extracted answer locally, without requesting the site</td></tr></tbody></table>\n<h2>Rules</h2>\n<ul><li>9 tools; site discovery and capture setup happen outside the MCP surface.</li><li>Long calls return a job: poll get_job / get_result.</li></ul>\n<h2>Gates</h2>\n<ul><li>Read operations only; no credential handling.</li><li>Long calls return a job - poll, do not retry blindly.</li></ul>\n<h2>Wiring</h2>\n<ul><li>server prefix: <code>api-anything.</code></li><li>docs: <code>/home/celos/anything-suite/api-anything/README.md</code></li><li>discover: <code>codemode.search(\"api-anything\")</code> then <code>describe</code> then <code>execute</code></li></ul>\n<hr>\n<p><a href=\"https://github.com/deepseek-ai/deepseek-harness\"><img alt=\"\" src=\"https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white\"></a></p>"}, {"slug": "apps/autonomy-anything", "title": "autonomy-anything", "html": "<p align=\"center\"><img src=\"/brand/png/anything-mark-512.png\" width=\"56\" alt=\"Anything\"></p>\n<h1>autonomy-anything</h1>\n<p><strong>autonomy-loop</strong> · 6 tools (6 unique) · skill <code>cap-autonomy-anything</code></p>\n<p><strong>Trigger:</strong> \"autonomy\", \"run the loop\", \"queue this and let it run\", \"work autonomously\"</p>\n<p>Queue goals and drive the superagent loop: stage work, arm submission deliberately, then tick or run the interval loop that turns goals into tickets.</p>\n<blockquote><p>Not for: Normal task work (just do it); when superagent is paused; or when the bridge has no POST /work route.</p></blockquote>\n<h2>Start here</h2>\n<table><thead><tr><th>tool</th><th>what it does</th></tr></thead><tbody><tr><td><code>autonomy_status</code></td><td>One call: mode (observe/armed), queue counts, loop state, and the connected superagent bridge (paused, eval mode, ticket count)</td></tr><tr><td><code>autonomy_config</code></td><td>Read or change the loop gate</td></tr><tr><td><code>autonomy_queue</code></td><td>Manage the goal queue: add a goal, list goals, or clear finished ones</td></tr><tr><td><code>autonomy_submit</code></td><td>Submit one goal immediately as a superagent ticket</td></tr><tr><td><code>autonomy_verify</code></td><td>Record a verification result for a goal</td></tr><tr><td><code>autonomy_loop</code></td><td>Drive the queue: start/stop the interval loop, read its state, or tick it once</td></tr></tbody></table>\n<h2>Recipes</h2>\n<h3>Run one goal through superagent</h3>\n<ol><li><code>autonomy_status</code> — bridge ok, paused, eval mode</li><li><code>autonomy_queue</code> action=add to stage the goal</li><li><code>autonomy_config</code> mode=armed only when you mean it</li><li><code>autonomy_loop</code> action=tick — the loop submits up to max_in_flight</li><li><code>autonomy_status</code> again; the ticket appears in superagent's panel</li></ol>\n<h2>Rules</h2>\n<ul><li>Observe by default. A direct submit needs mode=armed AND confirm=true; the loop only submits when armed.</li><li>Arming is logged to state/arm-log.jsonl with actor, source and timestamp; only autonomy_config can arm.</li><li>Hard caps: max_ticks (default 20) stops the loop; repeat_limit (default 5) halts on the same goal text repeating.</li><li>A goal with requires_verification stays flagged in queue.unverified until autonomy_verify records passed=true.</li><li>Each submitted goal becomes a superagent ticket whose worker runs danger-full-access as this user - arm deliberately.</li></ul>\n<h2>Gates</h2>\n<ul><li>Never arm without an explicit instruction from the person.</li><li>A patch goal is not done until autonomy_verify passed=true.</li><li>The loop halts at max_ticks or when one goal text repeats repeat_limit times.</li></ul>\n<h2>Wiring</h2>\n<ul><li>server prefix: <code>autonomy-anything.</code></li><li>docs: <code>/home/celos/super-anything/repos/autonomy-anything/README.md</code></li><li>discover: <code>codemode.search(\"autonomy-anything\")</code> then <code>describe</code> then <code>execute</code></li><li>overlaps: <code>superagent</code></li></ul>\n<hr>\n<p><a href=\"https://github.com/deepseek-ai/deepseek-harness\"><img alt=\"\" src=\"https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white\"></a></p>"}, {"slug": "apps/binary-anything", "title": "binary-anything", "html": "<p align=\"center\"><img src=\"/brand/png/anything-mark-512.png\" width=\"56\" alt=\"Anything\"></p>\n<h1>binary-anything</h1>\n<p><strong>binary-execution</strong> · 4 tools (3 unique) · skill <code>cap-binary-anything</code></p>\n<p><strong>Trigger:</strong> \"binary anything\", \"run this binary\", \"use the cli directly\", \"codemode binary\"</p>\n<p>Run any whitelisted executable or app CLI through one list/help/run surface, without attaching the app's MCP server.</p>\n<blockquote><p>Not for: When you need typed per-tool schemas, approvals and structured results (use the app's native upstream, e.g. rea.<em>, craft-anything.</em>); when a purpose-built wrapper already exists.</p></blockquote>\n<h2>Start here</h2>\n<table><thead><tr><th>tool</th><th>what it does</th></tr></thead><tbody><tr><td><code>binary_list</code></td><td>List every whitelisted binary: name, description, tags</td></tr><tr><td><code>binary_help</code></td><td>Run the binary's help argv and return its output (capped)</td></tr><tr><td><code>binary_run</code></td><td>Run a whitelisted binary with an argument array (no shell)</td></tr><tr><td><code>binary_info</code></td><td>Show one binary's manifest entry: command, description, tags, help argv.</td></tr></tbody></table>\n<h2>Rules</h2>\n<ul><li>22 entries: 17 system binaries plus 5 app CLIs (craft-anything, rust-anything, parse-anything, rea, rea-android).</li><li>Arguments are arrays, never shell strings; each stream is capped at 12k chars and every run is timeout-bounded.</li><li>This is the code-mode alternative to whole-app MCP servers: four tools instead of hundreds, and the binary's own --help is the documentation.</li><li>binbridge stays: it is the stable built-in over 17 binaries; binary-anything is the app-owned, extensible surface. Both remain.</li></ul>\n<h2>Gates</h2>\n<ul><li>Whitelist only - unknown names are refused with the known list.</li><li>No shell: pass an argument array, never a command string.</li><li>Verify the exit code before trusting stdout.</li></ul>\n<h2>Wiring</h2>\n<ul><li>server prefix: <code>binary-anything.</code></li><li>docs: <code>/home/celos/super-anything/repos/binary-anything/README.md</code></li><li>discover: <code>codemode.search(\"binary-anything\")</code> then <code>describe</code> then <code>execute</code></li><li>overlaps: <code>binbridge</code>, <code>rea</code>, <code>craft-anything</code>, <code>rust-anything</code>, <code>parse-anything</code></li></ul>\n<hr>\n<p><a href=\"https://github.com/deepseek-ai/deepseek-harness\"><img alt=\"\" src=\"https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white\"></a></p>"}, {"slug": "apps/binbridge", "title": "binbridge", "html": "<p align=\"center\"><img src=\"/brand/png/anything-mark-512.png\" width=\"56\" alt=\"Anything\"></p>\n<h1>binbridge</h1>\n<p><strong>binary-execution</strong> · 3 tools (2 unique) · skill <code>cap-binbridge</code></p>\n<p><strong>Trigger:</strong> \"binbridge\", \"run nmap\", \"run jadx\", \"run one of the whitelisted binaries\"</p>\n<p>Run one of the 17 whitelisted local binaries (nmap, nuclei, jadx, ffmpeg, sqlmap, ...) when no purpose-built wrapper exists.</p>\n<blockquote><p>Not for: A typed wrapper already exists (scan_*, jadx_decompile, media_probe, ...); prefer it.</p></blockquote>\n<h2>Start here</h2>\n<table><thead><tr><th>tool</th><th>what it does</th></tr></thead><tbody><tr><td><code>list_binaries</code></td><td>List the local executables available through this bridge, with a one-line purpose each.</td></tr><tr><td><code>binary_help</code></td><td>Run the binary's help argv and return its output (capped)</td></tr><tr><td><code>run_binary</code></td><td>Run a whitelisted local binary with an argument array (no shell)</td></tr></tbody></table>\n<h2>Rules</h2>\n<ul><li>No shell: argument arrays only, non-whitelisted binaries are refused.</li><li>Read a binary's help via binary_help before guessing flags.</li></ul>\n<h2>Gates</h2>\n<ul><li>No shell; argument arrays only.</li><li>Prefer a purpose-built wrapper if one exists.</li></ul>\n<h2>Wiring</h2>\n<ul><li>server prefix: <code>binbridge.</code></li><li>docs: <code>/home/celos/super-anything/.mcp-cli-bridge/codemode/binaries.json</code></li><li>discover: <code>codemode.search(\"binbridge\")</code> then <code>describe</code> then <code>execute</code></li></ul>\n<hr>\n<p><a href=\"https://github.com/deepseek-ai/deepseek-harness\"><img alt=\"\" src=\"https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white\"></a></p>"}, {"slug": "apps/craft-anything", "title": "craft-anything", "html": "<p align=\"center\"><img src=\"/brand/png/anything-mark-512.png\" width=\"56\" alt=\"Anything\"></p>\n<h1>craft-anything</h1>\n<p><strong>clean-room-rebuild</strong> · 30 tools (30 unique) · skill <code>cap-craft-anything</code></p>\n<p><strong>Trigger:</strong> \"craft anything\", \"rebuild this app\", \"clean-room this\", \"figure out how this works and rebuild it\"</p>\n<p>Study an app, game, file or device with real inspection tools, record evidence/unknowns/hypotheses, then plan and rebuild it.</p>\n<blockquote><p>Not for: You only need to read or convert a file (parse-anything), reverse-engineer for understanding rather than rebuild (rea), or port to Rust (rust-anything).</p></blockquote>\n<h2>Start here</h2>\n<table><thead><tr><th>tool</th><th>what it does</th></tr></thead><tbody><tr><td><code>core_targets_list</code></td><td>Every open target with its id, kind and sha256.</td></tr><tr><td><code>core_target_open</code></td><td>see tool description</td></tr><tr><td><code>list_toolsets</code></td><td>List the groups of tools (native code, Android, web, Electron, runtime…) with how many tools each has and whether it is enabled in this connection.</td></tr><tr><td><code>enable_toolset</code></td><td>Add a group of tools to this connection's tool list (the list then changes)</td></tr><tr><td><code>core_session_show</code></td><td>What's open, which target is active, Clean room or Deep mode, evidence and unknown counts, version.</td></tr></tbody></table>\n<h2>Recipes</h2>\n<h3>Triage an unknown file</h3>\n<ol><li><code>core_target_open</code> with the path</li><li><code>core_brief_write</code> — the question and what done means</li><li><code>core_plan_update</code> — numbered plan</li><li><code>list_toolsets</code> then <code>enable_toolset</code> for the domain you need</li><li><code>core_evidence_show</code> as you inspect; <code>core_unknown_add</code> for every gap</li><li><code>core_finding_record</code> once an answer has evidence</li></ol>\n<h2>Rules</h2>\n<ul><li>The MCP server exposes only Essentials + enabled toolsets (30 tools). The CLI lists 331; call list_toolsets then enable_toolset to unlock more.</li><li>Workflow is evidence -> unknowns -> hypotheses -> findings -> report; core_person_ask / core_action_approve post questions to the Craft app.</li><li>Five CLI wrappers (craft_*) duplicate part of the MCP surface; prefer the MCP tools.</li></ul>\n<h2>Gates</h2>\n<ul><li>A finding without an evidence id is rejected.</li><li>Verify unknowns before calling them resolved.</li><li>Write the handoff at the end of every turn.</li></ul>\n<h2>Wiring</h2>\n<ul><li>server prefix: <code>craft-anything.</code></li><li>docs: <code>/home/celos/anything-suite/craft-anything/README.md</code></li><li>discover: <code>codemode.search(\"craft-anything\")</code> then <code>describe</code> then <code>execute</code></li></ul>\n<hr>\n<p><a href=\"https://github.com/deepseek-ai/deepseek-harness\"><img alt=\"\" src=\"https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white\"></a></p>"}, {"slug": "apps/mcp-anything", "title": "mcp-anything", "html": "<p align=\"center\"><img src=\"/brand/png/anything-mark-512.png\" width=\"56\" alt=\"Anything\"></p>\n<h1>mcp-anything</h1>\n<p><strong>mcp-building</strong> · 5 tools (5 unique) · skill <code>cap-mcp-anything</code></p>\n<p><strong>Trigger:</strong> \"mcp anything\", \"generate an mcp server\", \"grade this mcp server\"</p>\n<p>Generate a new MCP server from a spec/codebase, analyse a codebase's tool surface, or grade a server's tool quality.</p>\n<blockquote><p>Not for: Using an existing MCP server; building a DSH plugin (use dsh-doc).</p></blockquote>\n<h2>Start here</h2>\n<table><thead><tr><th>tool</th><th>what it does</th></tr></thead><tbody><tr><td><code>mcp_analyze</code></td><td>Analyze a codebase or API spec for MCP tool surface (offline).</td></tr><tr><td><code>mcp_generate</code></td><td>Generate a new MCP server from a codebase or API spec (offline, no LLM).</td></tr><tr><td><code>mcp_validate</code></td><td>Validate a generated MCP server against its contract.</td></tr><tr><td><code>mcp_eval</code></td><td>Evaluate a running or on-disk MCP server's tool quality.</td></tr></tbody></table>\n<h2>Rules</h2>\n<ul><li>Five CLI wrappers pointed at a stale scratch venv (~/.deepai-code/.../.venv-tools) — confirm the binary exists before relying on it.</li><li>Generation is offline (--no-llm) in this install.</li></ul>\n<h2>Gates</h2>\n<ul><li>Offline only (--no-llm) in this install.</li><li>The CLI lives in a stale scratch venv - confirm it exists before relying on it.</li></ul>\n<h2>Wiring</h2>\n<ul><li>server prefix: <code>mcp-anything.</code></li><li>docs: <code>/home/celos/anything-suite/mcp-anything/README.md</code></li><li>discover: <code>codemode.search(\"mcp-anything\")</code> then <code>describe</code> then <code>execute</code></li><li>overlaps: <code>anythingmcp</code></li></ul>\n<hr>\n<p><a href=\"https://github.com/deepseek-ai/deepseek-harness\"><img alt=\"\" src=\"https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white\"></a></p>"}, {"slug": "apps/parse-anything", "title": "parse-anything", "html": "<p align=\"center\"><img src=\"/brand/png/anything-mark-512.png\" width=\"56\" alt=\"Anything\"></p>\n<h1>parse-anything</h1>\n<p><strong>documents</strong> · 1 tools (1 unique) · skill <code>cap-parse-anything</code></p>\n<p><strong>Trigger:</strong> \"parse anything\", \"extract text from this pdf\", \"read this document\"</p>\n<p>Extract text or JSON from PDF, DOCX, PPTX, XLSX, HTML, or images deterministically.</p>\n<blockquote><p>Not for: Web pages (webcrawl), code files (read_file), or scanned documents that need an OCR engine not installed.</p></blockquote>\n<h2>Start here</h2>\n<table><thead><tr><th>tool</th><th>what it does</th></tr></thead><tbody><tr><td><code>parse_document</code></td><td>Extract text or JSON from a document (pdf, docx, pptx, html, md, image).</td></tr></tbody></table>\n<h2>Rules</h2>\n<ul><li>One CLI wrapper. The venv is bounded to the lite engine; OCR backends are optional and may be absent.</li><li>Returns extracted content or full JSON depending on the format flag.</li></ul>\n<h2>Gates</h2>\n<ul><li>The venv is bounded to the lite engine; OCR backends may be absent.</li><li>For web pages use webcrawl, not this.</li></ul>\n<h2>Wiring</h2>\n<ul><li>server prefix: <code>parse-anything.</code></li><li>docs: <code>/home/celos/anything-suite/parse-anything/README.md</code></li><li>discover: <code>codemode.search(\"parse-anything\")</code> then <code>describe</code> then <code>execute</code></li></ul>\n<hr>\n<p><a href=\"https://github.com/deepseek-ai/deepseek-harness\"><img alt=\"\" src=\"https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white\"></a></p>"}, {"slug": "apps/rea-android", "title": "rea-android", "html": "<p align=\"center\"><img src=\"/brand/png/anything-mark-512.png\" width=\"56\" alt=\"Anything\"></p>\n<h1>rea-android</h1>\n<p><strong>android-reverse-engineering</strong> · 117 tools (0 unique) · skill <code>cap-rea-android</code></p>\n<p><strong>Trigger:</strong> \"rea android\", \"reverse this apk\", \"analyze this android app\"</p>\n<p>Android-only work: APK/DEX structure, ADB, Frida, JADX, native .so analysis.</p>\n<blockquote><p>Not for: Any non-Android target (use rea); the two catalogues are otherwise identical.</p></blockquote>\n<h2>Start here</h2>\n<table><thead><tr><th>tool</th><th>what it does</th></tr></thead><tbody><tr><td><code>inspect_android_package</code></td><td>Inspect APK package/SDK/permission declarations, decoded manifest, static components and class/resource counts without executing it or verifying signatures</td></tr><tr><td><code>inspect_apk_signature</code></td><td>Inspect declared APK v1/v2/v3/v3.1 signers, certificate fingerprints, digests, SDK ranges, rotation lineage and source stamp without executing Android code</td></tr><tr><td><code>decode_android_resources</code></td><td>Decode APK resources with apktool d --no-src: readable manifest, version/SDK facts, string resources/locales and decoded file count</td></tr><tr><td><code>list_adb_devices</code></td><td>List attached devices exactly as <code>adb devices -l</code> reports them: serial, state, transport, model metadata, and an inferred emulator/physical kind with its eviden</td></tr><tr><td><code>read_adb_logcat</code></td><td>Read a bounded dump of the device log (<code>logcat -d -t</code>) for one buffer, optionally restricted to a process id</td></tr><tr><td><code>start_frida_session</code></td><td>Attach Frida to one selected process or spawn one selected target</td></tr></tbody></table>\n<h2>Rules</h2>\n<ul><li>117 tools, all sharing names with rea; 43 are Android-scoped: android_* (package/class/method/JNI/resources), adb_* (devices/packages/logcat/screen/push/pull/settings), frida_* (devices/processes/session/script) and apk (signature, apktool client).</li><li>The names are shared but the engine is not: rea-android binds them to ADB/JADX/apktool/Frida and scopes the catalogue to Android, so call rea-android.<em> for Android targets even when the tool name exists under rea.</em>.</li><li>Packaging still carries rea's npm/MCP identity, so never infer the tool's capability from its name alone.</li><li>Use rea.* for non-Android binaries, firmware, desktop apps and the other 64 domains.</li></ul>\n<h2>Gates</h2>\n<ul><li>ADB and Frida steps need an attached device or emulator.</li><li>Signature inspection is not signature verification.</li><li>Use rea.* for non-Android targets.</li></ul>\n<h2>Wiring</h2>\n<ul><li>server prefix: <code>rea-android.</code></li><li>docs: <code>/home/celos/anything-suite/REA-ReverseEngineerAndroid/README.md</code></li><li>discover: <code>codemode.search(\"rea-android\")</code> then <code>describe</code> then <code>execute</code></li><li>overlaps: <code>rea</code></li></ul>\n<hr>\n<p><a href=\"https://github.com/deepseek-ai/deepseek-harness\"><img alt=\"\" src=\"https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white\"></a></p>"}, {"slug": "apps/rea", "title": "rea", "html": "<p align=\"center\"><img src=\"/brand/png/anything-mark-512.png\" width=\"56\" alt=\"Anything\"></p>\n<h1>rea</h1>\n<p><strong>reverse-engineering</strong> · 274 tools (157 unique) · skill <code>cap-rea</code></p>\n<p><strong>Trigger:</strong> \"rea\", \"reverse this binary\", \"reverse engineer this\", \"disassemble this\", \"understand this binary\"</p>\n<p>Understand how a binary, app, firmware image, or runtime behaviour works: disassembly, prototypes, call graphs, comparisons, tracing.</p>\n<blockquote><p>Not for: Android-only APK work (use rea-android), document extraction (parse-anything), porting code (rust-anything), rebuilding an app (craft-anything).</p></blockquote>\n<h2>Start here</h2>\n<table><thead><tr><th>tool</th><th>what it does</th></tr></thead><tbody><tr><td><code>binary_session</code></td><td>Inspect current target, provider capabilities, analysis and server identity without starting analysis</td></tr><tr><td><code>open_binary</code></td><td>Open a validated local artifact or analysis database and bind its analysis provider</td></tr><tr><td><code>binary_overview</code></td><td>Summarize the bound document, complete provider-inventory procedure/string row counts, and segments when supported</td></tr><tr><td><code>inspect_analysis_settings</code></td><td>Inspect REA's editable runtime admission sizes, deadlines and worker heaps, their bounds, launch values and application points</td></tr></tbody></table>\n<h2>Recipes</h2>\n<h3>Locate a function in a binary</h3>\n<ol><li><code>binary_session</code> to confirm the target and provider</li><li><code>open_binary</code> with the path</li><li><code>binary_overview</code> for counts, segments, entry points</li><li><code>inspect_analysis_settings</code> and raise the deadline for large binaries</li><li><code>search_*</code> / <code>list_*</code> to find the function, then <code>inspect_function</code>-family tools</li><li><code>annotate_native_function</code> once you understand it</li></ol>\n<h3>Compare two builds</h3>\n<ol><li>Bind each build with <code>open_binary</code> into its own session</li><li><code>binary_overview</code> on both to confirm the same layout</li><li><code>compare_*</code> tools to diff procedures and strings</li></ol>\n<h2>Rules</h2>\n<ul><li>274 tools, the largest surface; search by family: inspect_*, list_*, compare_*, trace_*.</li><li>Five submodules are uninitialised in the checkout, so the tools that need Ghidra/IDA/Frida may report their engine as unavailable.</li><li>Edits change analysis metadata, never executable bytes.</li></ul>\n<h2>Gates</h2>\n<ul><li>Check the provider is available; uninitialised submodules disable Ghidra/IDA tools.</li></ul>\n<h2>Wiring</h2>\n<ul><li>server prefix: <code>rea.</code></li><li>docs: <code>/home/celos/anything-suite/rea/README.md</code></li><li>discover: <code>codemode.search(\"rea\")</code> then <code>describe</code> then <code>execute</code></li><li>overlaps: <code>rea-android</code></li></ul>\n<hr>\n<p><a href=\"https://github.com/deepseek-ai/deepseek-harness\"><img alt=\"\" src=\"https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white\"></a></p>"}, {"slug": "apps/rust-anything", "title": "rust-anything", "html": "<p align=\"center\"><img src=\"/brand/png/anything-mark-512.png\" width=\"56\" alt=\"Anything\"></p>\n<h1>rust-anything</h1>\n<p><strong>rust-migration</strong> · 25 tools (25 unique) · skill <code>cap-rust-anything</code></p>\n<p><strong>Trigger:</strong> \"rust anything\", \"port this to rust\", \"migrate this to rust\", \"rust-ify\"</p>\n<p>Port a JavaScript/TypeScript codebase to Rust with replay-verified behaviour: analyse, bridge, record, build, diff, bench.</p>\n<blockquote><p>Not for: Greenfield Rust, or any task that is not a port; for reading Rust code use normal file tools.</p></blockquote>\n<h2>Start here</h2>\n<table><thead><tr><th>tool</th><th>what it does</th></tr></thead><tbody><tr><td><code>analyze</code></td><td>Map a repository (TypeScript/JavaScript, Python, C, Go, Ruby, Java, Kotlin, PHP, C#, PowerShell or Swift): units, port order (waves), risks with file:line, brid</td></tr><tr><td><code>bridge</code></td><td>Scaffold a Rust crate for one unit: napi-rs or wasm-bindgen bindings in src/lib.rs, stubs to port in src/port.rs, UTF-16 helpers when the unit uses string offse</td></tr><tr><td><code>diff</code></td><td>Replay cases.jsonl against the built Rust module and list mismatches</td></tr><tr><td><code>build</code></td><td>Build the crate: the napi-rs .node, wasm-bindgen output, Python extension or shared library</td></tr><tr><td><code>report</code></td><td>Write <code>&lt;crate&gt;/report/REPORT.md</code> and <code>card.svg</code> for a pull request or README: the unit, recorded cases matched (diff), speedup call included (bench), fallback r</td></tr></tbody></table>\n<h2>Recipes</h2>\n<h3>Port one unit end to end</h3>\n<ol><li><code>rules</code> — read the port rules first</li><li><code>analyze</code> the repo, pick a unit from the ranked plan</li><li><code>bridge</code> the unit to scaffold the crate and stubs</li><li>implement src/port.rs</li><li><code>record</code> edge cases, <code>build</code>, then <code>diff</code> until zero mismatches</li><li><code>bench</code> for speedup, <code>gate</code> for fmt/clippy/tests</li><li><code>enable</code> the unit, then <code>report</code></li></ol>\n<h2>Rules</h2>\n<ul><li>25 MCP tools plus 5 CLI wrappers over the same engine; the wrappers are redundant with the MCP tools.</li><li>dsh-rust-anything (22 tools) is a different, pinned packaging and is not installed.</li><li>Read the repository's port rules before writing any port.</li></ul>\n<h2>Gates</h2>\n<ul><li>Never enable a unit before diff reports zero mismatches.</li><li>gate must pass before enable.</li><li>Commit rust/audit.jsonl and RULES.md with the port.</li></ul>\n<h2>Wiring</h2>\n<ul><li>server prefix: <code>rust-anything.</code></li><li>docs: <code>/home/celos/anything-suite/rust-anything/README.md</code></li><li>discover: <code>codemode.search(\"rust-anything\")</code> then <code>describe</code> then <code>execute</code></li></ul>\n<hr>\n<p><a href=\"https://github.com/deepseek-ai/deepseek-harness\"><img alt=\"\" src=\"https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white\"></a></p>"}, {"slug": "apps/skarn", "title": "skarn", "html": "<p align=\"center\"><img src=\"/brand/png/anything-mark-512.png\" width=\"56\" alt=\"Anything\"></p>\n<h1>skarn</h1>\n<p><strong>tool-discovery</strong> · 3 tools (3 unique) · skill <code>cap-skarn</code></p>\n<p><strong>Trigger:</strong> \"skarn\", \"find a tool by name\", \"read tool schema\"</p>\n<p>Look up a namespaced tool by name and read its schema before writing an execute script.</p>\n<blockquote><p>Not for: Browsing all tools (codemode.search); running a tool (execute).</p></blockquote>\n<h2>Start here</h2>\n<table><thead><tr><th>tool</th><th>what it does</th></tr></thead><tbody><tr><td><code>search</code></td><td>Search the connected MCP servers for tools relevant to a task</td></tr><tr><td><code>read_tool_docs</code></td><td>Get the full JSON Schema and server for a namespaced tool (e.g</td></tr><tr><td><code>execute</code></td><td>Run a sandboxed JavaScript/TypeScript orchestration script</td></tr></tbody></table>\n<h2>Rules</h2>\n<ul><li>3 tools; complements codemode search/describe rather than replacing them.</li></ul>\n<h2>Gates</h2>\n<ul><li>Names are namespaced; do not guess them.</li></ul>\n<h2>Wiring</h2>\n<ul><li>server prefix: <code>skarn.</code></li><li>docs: <code>/home/celos/super-anything/.dsh-standalone/home/capabilities/skarn/README.md</code></li><li>discover: <code>codemode.search(\"skarn\")</code> then <code>describe</code> then <code>execute</code></li></ul>\n<hr>\n<p><a href=\"https://github.com/deepseek-ai/deepseek-harness\"><img alt=\"\" src=\"https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white\"></a></p>"}, {"slug": "apps/superagent", "title": "superagent", "html": "<p align=\"center\"><img src=\"/brand/png/anything-mark-512.png\" width=\"56\" alt=\"Anything\"></p>\n<h1>superagent</h1>\n<p><strong>agent-orchestration</strong> · 14 tools (14 unique) · skill <code>cap-superagent</code></p>\n<p><strong>Trigger:</strong> \"superagent\", \"orchestrator status\", \"steer the loop\"</p>\n<p>Inspect or steer the dsh-superagent loop: settings, tickets, evals, pause/requeue.</p>\n<blockquote><p>Not for: Ordinary task tool calls; it is the orchestrator, not a toolbox.</p></blockquote>\n<h2>Start here</h2>\n<table><thead><tr><th>tool</th><th>what it does</th></tr></thead><tbody><tr><td><code>orchestrator_read</code></td><td>Read one page of a resource the resource parameter lists, such as the ticket list or a ticket</td></tr><tr><td><code>orchestrator_route</code></td><td>Route candidates, one item each by the card's trigger_id, in one call: accept an explicit request as a new ticket, attach a trigger to an existing ticket, stop</td></tr></tbody></table>\n<h2>Rules</h2>\n<ul><li>14 tools over a loopback bridge (127.0.0.1:9401); the bearer token lives in the manifest.</li><li>This is the dsh-superagent-prototype repo's loop, not an upstream third-party app.</li></ul>\n<h2>Gates</h2>\n<ul><li>Read before steering; the loop owns its state.</li></ul>\n<h2>Wiring</h2>\n<ul><li>server prefix: <code>superagent.</code></li><li>docs: <code>/home/celos/anything-suite/dsh-superagent-prototype/README.md</code></li><li>discover: <code>codemode.search(\"superagent\")</code> then <code>describe</code> then <code>execute</code></li></ul>\n<hr>\n<p><a href=\"https://github.com/deepseek-ai/deepseek-harness\"><img alt=\"\" src=\"https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white\"></a></p>"}, {"slug": "apps/webcrawl-anything", "title": "webcrawl-anything", "html": "<p align=\"center\"><img src=\"/brand/png/anything-mark-512.png\" width=\"56\" alt=\"Anything\"></p>\n<h1>webcrawl-anything</h1>\n<p><strong>web-research</strong> · 10 tools (9 unique) · skill <code>cap-webcrawl-anything</code></p>\n<p><strong>Trigger:</strong> \"webcrawl\", \"search the web\", \"read this page\", \"crawl this site\"</p>\n<p>Search the web, read pages, map a site, crawl, extract and rerank results for an agent.</p>\n<blockquote><p>Not for: A site already exposes a known API (api-anything), or the input is a local document (parse-anything).</p></blockquote>\n<h2>Start here</h2>\n<table><thead><tr><th>tool</th><th>what it does</th></tr></thead><tbody><tr><td><code>web_search</code></td><td>Search the web without an API key (DuckDuckGo/Bing scraping,</td></tr></tbody></table>\n<p>optional self-hosted SearXNG) | | <code>web_read</code> | Fetch one URL and return the full page as markdown by default | | <code>web_map</code> | List the URLs on a website (sitemap, robots and links) | | <code>web_crawl</code> | Read several pages starting from a URL and return each as markdown | | <code>web_extract</code> | Pull structured JSON from one URL |</p>\n<h2>Recipes</h2>\n<h3>Answer a research question</h3>\n<ol><li><code>web_search</code> for candidates</li><li><code>web_read</code> the best three</li><li><code>web_map</code> if you need site structure</li><li><code>web_extract</code> for structured fields, <code>web_rerank</code> against the question</li><li><code>web_crawl</code> only when read+map are not enough</li></ol>\n<h2>Rules</h2>\n<ul><li>10 tools; searx_search in cli-bridge is a local fallback when the upstream search key is absent.</li><li>web_parse is async: poll web_parse_status.</li></ul>\n<h2>Gates</h2>\n<ul><li>Prefer web_read over web_crawl.</li><li>Keep crawls inside the requested scope.</li></ul>\n<h2>Wiring</h2>\n<ul><li>server prefix: <code>webcrawl-anything.</code></li><li>docs: <code>/home/celos/anything-suite/webcrawl-anything/README.md</code></li><li>discover: <code>codemode.search(\"webcrawl-anything\")</code> then <code>describe</code> then <code>execute</code></li></ul>\n<hr>\n<p><a href=\"https://github.com/deepseek-ai/deepseek-harness\"><img alt=\"\" src=\"https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white\"></a></p>"}];

    const DOCS_CSS = `
.anything-docs{position:fixed;inset:0;z-index:2147483006;display:grid;grid-template-columns:286px 1fr;grid-template-rows:64px 1fr;background:#0B0F14;color:#E8EEF4;font:15px/1.7 "Inter","Segoe UI",system-ui,sans-serif}
.anything-docs header{grid-column:1/-1;display:flex;align-items:center;gap:14px;padding:0 22px;border-bottom:1px solid rgba(255,255,255,.08)}
.anything-docs header button{background:transparent;border:1px solid rgba(255,255,255,.14);color:#E8EEF4;border-radius:8px;padding:7px 12px;font-size:13px;cursor:pointer}
.anything-docs header button:hover{border-color:rgba(61,245,163,.5);color:#3DF5A3}
.anything-docs .crumb{font-size:13.5px;color:#8A9AA8}
.anything-docs .crumb b{color:#3DF5A3;font-weight:600}
.anything-docs .close{margin-left:auto}
.anything-docs aside{overflow:auto;padding:16px 12px;border-right:1px solid rgba(255,255,255,.08);background:#0D1319}
.anything-docs .side-title{font:600 10.5px/1 "JetBrains Mono",monospace;letter-spacing:.16em;text-transform:uppercase;color:#61707E;padding:6px 10px 12px}
.anything-docs aside a{display:block;padding:7px 11px;border-radius:8px;color:#8A9AA8;text-decoration:none;font-size:13.5px;transition:color .15s,background .15s}
.anything-docs aside a:hover{color:#E8EEF4;background:rgba(255,255,255,.04)}
.anything-docs aside a.active{color:#3DF5A3;background:rgba(61,245,163,.1)}
.anything-docs main{overflow:auto;padding:38px 52px 90px}
.anything-docs article{max-width:840px}
.anything-docs article h1{font-size:38px;letter-spacing:-.035em;line-height:1.1;margin:0 0 18px}
.anything-docs article h2{font-size:25px;letter-spacing:-.02em;margin:2em 0 .5em}
.anything-docs article h3{font-size:18px;margin:1.6em 0 .4em}
.anything-docs article p,.anything-docs article li{color:#B9C7D4}
.anything-docs article a{color:#3DF5A3}
.anything-docs article code{background:#161E27;padding:.12em .35em;border-radius:4px;font:13px "JetBrains Mono",monospace}
.anything-docs article pre{background:#10161D;border:1px solid rgba(255,255,255,.08);border-radius:10px;padding:16px;overflow:auto}
.anything-docs article pre code{background:none;padding:0;font-size:12.5px;line-height:1.7}
.anything-docs article table{border-collapse:collapse;width:100%;margin:1.2em 0;font-size:13.5px}
.anything-docs article th,.anything-docs article td{border:1px solid rgba(255,255,255,.09);padding:8px 10px;text-align:left}
.anything-docs article th{background:#131B24;color:#E8EEF4}
.anything-docs article blockquote{margin:1em 0;padding:.3em 1em;border-left:3px solid #3DF5A3;color:#8A9AA8}
.anything-docs article img{max-width:100%}
@media (max-width:900px){.anything-docs{grid-template-columns:1fr}.anything-docs aside{display:none}}
`;

    const CODE_LINES = [
      [["// search by intent, not by tool name", "c"]],
      [["const", "k"], [" hits = ", "n"], ["await", "k"], [" codemode.", "n"], ["search", "n"], ["(\"reverse this apk\");", "s"]],
      [],
      [["// one schema, read on demand", "c"]],
      [["await", "k"], [" codemode.", "n"], ["describe", "n"], ["(", "n"], ["\"rea-android.inspect_android_package\"", "s"], [");", "n"]],
      [],
      [["// one call, routed to the app", "c"]],
      [["const", "k"], [" pkg = ", "n"], ["await", "k"], [" codemode.", "n"], ["call", "n"], ["(", "n"]],
      [["  \"rea-android.inspect_android_package\",", "s"]],
      [["  { path: \"./app.apk\" }", "n"], [");", "n"]],
    ];

    function startStream(host, isStopped) {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      host.innerHTML = '';
      let line = 0, seg = 0, ch = 0, span = null, lineEl = null;
      const caret = document.createElement('span');
      caret.className = 'caret';
      const renderAll = () => {
        CODE_LINES.forEach((segs) => {
          const row = document.createElement('div');
          row.className = 'code-line';
          segs.forEach((s) => { const el = document.createElement('span'); el.className = s[1]; el.textContent = s[0]; row.appendChild(el); });
          host.appendChild(row);
        });
      };
      if (reduce) { renderAll(); return () => {}; }
      const step = () => {
        if (isStopped()) return;
        if (line >= CODE_LINES.length) {
          host.appendChild(caret);
          setTimeout(() => {
            if (isStopped()) return;
            host.innerHTML = ''; line = 0; seg = 0; ch = 0; span = null; lineEl = null;
            setTimeout(step, 500);
          }, 3800);
          return;
        }
        const segs = CODE_LINES[line];
        if (!segs.length || seg >= segs.length) {
          if (lineEl) lineEl.classList.remove('active');
          line += 1; seg = 0; ch = 0; span = null; lineEl = null;
          setTimeout(step, 110);
          return;
        }
        if (!lineEl) { lineEl = document.createElement('div'); lineEl.className = 'code-line active'; host.appendChild(lineEl); }
        const s = segs[seg];
        if (!span) { span = document.createElement('span'); span.className = s[1]; lineEl.appendChild(span); }
        if (ch < s[0].length) {
          span.textContent += s[0][ch];
          ch += 1;
          caret.remove();
          lineEl.appendChild(caret);
          setTimeout(step, 14 + Math.random() * 22);
        } else {
          seg += 1; ch = 0; span = null;
          setTimeout(step, 10);
        }
      };
      step();
      return () => { host.innerHTML = ''; };
    }

    function DocsPanel({ slug, onSelect, onBack, onClose }) {
      const doc = DOCS.find((entry) => entry.slug === slug) || DOCS[0];
      const onClick = (event) => {
        const anchor = event.target && event.target.closest ? event.target.closest('a') : null;
        if (!anchor) return;
        const target = anchor.getAttribute('data-doc');
        const href = anchor.getAttribute('href') || '';
        if (target) { event.preventDefault(); onSelect(target); return; }
        if (href.startsWith('http')) { event.preventDefault(); window.open(href, '_blank', 'noopener'); }
      };
      return h('div', { className: 'anything-docs', onClick },
        h('style', null, DOCS_CSS),
        h('header', null,
          h('button', { onClick: onBack }, '← Landing'),
          h('div', { className: 'crumb' }, h('b', null, 'Docs'), ' / ', doc.title),
          h('button', { className: 'close', onClick: onClose }, 'Close ×')),
        h('aside', null,
          h('div', { className: 'side-title' }, 'Documentation'),
          DOCS.map((entry) => h('a', {
            key: entry.slug, href: '#', className: entry.slug === slug ? 'active' : '',
            onClick: (event) => { event.preventDefault(); onSelect(entry.slug); },
          }, entry.title))),
        h('main', null, h('article', { dangerouslySetInnerHTML: { __html: doc.html } })));
    }

    function Welcome() {
      const [open, setOpen] = React.useState(true);
      const [doc, setDoc] = React.useState(null);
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
        const host = hostRef.current;
        const root = host.attachShadow({ mode: 'open' });
        root.innerHTML = '<style>:host{font:16px/1.65 "Inter","Segoe UI",system-ui,sans-serif;color:#E8EEF4;background:#0B0F14}</style>'
          + '<style>' + LANDING_CSS + '</style>' + LANDING_HTML;
        let stopped = false;
        const isStopped = () => stopped;
        const code = root.querySelector('#code-stream');
        const stopStream = code ? startStream(code, isStopped) : () => {};
        const landing = root.querySelector('.landing');
        const onMove = (event) => {
          if (!landing || stopped) return;
          const rect = landing.getBoundingClientRect();
          landing.style.setProperty('--mx', ((event.clientX - rect.left) / rect.width - .5).toFixed(3));
          landing.style.setProperty('--my', ((event.clientY - rect.top) / rect.height - .5).toFixed(3));
        };
        const onClick = (event) => {
          const anchor = event.target && event.target.closest ? event.target.closest('a') : null;
          if (!anchor) return;
          const target = anchor.getAttribute('data-doc');
          const href = anchor.getAttribute('href') || '';
          if (target) { event.preventDefault(); setDoc(target); return; }
          if (anchor.hasAttribute('data-enter')) { event.preventDefault(); close(); return; }
          if (href.startsWith('http')) { event.preventDefault(); window.open(href, '_blank', 'noopener'); }
        };
        root.addEventListener('pointermove', onMove);
        root.addEventListener('click', onClick);
        return () => {
          stopped = true;
          stopStream();
          root.removeEventListener('pointermove', onMove);
          root.removeEventListener('click', onClick);
        };
      }, [open]);
      if (!open) return null;
      return h(React.Fragment, null,
        h('div', { style: { position: 'fixed', inset: 0, zIndex: 2147483000, overflow: 'auto', background: '#0B0F14' } },
          h('div', { ref: hostRef }),
          h('button', { onClick: close, style: { position: 'fixed', right: 20, bottom: 20, zIndex: 2147483001, background: '#3DF5A3', color: '#07120C', border: 'none', borderRadius: 10, padding: '10px 16px', fontWeight: 600, fontSize: 14, cursor: 'pointer' } }, 'Start →')),
        doc ? h(DocsPanel, { slug: doc, onSelect: setDoc, onBack: () => setDoc(null), onClose: close }) : null);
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

        // Single slots take no id, and the shipped brand plugin already fills
        // sidebar.brand.mark/name at priority 0. The slots service renders the
        // LOWEST priority for a single slot, so registering at -1 shadows the
        // official DeepSeek mark instead of colliding with it.
        const put = (slot, Component) => {
          try {
            ctx.slots.inject(slot, () => ctx.slots.register({ name: slot, priority: -1 }, Component));
          } catch (error) {
            console.warn('[anything-theme] ' + slot + ' registration failed', error);
          }
        };
        put('sidebar.brand.mark', () => h(Mark, { size: 26 }));
        put('sidebar.brand.name', Name);
        put('conversation.hero.brand.mark', () => h(Mark, { size: 44 }));

        // The shipped home frame draws the DeepSeek whale. Shadow its entry by
        // id at a lower priority and render nothing, so the whale layer is
        // dormant wherever the themed hero is not covering it.
        try {
          ctx.slots.inject('conversation.hero.frame', () => ctx.slots.register(
            { name: 'conversation.hero.frame', id: 'pixel-whale', priority: -1 },
            () => null,
          ));
        } catch (error) {
          console.warn('[anything-theme] whale shadow not registered', error);
        }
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

        // Document title: the served shell says "DeepSeek Harness" in its
        // static <title>. Rewrite any DeepSeek/DSH/harness title to the brand
        // and keep watching, but leave a real session title untouched.
        ctx.effect(() => {
          const BRAND_TITLE = 'anything';
          const HOST_TITLE = /deepseek|\bdsh\b|harness/i;
          const apply = () => {
            if (HOST_TITLE.test(document.title)) document.title = BRAND_TITLE;
          };
          apply();
          const titleEl = document.querySelector('title');
          const observer = titleEl ? new MutationObserver(apply) : null;
          if (observer) observer.observe(titleEl, { childList: true, characterData: true, subtree: true });
          const timer = window.setInterval(apply, 1000);
          return () => {
            if (observer) observer.disconnect();
            window.clearInterval(timer);
          };
        }, 'anything-theme: document title');

        // Favicon: the wildcard, inline so it needs no asset route. The served
        // head already ships two DeepSeek icon links, so rewrite those in place
        // instead of only appending a third.
        ctx.effect(() => {
          const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="112" fill="' + INK + '"/><g stroke="' + SIGNAL + '" stroke-width="44" stroke-linecap="round"><line x1="256" y1="256" x2="256" y2="106"/><line x1="256" y1="256" x2="386" y2="181"/><line x1="256" y1="256" x2="386" y2="331"/><line x1="256" y1="256" x2="256" y2="406"/><line x1="256" y1="256" x2="126" y2="331"/><line x1="256" y1="256" x2="126" y2="181"/></g><circle cx="256" cy="256" r="34" fill="' + INK + '"/><circle cx="256" cy="256" r="12" fill="' + SIGNAL + '"/></svg>';
          const href = 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
          const icons = Array.from(document.querySelectorAll('link[rel~="icon"]'));
          const saved = icons.map((el) => ({
            el,
            href: el.getAttribute('href'),
            media: el.getAttribute('media'),
            type: el.getAttribute('type'),
          }));
          let appended = null;
          if (icons.length > 0) {
            for (const el of icons) {
              el.setAttribute('rel', 'icon');
              el.removeAttribute('media');
              el.setAttribute('type', 'image/svg+xml');
              el.setAttribute('href', href);
            }
          } else {
            appended = document.createElement('link');
            appended.rel = 'icon';
            appended.type = 'image/svg+xml';
            appended.href = href;
            document.head.appendChild(appended);
          }
          return () => {
            if (appended) appended.remove();
            for (const entry of saved) {
              if (entry.href === null) entry.el.removeAttribute('href');
              else entry.el.setAttribute('href', entry.href);
              if (entry.media === null) entry.el.removeAttribute('media');
              else entry.el.setAttribute('media', entry.media);
              if (entry.type === null) entry.el.removeAttribute('type');
              else entry.el.setAttribute('type', entry.type);
            }
          };
        }, 'anything-theme: favicon');
      },
    };
  },
});
