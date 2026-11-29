/* Anonymous visit counts, through GoatCounter (goatcounter.com).

   What it sends is the page that was opened, and for an exam, which exam:
   "/index", "/walkthrough", "/exam/neurology-form9". Never an answer, a score,
   or anything saved in this browser. GoatCounter sets no cookie and stores
   nothing on the device; it tells one visitor from another for eight hours by
   a hash it keeps in memory and then forgets, so its "visitors" are close to
   unique visitors a day and cannot follow anyone across days.

   CODE is the site's GoatCounter code, the "shelfpractice" in
   shelfpractice.goatcounter.com. Empty, nothing loads and nothing is sent.
   Nothing is counted from a file opened on disk or from localhost either, so
   working on the site does not inflate the numbers. */
(() => {
  const CODE = '';
  if(!CODE) return;
  if(location.protocol === 'file:' || /^(localhost|127\.|\[::1\])/.test(location.hostname)) return;

  const page = location.pathname.split('/').pop().replace(/\.html$/, '') || 'index';
  const slug = page === 'exam' && new URLSearchParams(location.search).get('exam');
  // Only a slug shaped like one goes in, so a mistyped link cannot write
  // whatever it carries into the counts.
  const exam = slug && /^[a-z0-9-]{1,64}$/.test(slug) ? slug : '';
  window.goatcounter = {path: exam ? '/exam/' + exam : '/' + page};

  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://gc.zgo.at/count.js';
  s.dataset.goatcounter = 'https://' + CODE + '.goatcounter.com/count';
  document.head.appendChild(s);
})();
