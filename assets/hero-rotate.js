/* 首屏风景轮换（2026-12-16 改成「常驻背景」口径）
   - 第一帧归 CSS：body::before 直接画 --bg-photo，所以这里不再负责登场动画。
     旧版要等图片 load 才 .on，配 1.2s 淡入 → 每次切页都能看见「一层色 → 照片浮出来」，
     这正是徐嫌的穿帮；现在启动层用 .boot（140ms，肉眼几乎不可察）接手，且和 CSS 底图同一张图。
   - 换张仍走 1.2s 淡入淡出（页面内的环境动效，不是切页时的闪变）。
   - 当前第几张记在 sessionStorage（同一标签页里跨页面有效）→ 切页后接着放同一张，背景是连续的。
   - 没有清单或少于 2 张：不轮换，CSS 底图照样出图，不会白屏。
   - prefers-reduced-motion 只显示当前这张，不轮换。
   - 页面切到后台时暂停计时，回来继续。
   - 页面被预渲染时（speculationrules）storage 可能是旧值，激活瞬间再对一次。 */
(function () {
  var shots = (window.HERO_SHOTS || []).filter(function (s) { return s && s.src; });
  var scene = document.querySelector('.hero-scene');
  if (!scene || !shots.length) return;
  var root = document.documentElement;

  function savedIdx() {
    var i;
    try { i = parseInt(sessionStorage.getItem('heroIdx'), 10); } catch (e) { i = NaN; }
    return (i >= 0 && i < shots.length) ? i : 0;
  }
  // keep the CSS under-paint and the tab memory pointing at the same photo
  function paint(i) {
    root.style.setProperty('--bg-photo', 'url("' + new URL(shots[i].src, location.href).href + '")');
    try {
      sessionStorage.setItem('heroIdx', String(i));
      sessionStorage.setItem('heroSrc', shots[i].src);
    } catch (e) { /* private mode: rotation still works, just not shared across pages */ }
  }

  var start = savedIdx();
  paint(start);
  if (shots.length < 2) return;

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var layers = [];
  var cur = start;
  var timer = null;
  var restBuilt = false;

  function make(i) {
    var img = new Image();
    img.className = 'shot' + (i === start ? ' boot' : '');
    img.alt = '';
    img.decoding = 'async';
    if (shots[i].credit) img.title = shots[i].credit;
    img.src = shots[i].src;
    scene.appendChild(img);
    layers[i] = img;
    return img;
  }
  function buildRest() {
    if (restBuilt) return;
    restBuilt = true;
    for (var k = 0; k < shots.length; k++) if (!layers[k]) make(k);
  }
  function ready(img) { return !!(img && img.complete && img.naturalWidth); }
  function show(i) {
    for (var k = 0; k < layers.length; k++) {
      if (!layers[k]) continue;
      if (k === i) layers[k].classList.add('on');
      else layers[k].classList.remove('on');
    }
  }

  var bootImg = make(start);
  function reveal() {
    show(start);
    window.setTimeout(buildRest, 1500);
  }
  if (ready(bootImg)) reveal();
  else {
    bootImg.addEventListener('load', reveal, { once: true });
    bootImg.addEventListener('error', buildRest, { once: true });
  }

  if (reduce) return;

  function advance() {
    var next = (cur + 1) % shots.length;
    if (!ready(layers[next])) { buildRest(); return; }
    if (bootImg) bootImg.classList.remove('boot');
    cur = next;
    show(next);
    // only sync the under-paint after the fade is over, otherwise the new photo
    // would show through the outgoing one halfway through the crossfade
    window.setTimeout(function () { paint(next); }, 1400);
  }
  function startTimer() {
    if (timer) return;
    timer = window.setInterval(advance, 7000);
  }
  function stopTimer() {
    if (timer) { window.clearInterval(timer); timer = null; }
  }

  // 预渲染的文档是在后台建的，那一刻读到的 sessionStorage 未必是点击时的真值；
  // 激活瞬间重新对一次，保证换过来的还是上一页正在放的那张。
  function resync() {
    var i = savedIdx();
    paint(i);
    if (i === cur) return;
    if (!layers[i]) make(i);
    if (bootImg) bootImg.classList.remove('boot');
    bootImg = layers[i];
    bootImg.classList.add('boot');
    cur = i;
    show(i);
    window.setTimeout(function () { if (bootImg) bootImg.classList.remove('boot'); }, 400);
  }
  if (document.prerendering) document.addEventListener('prerenderactivation', resync);

  startTimer();
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stopTimer(); else startTimer();
  });
})();
