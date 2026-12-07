(function () {
var app = document.getElementById('app'), wrap = app.parentNode, miss = {};
function tryImg(urls, ok) { var i = 0; (function n() { if (i >= urls.length) return; var im = new Image(); im.onload = function () { ok(im); }; im.onerror = function () { i++; n(); }; im.src = urls[i]; })(); }
tryImg(['/images/logo.png', '/images/logo.jpg'], function (im) { im.style.cssText = 'display:block;margin:0 auto 14px;height:64px;max-width:70%;object-fit:contain'; wrap.insertBefore(im, wrap.firstChild); });
var gal = document.createElement('div');
gal.style.cssText = 'display:none;gap:8px;overflow-x:auto;margin-bottom:14px';
wrap.insertBefore(gal, app);
function sync() { var h = app.querySelector('h1'); gal.style.display = (gal.children.length && h && h.textContent.indexOf('Admin') !== 0) ? 'flex' : 'none'; }
(function load(i) { if (i > 12) return; var im = new Image(); im.onload = function () { im.style.cssText = 'height:130px;width:auto;border-radius:12px;flex:none;object-fit:cover'; gal.appendChild(im); sync(); load(i + 1); }; im.src = '/images/hotel/' + i + '.jpg'; })(1);
function dec() {
app.querySelectorAll('.item').forEach(function (it) {
if (it.dataset.ph) return; it.dataset.ph = '1';
var b = it.querySelector('[data-p],[data-d]'); if (!b) return;
var id = b.dataset.p || b.dataset.d; if (miss[id]) return;
var im = new Image();
im.onload = function () { im.style.cssText = 'width:64px;height:64px;border-radius:12px;object-fit:cover;flex:none;margin-right:12px'; it.insertBefore(im, it.firstChild); if (it.children[1]) it.children[1].style.flex = '1'; };
im.onerror = function () { miss[id] = 1; };
im.src = '/images/food/' + id + '.jpg';
});
sync();
}
new MutationObserver(dec).observe(app, { childList: true });
dec();
})();
