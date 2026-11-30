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
.anything-hero .mark { width:96px; height:96px; animation: anything-spin 16s linear infinite; }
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
      if (hero !== true) return h(React.Fragment, null, children);
      const copy = () => {
        const done = () => { setCopied(true); setTimeout(() => setCopied(false), 2000); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(PROMPT).then(done, done);
        else done();
      };
      return h(React.Fragment, null,
        h('style', null, HERO_CSS),
        h('div', { className: 'anything-hero' },
          h('div', { className: 'mark-wrap' }, h(Mark, { size: 96, className: 'mark' })),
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

    function Hero({ hero, children }) {
      const { useState } = React;
      const [copied, setCopied] = useState(false);
      if (hero !== true) return h(React.Fragment, null, children);
      const copy = () => {
        const done = () => { setCopied(true); setTimeout(() => setCopied(false), 2000); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(PROMPT).then(done, done);
        else done();
      };
      return h(React.Fragment, null,
        h('style', null, HERO_CSS),
        h('div', { className: 'anything-hero' },
          h(Mark, { size: 64, className: 'mark' }),
          h('h2', null, 'One call. Every capability.'),
          h('p', null, 'Anything gives your agent 642 tools across 15 apps — and a superagent that takes a goal, opens a ticket and runs it.'),
          h('div', { className: 'cta' },
            h('button', { className: 'btn primary', onClick: copy }, copied ? 'Copied ✓' : 'Try superagent →'),
            h('a', { className: 'btn ghost', href: 'http://127.0.0.1:8788/site/docs/autonomy.html', target: '_blank', rel: 'noreferrer' }, 'How autonomy works')),
          h('div', { className: 'hint' }, 'the button copies a ready prompt — paste it in the composer below')
        ),
        children);
    }

    return {
      inject: ['theme', 'slots'],
      apply(ctx) {
        ctx.effect(() => ctx.theme.overrideTokens('anything', TOKENS), 'anything-theme: tokens');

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
