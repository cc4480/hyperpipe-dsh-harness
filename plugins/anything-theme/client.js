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
    <div class="navlinks"><a href="#apps">Apps</a><a href="#how">How it works</a><a href="https://127.0.0.1:8788/site/docs/index.html">Docs</a><a href="https://github.com/cc4480/super-anything">GitHub</a></div>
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
    <div class="ctas"><a class="btn primary" href="#" data-enter>Start building →</a><a class="btn ghost" href="https://127.0.0.1:8788/site/docs/index.html">Read the docs</a></div>
  </div></div>

  <div class="wrap"><footer><span>Anything · the capability layer for agents</span><span class="badge">powered by <b>dsh</b></span></footer></div>
</div>`;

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

    function Welcome() {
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
          const href = anchor.getAttribute('href') || '';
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
