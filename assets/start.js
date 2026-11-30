/* Runs before the page appears. The intro plays once per tab and is skipped for
   direct section links, reduced motion, or when the background is paused. */
(() => {
  const root = document.documentElement;
  root.classList.add('js');
  let skip = matchMedia('(prefers-reduced-motion: reduce)').matches || location.hash.length > 1;
  try {
    if (localStorage.getItem('motion') === 'off' || sessionStorage.getItem('intro') === 'seen') skip = true;
    sessionStorage.setItem('intro', 'seen');
  } catch (error) { /* storage is blocked */ }
  if (skip) root.classList.add('skip-intro');
  // Show the page even if another script doesn't load.
  setTimeout(() => {
    if (document.body.classList.contains('ready')) return;
    root.classList.add('skip-intro');
    root.classList.remove('js');
  }, 7000);
})();
