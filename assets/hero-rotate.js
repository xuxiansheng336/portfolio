/* 首屏风景自动淡入淡出轮换。
   - 没有清单或少于 2 张：什么都不做，首屏保留 CSS 底图（降级不白屏）
   - 首张优先加载并立即显示，避免先空一下再出图
   - 总间隔 7s，单次淡入淡出 1.2s（CSS 过渡）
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

  shots.forEach(function (s) {
    var img = new Image();
    img.className = 'shot';
    img.alt = '';
    img.decoding = 'async';
    img.src = s.src;
    if (s.credit) img.title = s.credit;
    scene.appendChild(img);
    layers.push(img);
  });

  function show(i) {
    for (var k = 0; k < layers.length; k++) {
      if (k === i) layers[k].classList.add('on');
      else layers[k].classList.remove('on');
    }
  }

  var first = layers[0];
  if (first.complete && first.naturalWidth) show(0);
  else first.addEventListener('load', function () { show(0); }, { once: true });

  if (reduce) return;

  function start() {
    if (timer) return;
    timer = window.setInterval(function () {
      idx = (idx + 1) % layers.length;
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