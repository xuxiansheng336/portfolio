/* bg-boot.js —— 常驻背景的第一帧（在 <head> 里同步执行，早于首次绘制）
   旧问题：照片是 hero-rotate.js 等图片 load 之后才淡入 1.2s 盖到底色上的，
   于是每次切页都会先看见一层色、再由糊到清 —— 就是徐说的「切页闪一下」。
   现在照片交给 CSS：body::before 直接画 --bg-photo，第一帧就是照片本身。
   本脚本只把「上一页此刻正在放的那张」从 sessionStorage 取回来写进 :root，
   并把已有的 preload 指向同一张，保证切页前后是同一张图、没有闪变。
   没有记录（首次访问/新标签页/隐私模式）就用 CSS 默认那张（snow.jpg）。
   页面被预渲染时 storage 可能是创建那一刻的旧值，所以激活瞬间再对一次。
   2026-12-16 */
(function () {
  var SAFE = /^assets\/landscapes\/[A-Za-z0-9_-]+\.jpe?g$/;
  function read() {
    var s = '';
    try { s = sessionStorage.getItem('heroSrc') || ''; } catch (e) { }
    return SAFE.test(s) ? s : '';
  }
  function apply() {
    var src = read();
    if (!src) return;
    document.documentElement.style.setProperty('--bg-photo', 'url("' + new URL(src, location.href).href + '")');
    var links = document.getElementsByTagName('link');
    for (var i = 0; i < links.length; i++) {
      if (links[i].rel === 'preload' && links[i].getAttribute('as') === 'image') { links[i].href = src; return; }
    }
    var p = document.createElement('link');
    p.rel = 'preload'; p.as = 'image'; p.href = src; p.fetchPriority = 'high';
    document.head.appendChild(p);
  }
  apply();
  if (document.prerendering) document.addEventListener('prerenderactivation', apply);
})();
