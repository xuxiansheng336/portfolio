/* home-pill.js —— 首页导航药丸的滑动与拖动伸展（仅 index.html 引入）
   对应参考页 essentials：0 1 Pressure（按下时材质在指针周围张开）、
   0 2 Movement（轮廓沿移动方向拉长）、0 3 Release（阻尼弹回最近选项）。
   只改 transform 与 width（合成层属性），不给 backdrop-filter 做动画；
   拖动不阻止纵向滚动（touch-action: pan-y），不改导航链接原有白底与高光。 */
(function () {
  if (!document.body || document.body.className.indexOf('page-home') === -1) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;

  var nav = document.querySelector('.site-header .nav');
  if (!nav) return;
  var list = nav.querySelector('.nav-links');
  if (!list) return;
  var links = Array.prototype.slice.call(list.querySelectorAll('a'));
  links.forEach(function (a) { a.setAttribute('draggable', 'false'); });
  if (links.length < 2) return;

  var FOLLOW = 0.85;       // 跟随阻尼：药丸位移 = 指针位移 x 0.85
  var MAX_STRETCH = 0.26;  // 最大拉伸 26%（scaleX 上限 1.26）
  var DRAG_MIN = 6;        // 超过 6px 且横向为主才算拖动

  /* 2026-12-14 移植轮：滑块药丸改用 glassy-liquid 组件（D 顶光强高光）；
     库未就绪时它只是个未知元素，手写玻璃底照旧生效（见 home-glass.css 第 8 节） */
  var pill = document.createElement('glass-surface');
  pill.className = 'nav-pill';
  pill.setAttribute('radius', '999');
  pill.setAttribute('refraction', '0.5'); pill.setAttribute('bezel', '24');
  pill.setAttribute('specular', '2'); pill.setAttribute('light-angle', '-90');
  pill.setAttribute('profile', 'lip');
  pill.setAttribute('aria-hidden', 'true');
  pill.setAttribute('draggable', 'false');
  nav.insertBefore(pill, list);

  var navRect = null, start = null, activeEl = null;
  var startX = 0, startY = 0, dragging = false, axisLocked = false;

  function measure() {
    navRect = nav.getBoundingClientRect();
    navRect.left += nav.clientLeft;   // 绝对定位的 left:0 从 padding box 起算
    navRect.width = nav.clientWidth;
  }
  function rectOf(el) {
    var r = el.getBoundingClientRect();
    return { x: r.left - navRect.left, w: r.width, cx: r.left - navRect.left + r.width / 2 };
  }
  function currentLink() { return nav.querySelector('.nav-links a[aria-current="page"]') || links[0]; }

  function settle(el, animate) {
    measure();
    var r = rectOf(el);
    pill.style.transition = animate ? '' : 'none';   // 回弹时必须把 inline 的 none 清掉，否则不会走 420ms 过渡
    pill.style.width = r.w + 'px';
    pill.style.transformOrigin = 'center center';
    pill.style.transform = 'translate3d(' + r.x + 'px,0,0)';
    pill.classList.remove('is-drag');
    pill.classList.add('is-ready');
    if (!animate) { void pill.offsetWidth; pill.style.transition = ''; }
  }

  function reset() {
    dragging = false;
    axisLocked = false;
    start = null;
    pill.classList.remove('is-drag');
    settle(currentLink(), true);
  }

  function onPointerMove(e) {
    if (!start || start.abandoned) return;
    var dx = e.clientX - startX;
    var dy = e.clientY - startY;

    // 纵向为主且已超过 8px：当作滑页面，放弃这次拖动并归位
    if (!axisLocked && Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx)) {
      start.abandoned = true;
      dragging = false;
      pill.classList.remove('is-drag');
      pill.style.transition = '';
      settle(activeEl || currentLink(), true);
      return;
    }
    if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;

    axisLocked = true;
    dragging = Math.abs(dx) >= DRAG_MIN;   // 阈值只用来区分“点击”和“拖动”，不再阻止跟手
    if (!pill.classList.contains('is-drag')) {
      pill.classList.add('is-drag');
      pill.style.transition = 'none';
      pill.style.transformOrigin = 'center center';
    }
    if (e.cancelable) e.preventDefault();

    var w0 = start.w;
    var stretch = Math.min(MAX_STRETCH, Math.abs(dx) / Math.max(1, w0) * 0.5);
    var nw = w0 * (1 + stretch);
    var left = start.x + dx * FOLLOW;
    var maxLeft = Math.max(2, navRect.width - nw - 2);
    left = Math.min(maxLeft, Math.max(2, left));

    pill.style.width = nw + 'px';
    pill.style.transform = 'translate3d(' + (left + (nw - w0) / 2) + 'px,0,0)';
  }

  function onPointerUp(e) {
    if (!start) return;
    var moved = dragging;
    var fromEl = activeEl;
    start = null;
    dragging = false;
    axisLocked = false;

    if (!moved) {
      // 位移不到阈值：交还给浏览器当普通点击，不拦 click
      pill.classList.remove('is-drag');
      pill.style.transition = '';
      settle(fromEl || currentLink(), true);
      return;
    }

    // 松手只归位不跳转：停回当前页对应的选项，页面不跳（徐 2026-12-14 定稿口径）
    pill.style.transformOrigin = 'center center';
    settle(currentLink(), true);

    var block = function (ev) { ev.preventDefault(); ev.stopPropagation(); };
    window.addEventListener('click', block, { capture: true, once: true });
    setTimeout(function () {
      window.removeEventListener('click', block, { capture: true });
    }, 400);
  }

  list.addEventListener('pointerdown', function (e) {
    if (e.button !== undefined && e.button !== 0) return;
    var a = e.target.closest ? e.target.closest('a') : null;
    if (!a || !list.contains(a)) return;
    // 不在此 preventDefault：原生拖放由 draggable 属性与 -webkit-user-drag 堵住，click 留给浏览器
    measure();
    activeEl = a;
    start = rectOf(a);
    start.abandoned = false;
    dragging = false;
    axisLocked = false;
    startX = e.clientX;
    startY = e.clientY;
  });

  window.addEventListener('pointermove', onPointerMove, { passive: false });
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', reset);
  window.addEventListener('blur', reset);
  document.addEventListener('visibilitychange', function () { if (document.hidden) reset(); });
  window.addEventListener('resize', function () { settle(currentLink(), false); });

  if (document.readyState === 'complete' || document.readyState === 'interactive') settle(currentLink(), false);
  else document.addEventListener('DOMContentLoaded', function () { settle(currentLink(), false); });
})();