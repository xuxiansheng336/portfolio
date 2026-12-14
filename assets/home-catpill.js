/* ===== 分类药丸拖动：拖到哪枚 tag 松手就筛选哪个，拖回首页图标=清除筛选（徐 2026-12-14 拍板；手感同导航药丸：阻尼 0.85 / 拉伸上限 26% / 松手 420ms 归位 / 6px 阈值；不跳页） ===== */
(function(){
'use strict';
if(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
var bar = document.querySelector('.cat-pill');
if(!bar) return;
if(getComputedStyle(bar).position === 'static') bar.style.position = 'relative';
var pill = document.createElement('span');
pill.className = 'cat-pill-pill';
pill.setAttribute('aria-hidden', 'true');
bar.appendChild(pill);
var EASE_OUT = 'cubic-bezier(.18, .89, .32, 1.28)';
var DRAG_MIN = 6, Y_SKIP = 8, DAMP = 0.85, STRETCH_MAX = 0.26;
function items(){ return bar.querySelectorAll('button.cat-pill-item'); }
function geo(el){ return { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight }; }
function place(el){
  if(!el) return;
  var g = geo(el);
  pill.style.width = g.w + 'px';
  pill.style.height = g.h + 'px';
  pill.style.top = g.y + 'px';
  pill.style.transform = 'translateX(' + g.x + 'px) scaleX(1)';
}
function nearest(cx){
  var best = null, bd = Infinity;
  items().forEach(function(b){
    var g = geo(b), d = Math.abs(g.x + g.w / 2 - cx);
    if(d < bd){ bd = d; best = b; }
  });
  return best;
}
function sync(){
  var el = bar.querySelector('button.cat-pill-item[aria-pressed="true"]') || document.getElementById('cat-pill-home') || items()[0];
  place(el);
}
window.__catpillSync = sync;
function settle(el){
  if(!el) return;
  var g = geo(el);
  pill.style.transition = 'transform 420ms ' + EASE_OUT;
  pill.style.transform = 'translateX(' + g.x + 'px) scaleX(1)';
  window.setTimeout(function(){ pill.style.transition = ''; }, 440);
}
var startX = 0, baseX = 0, lastX = 0, curX = 0, pillW = 0, maxY = null, dragging = false, moved = false;
var maxX = 0;
function onDown(e){
  var b = e.target.closest ? e.target.closest('button.cat-pill-item') : null;
  if(!b || e.button > 0) return;
  dragging = true; moved = false; maxY = null;
  startX = e.clientX; lastX = e.clientX;
  pillW = pill.offsetWidth || 40;
  var pr = bar.getBoundingClientRect();
  baseX = e.clientX - pr.left - pillW / 2;
  maxX = Math.max(0, bar.scrollWidth - pillW - 12);
  curX = Math.max(0, Math.min(maxX, baseX));
  pill.style.transition = 'none';
  if(bar.setPointerCapture){ try { bar.setPointerCapture(e.pointerId); } catch(_) {} }
  e.preventDefault();
}
function onMove(e){
  if(!dragging) return;
  var dx = e.clientX - startX;
  if(!moved && Math.abs(dx) < DRAG_MIN) return;
  if(Math.abs(dx) > DRAG_MIN) moved = true;
  var dy = Math.abs(e.clientY - startY);
  if(dy > Y_SKIP && dy > Math.abs(dx)){ endDrag(false); return; }
  lastX = lastX + (e.clientX - lastX) * DAMP;
  curX = Math.max(0, Math.min(maxX, e.clientX - bar.getBoundingClientRect().left - pillW / 2));
  var sx = 1 + Math.min(STRETCH_MAX, Math.abs(dx) / Math.max(1, bar.clientWidth) / 2);
  pill.style.transform = 'translateX(' + curX + 'px) scaleX(' + sx.toFixed(3) + ')';
}
function endDrag(commit){
  if(!dragging) return;
  dragging = false;
  pill.style.transition = '';
  if(commit && moved){
    var target = nearest(curX + pillW / 2);
    settle(target);
    if(target && typeof window.__catpillSelect === 'function') window.__catpillSelect(target);
    var kill = function(ev){ ev.stopPropagation(); ev.preventDefault(); };
    bar.addEventListener('click', kill, true);
    window.setTimeout(function(){ bar.removeEventListener('click', kill, true); }, 400);
  } else {
    sync();
  }
  moved = false;
}
function onUp(e){
  if(!dragging) return;
  if(bar.releasePointerCapture){ try { bar.releasePointerCapture(e.pointerId); } catch(_) {} }
  var dx = Math.abs(e.clientX - startX);
  endDrag(dx >= DRAG_MIN || moved);
}
bar.addEventListener('pointerdown', onDown);
window.addEventListener('pointermove', onMove);
window.addEventListener('pointerup', onUp);
window.addEventListener('pointercancel', function(){ endDrag(false); });
window.addEventListener('blur', function(){ endDrag(false); });
document.addEventListener('visibilitychange', function(){ if(document.hidden) endDrag(false); });
window.addEventListener('resize', function(){ sync(); });
sync();
/* 左右滑动切换分类：在药丸栏空白处横向快滑切到相邻分类（左滑=下一个，右滑=上一个，滑过首页图标位=清除）；
   从药丸上按下仍走既有拖动逻辑；纵向移动让给页面滚动；reduced-motion 时本段不启用（点击筛选照常）。 */
var SW_MIN = 36, SW_Y_SKIP = 10, swX = 0, swY = 0, swOn = false, swDone = false;
function swipeStep(dir){
  var list = Array.prototype.slice.call(items());
  if(!list.length) return;
  var cur = -1, i;
  for(i = 0; i < list.length; i++){ if(list[i].getAttribute('aria-pressed') === 'true'){ cur = i; break; } }
  if(cur < 0) cur = 0;
  var next = cur + dir;
  if(next < 0 || next >= list.length) return;
  settle(list[next]);
  if(typeof window.__catpillSelect === 'function') window.__catpillSelect(list[next]);
}
bar.addEventListener('pointerdown', function(e){
  if(e.target.closest && (e.target.closest('button.cat-pill-item') || e.target.closest('a'))) return;
  swX = e.clientX; swY = e.clientY; swOn = true; swDone = false;
});
window.addEventListener('pointermove', function(e){
  if(!swOn || swDone) return;
  if(Math.abs(e.clientY - swY) > SW_Y_SKIP){ swOn = false; return; }
  if(Math.abs(e.clientX - swX) >= SW_MIN){ swDone = true; swipeStep((e.clientX - swX) < 0 ? 1 : -1); }
});
window.addEventListener('pointerup', function(){ swOn = false; });
window.addEventListener('pointercancel', function(){ swOn = false; });
})();