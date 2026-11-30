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

    function Mark({ size = 26 }) {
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
        style: { display: 'block', flex: 'none' },
      }, spokes, h('circle', { cx: 256, cy: 256, r: 34, fill: INK }),
         h('circle', { cx: 256, cy: 256, r: 12, fill: SIGNAL }));
    }

    function Name() {
      return h('span', {
        style: { fontWeight: 600, letterSpacing: '-0.01em', lineHeight: 1 },
      }, 'anything');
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
