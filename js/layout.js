// Loads shared header and footer from includes/ so one edit updates every page.
(function () {
  function basePrefix() {
    const path = location.pathname;
    const parts = path.split('/').filter(Boolean);
    if (parts.length && parts[parts.length - 1].indexOf('.') !== -1) parts.pop();
    return parts.length ? '../'.repeat(parts.length) : '';
  }

  function setActive(root) {
    const path = location.pathname;
    const file = path.split('/').pop() || 'index.html';
    const map = {
      'index.html': 'home',
      '': 'home',
      'destinations.html': 'destinations',
      'packages.html': 'packages',
      'travel-guides.html': 'guides',
      'plan-your-trip.html': 'plan',
      'about.html': 'about',
      'contact.html': 'contact'
    };
    let key = map[file];
    if (!key) {
      if (/best-time|tour-plan|tour-cost|trip-cost/.test(file)) key = 'guides';
      else if (/n-\d|classic|escape|honeymoon|divine|adventure|relaxed|highlights|explorer|scenic|offbeat|grand|circuit|waterfalls/.test(file)) key = 'packages';
      else key = 'destinations';
    }
    root.querySelectorAll('[data-nav]').forEach((a) => {
      a.classList.toggle('active', a.getAttribute('data-nav') === key);
    });
  }

  const base = basePrefix();
  const headerEl = document.getElementById('site-header');
  const footerEl = document.getElementById('site-footer');
  if (!headerEl || !footerEl) return;

  Promise.all([
    fetch(base + 'includes/header.html').then((r) => r.text()),
    fetch(base + 'includes/footer.html').then((r) => r.text())
  ]).then(([header, footer]) => {
    headerEl.innerHTML = header.replaceAll('{{base}}', base);
    footerEl.innerHTML = footer.replaceAll('{{base}}', base);
    setActive(headerEl);
    document.dispatchEvent(new Event('layout:ready'));
  }).catch(() => {
    // Keep the baked-in header/footer if the include files are not reachable.
  });
})();
