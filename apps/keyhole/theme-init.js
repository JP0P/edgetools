// Apply the saved theme before first paint (see src/state/theme.ts).
// External file so the page works under a CSP without 'unsafe-inline' scripts.
try {
  var t = localStorage.getItem('keyhole.theme');
  document.documentElement.dataset.theme =
    t === 'light' || t === 'dark' ? t : matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
} catch (e) {}
