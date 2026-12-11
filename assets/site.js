/* 徐 · 个人作品集 · 全站脚本（改版 2026-12-01）
   加载动画 / 导航自动隐藏 / 当前页高亮 / 音乐播放器占位 / 运行计时器 */
(function () {
  'use strict';

  /* ---- 加载动画（SAO 潜行装置风格）：首次进站完整播放，站内跳转快速过场 ---- */
  var loader = document.getElementById('sao-loader');
  var loaderClosed = false;
  function closeLoader() {
    if (loaderClosed || !loader) return;
    loaderClosed = true;
    loader.classList.add('done');
    setTimeout(function () {
      if (loader.parentNode) loader.parentNode.removeChild(loader);
    }, 600);
  }
  if (loader) {
    var seen = false;
    try {
      seen = !!sessionStorage.getItem('xu-entered');
      sessionStorage.setItem('xu-entered', '1');
    } catch (e) { /* 隐私模式等场景忽略 */ }
    setTimeout(closeLoader, seen ? 500 : 1700);
    setTimeout(closeLoader, 4500); /* 兜底：即使 load 事件被资源卡住也放行 */
  }

  /* ---- 顶部导航：下滑隐藏、上滑出现 ---- */
  var header = document.querySelector('.site-header');
  var lastY = window.scrollY;
  window.addEventListener('scroll', function () {
    if (!header) return;
    var y = window.scrollY;
    if (y > lastY && y > 90) header.classList.add('nav-hidden');
    else header.classList.remove('nav-hidden');
    lastY = y;
  }, { passive: true });

  /* ---- 导航当前页高亮 ---- */
  var here = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(function (a) {
    if (a.getAttribute('href') === here) a.classList.add('active');
  });

  /* ---- 音乐播放器（占位：仅界面演示，无真实音频） ---- */
  var player = document.getElementById('music-player');
  if (player) {
    var btn = document.getElementById('mp-toggle');
    var status = document.getElementById('mp-status');
    btn.addEventListener('click', function () {
      var playing = player.classList.toggle('playing');
      btn.textContent = playing ? '\u275A\u275A' : '\u25B6';
      status.textContent = playing ? '播放中（占位演示，未接音频）' : '待添加音频';
    });
  }

  /* ---- 页脚：网站运行时长（起始 2026-11-27 18:05:26 东八区，沿用原站口径） ---- */
  var start = new Date('2026-11-27T18:05:26+08:00');
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function tick() {
    var elD = document.getElementById('rt-days');
    if (!elD) return;
    var s = Math.max(0, Math.floor((Date.now() - start.getTime()) / 1000));
    var d = Math.floor(s / 86400); s %= 86400;
    var h = Math.floor(s / 3600); s %= 3600;
    var m = Math.floor(s / 60); s %= 60;
    document.getElementById('rt-days').textContent = d;
    document.getElementById('rt-hours').textContent = pad(h);
    document.getElementById('rt-mins').textContent = pad(m);
    document.getElementById('rt-secs').textContent = pad(s);
  }
  tick();
  setInterval(tick, 1000);
})();
