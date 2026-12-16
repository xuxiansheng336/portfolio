/* 首屏风景自动淡入淡出轮换：
   - 没有清单或少于 2 张：什么都不做，首屏保持 CSS 底图（降级不白屏）
   - 只先取首张（fetchpriority=high），首张出来后再补建其余层，避免四张图抢首屏带宽
   - 总间隔 7s，单次淡入淡出 1.2s（CSS 过渡）
   - 下一张没下载完就跳过本轮，不在加载途中露底
   - prefers-reduced-motion 只显示首张，不轮换
   - 页面切到后台时暂停计时，回来继续 */
(function () {
  var shots = (window.HERO_SHOTS || []).filter(function (s) { return s && s.src; });
  var scene = document.querySelector('.hero-scene');
  if (!scene || shots.length < 2) return;

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var layers = [];
  var idx = 0;
  var timer = null;
  var restBuilt = false;

  function make(s) {
    var img = new Image();
    img.className = 'shot';
    img.alt = '';
    img.decoding = 'async';
    if (s.credit) img.title = s.credit;
    img.src = s.src;
    scene.appendChild(img);
    layers.push(img);
    return img;
  }

  function buildRest() {
    if (restBuilt) return;
    restBuilt = true;
    for (var k = 1; k < shots.length; k++) make(shots[k]);
  }

  function ready(img) { return !!(img && img.complete && img.naturalWidth); }

  function show(i) {
    for (var k = 0; k < layers.length; k++) {
      if (k === i) layers[k].classList.add('on');
      else layers[k].classList.remove('on');
    }
  }

  var first = make(shots[0]);
  first.fetchPriority = 'high';

  function reveal() {
    show(0);
    window.setTimeout(buildRest, 1500);
  }

  if (ready(first)) reveal();
  else {
    first.addEventListener('load', reveal, { once: true });
    first.addEventListener('error', buildRest, { once: true });
  }

  if (reduce) return;

  function start() {
    if (timer) return;
    timer = window.setInterval(function () {
      buildRest();
      var next = (idx + 1) % layers.length;
      if (!ready(layers[next])) return;
      idx = next;
      show(idx);
    }, 7000);
  }
  function stop() {
    if (timer) { window.clearInterval(timer); timer = null; }
  }

  start();
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop(); else start();
  });
})();
