/* liquid-glass-fx.js —— v3：页眉收起/上滑出现 + 指针高光（无其它副作用） */
(function () {
  var header = document.querySelector('.site-header');
  if (header) {
    var last = window.scrollY || 0;
    var hidden = false;
    function setHidden(v) {
      if (v === hidden) return;
      hidden = v;
      header.classList.toggle('is-hidden', v);
    }
    window.addEventListener('scroll', function () {
      var y = window.scrollY || 0;
      if (y <= 8) setHidden(false);
      else if (y - last > 6) setHidden(true);
      else if (last - y > 6) setHidden(false);
      last = y;
    }, { passive: true });
  }

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;
  [].forEach.call(document.querySelectorAll('.nav, .sp, .panel, .card'), function (el) {
    if (el.querySelector(':scope > .lg-glow')) return;
    var glow = document.createElement('span');
    glow.className = 'lg-glow';
    glow.setAttribute('aria-hidden', 'true');
    var rr = '';
    try { rr = getComputedStyle(el).borderRadius } catch (e) { }
    if (rr && rr !== '0px') glow.style.setProperty('--lg-r', rr);
    el.appendChild(glow);
    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect();
      el.style.setProperty('--lg-mx', (e.clientX - r.left).toFixed(1) + 'px');
      el.style.setProperty('--lg-my', (e.clientY - r.top).toFixed(1) + 'px');
    });
  });
})();