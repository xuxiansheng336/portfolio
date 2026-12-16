/* ===== 分类药丸轨道·真单枚（徐 2026-12-14 选定方案 B）：视窗宽度=最宽药丸，当前分类居中显示；
   点当前药丸=按压回弹+取消筛选回「全部」（回弹由 CSS :active 110ms 提供，脚本不位移按钮）；
   切分类只靠按住左右拖/快滑：跟手 0.85 阻尼、420ms 弹簧吸附、60px/格；
   小房子=清除，更多›=跳动态页；reduced-motion 本脚本不启用（渲染脚本 syncTrack 兜底无动画定位）。 ===== */
(function(){
'use strict';
if(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
var bar = document.querySelector('.cat-pill');
var box = document.getElementById('cat-pill-list');
if(!bar || !box) return;
var EASE = 'cubic-bezier(.18, .89, .32, 1.28)';
var curOffset = 0;
function track(){ return box.querySelector('.cat-pill-track'); }
function items(){ var sh = box.querySelectorAll('.pill-shell'); return (sh.length && sh[0].shadowRoot) ? sh : box.querySelectorAll('button.cat-pill-item'); }
function curItem(){ var l = items(); for(var i=0;i<l.length;i++){ var b = l[i].querySelector ? l[i].querySelector('button.cat-pill-item') : l[i]; if(b && b.getAttribute('aria-pressed') === 'true') return l[i]; } return l[0]; }
function widestPill(){ var w = 0; Array.prototype.forEach.call(items(), function(b){ if(b.offsetWidth > w) w = b.offsetWidth; }); return w || 104; }
function offsetFor(cur, w){ return (w - cur.offsetWidth) / 2 - cur.offsetLeft; }
window.__catpillSync = function(animate){
  var tr = track(), cur = curItem();
  if(!tr || !cur) return;
  var w = widestPill();
  box.style.width = w + 'px';
  curOffset = offsetFor(cur, w);
  tr.style.transition = (animate === false) ? 'none' : 'transform 420ms ' + EASE;
  tr.style.transform = 'translateX(' + curOffset + 'px)';
  window.setTimeout(function(){ tr.style.transition = 'none'; }, 440);
};
var suppressClick = false;
bar.addEventListener('click', function(ev){
  if(suppressClick){ ev.stopPropagation(); ev.preventDefault(); suppressClick = false; }
}, true);
function suppress(){ suppressClick = true; window.setTimeout(function(){ suppressClick = false; }, 400); }
var startX = 0, startY = 0, baseOffset = 0, dragging = false, moved = false, pendingStep = 0;
function abort(){ dragging = false; moved = false; window.__catpillSync(); }
bar.addEventListener('pointerdown', function(e){
  if(e.target.closest && e.target.closest('a')) return;
  if(!track()) return;
  var cur = curItem(); if(!cur) return;
  dragging = true; moved = false; pendingStep = 0;
  startX = e.clientX; startY = e.clientY;
  baseOffset = curOffset;
  track().style.transition = 'none';
});
window.addEventListener('pointermove', function(e){
  if(!dragging) return;
  var dx = e.clientX - startX, dy = Math.abs(e.clientY - startY);
  if(dy > 10 && dy > Math.abs(dx)){ abort(); return; }
  if(Math.abs(dx) > 6) moved = true;
  if(!moved) return;
  track().style.transform = 'translateX(' + (baseOffset + dx * 0.85) + 'px)';
  pendingStep = Math.round(-dx / 60);
});
window.addEventListener('pointerup', function(){
  if(!dragging) return;
  dragging = false;
  var list = Array.prototype.slice.call(items());
  var idx = list.indexOf(curItem());
  var next = Math.max(0, Math.min(list.length - 1, idx + pendingStep));
  if(!moved || next === idx){ if(moved) suppress(); window.__catpillSync(); return; }
  if(typeof window.__catpillSelect === 'function'){ var nx = list[next]; window.__catpillSelect(nx.querySelector ? (nx.querySelector('button.cat-pill-item') || nx) : nx); }
  suppress();
});
window.addEventListener('pointercancel', abort);
window.addEventListener('blur', function(){ if(dragging) abort(); });
document.addEventListener('visibilitychange', function(){ if(document.hidden && dragging) abort(); });
window.addEventListener('resize', function(){ window.__catpillSync(); });
window.__catpillSync(false);
})();