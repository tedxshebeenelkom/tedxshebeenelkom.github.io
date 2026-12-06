/* Speaker photo tool: crops a photo into the 800×800 square the site uses. Runs fully on the device. */
(function () {
  'use strict';
  var S = 800;
  var cv = document.getElementById('cv'), ctx = cv.getContext('2d');
  var file = document.getElementById('file'), drop = document.getElementById('drop'), stage = document.getElementById('stage');
  var zoom = document.getElementById('zoom'), guide = document.getElementById('guide'), warn = document.getElementById('warn');
  var mCut = document.getElementById('mCut'), mPhoto = document.getElementById('mPhoto');
  var num = document.getElementById('num'), nameI = document.getElementById('name'), titleI = document.getElementById('title');
  var pImg = document.getElementById('pImg'), card = document.getElementById('card');
  var dl = document.getElementById('dl'), cp = document.getElementById('cp'), code = document.getElementById('code');

  var img = null, cutout = true, base = 1, sc = 1, ox = 0, oy = 0, box = null, previewTimer = 0;

  // GitHub links: owner taken from the site address (name.github.io)
  var host = location.hostname, owner = /\.github\.io$/.test(host) ? host.split('.')[0] : 'tedxshebeenelkom';
  var repo = /\.github\.io$/.test(host) ? host : owner + '.github.io';
  document.getElementById('upLink').href = 'https://github.com/' + owner + '/' + repo + '/upload/main/assets';
  document.getElementById('edLink').href = 'https://github.com/' + owner + '/' + repo + '/edit/main/speakers.js';

  drop.addEventListener('click', function () { file.click(); });
  drop.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); file.click(); } });
  ['dragenter', 'dragover'].forEach(function (t) { drop.addEventListener(t, function (e) { e.preventDefault(); drop.classList.add('over'); }); });
  ['dragleave', 'drop'].forEach(function (t) { drop.addEventListener(t, function (e) { e.preventDefault(); drop.classList.remove('over'); }); });
  drop.addEventListener('drop', function (e) { if (e.dataTransfer.files[0]) load(e.dataTransfer.files[0]); });
  file.addEventListener('change', function () { if (file.files[0]) load(file.files[0]); });

  function load(f) {
    if (!/^image\/(png|jpeg|webp)$/.test(f.type)) { showWarn('Use a PNG, JPG or WEBP photo.'); return; }
    var url = URL.createObjectURL(f), im = new Image();
    im.onload = function () {
      img = im; box = alphaBox(im);
      cutout = !!box.transparent; setMode(cutout, true);
      var small = Math.min(im.naturalWidth, im.naturalHeight) < 700;
      showWarn(small ? 'This photo is small (' + im.naturalWidth + '×' + im.naturalHeight + '). It may look soft on large screens; ask for the original if you can.' : '');
      dl.disabled = false; cp.disabled = false;
    };
    im.onerror = function () { showWarn('This file could not be opened as a photo.'); };
    im.src = url;
  }
  function showWarn(t) { warn.textContent = t; warn.hidden = !t; }

  // where the person is: bounding box of non-transparent pixels, and whether the photo has transparency at all
  function alphaBox(im) {
    var w = Math.min(400, im.naturalWidth), h = Math.round(w * im.naturalHeight / im.naturalWidth);
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    var x = c.getContext('2d'); x.drawImage(im, 0, 0, w, h);
    var d = x.getImageData(0, 0, w, h).data, minX = w, minY = h, maxX = -1, maxY = -1, clear = 0;
    for (var y = 0; y < h; y++) for (var i = 0; i < w; i++) {
      var a = d[(y * w + i) * 4 + 3];
      if (a < 20) { clear++; continue; }
      if (i < minX) minX = i; if (i > maxX) maxX = i; if (y < minY) minY = y; if (y > maxY) maxY = y;
    }
    var k = im.naturalWidth / w;
    if (maxX < 0) return { transparent: false, x: 0, y: 0, w: im.naturalWidth, h: im.naturalHeight };
    // head centre: middle of the opaque pixels in the top 12% of the figure
    var band = Math.max(1, Math.round((maxY - minY) * 0.12)), hx0 = w, hx1 = -1;
    for (var yy = minY; yy < minY + band; yy++) for (var ii = 0; ii < w; ii++) if (d[(yy * w + ii) * 4 + 3] > 128) { if (ii < hx0) hx0 = ii; if (ii > hx1) hx1 = ii; }
    return { transparent: clear / (w * h) > 0.08, x: minX * k, y: minY * k, w: (maxX - minX + 1) * k, h: (maxY - minY + 1) * k,
             headX: (hx1 >= 0 ? (hx0 + hx1) / 2 : (minX + maxX) / 2) * k };
  }

  function autoFit() {
    if (!img) return;
    var W = img.naturalWidth, H = img.naturalHeight;
    if (cutout && box.transparent) {
      // figure fills the height: head 3% from the top, bottom on the edge, centred on the head
      base = (S * 0.97) / box.h;
      ox = S / 2 - box.headX * base;
      oy = S * 0.03 - box.y * base;
    } else {
      // cover the circle area, faces usually sit in the upper part of a photo
      base = Math.max(S / W, S / H);
      ox = (S - W * base) / 2;
      oy = Math.min(0, (S - H * base) * 0.2);
    }
    sc = 1; zoom.value = 100; draw();
  }

  function draw() {
    ctx.clearRect(0, 0, S, S);
    if (!img) return;
    var k = base * sc;
    if (!cutout) { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, S, S); }
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, ox, oy, img.naturalWidth * k, img.naturalHeight * k);
    clearTimeout(previewTimer); previewTimer = setTimeout(preview, 120);
  }

  function preview() {
    if (img) pImg.src = cv.toDataURL('image/png');
    card.classList.toggle('photo', !cutout);
    var n = String(Math.max(1, Math.min(99, parseInt(num.value, 10) || 1))).padStart(2, '0');
    document.getElementById('pNum').textContent = n;
    document.getElementById('pName').textContent = nameI.value.trim() || 'Speaker name';
    document.getElementById('pTitle').textContent = titleI.value.trim() || 'Title';
    code.textContent = img ? block(n) : 'Choose a photo first.';
  }

  function slug(n) { return (n + '-' + (nameI.value.trim() || 'speaker')).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function js(s) { return JSON.stringify(String(s)); }
  var ext = 'webp';
  function block(n) {
    return '  ,{\n' +
      '    num: ' + js(n) + ',\n' +
      '    name: ' + js(nameI.value.trim() || 'Speaker name') + ',\n' +
      '    title: ' + js(titleI.value.trim()) + ',\n' +
      '    photo: ' + js('assets/' + slug(n) + '.' + ext) + ',\n' +
      '    cutout: ' + (cutout ? 'true' : 'false') + '\n' +
      '  }';
  }

  function setMode(c, fit) {
    cutout = c; mCut.classList.toggle('on', c); mPhoto.classList.toggle('on', !c); guide.hidden = c;
    if (fit) autoFit(); else draw();
  }
  mCut.addEventListener('click', function () { setMode(true, true); });
  mPhoto.addEventListener('click', function () { setMode(false, true); });
  document.getElementById('fit').addEventListener('click', autoFit);
  [num, nameI, titleI].forEach(function (i) { i.addEventListener('input', preview); });

  // zoom around the centre
  zoom.addEventListener('input', function () {
    if (!img) return;
    var ns = zoom.value / 100, c = S / 2;
    ox = c - (c - ox) * (ns / sc); oy = c - (c - oy) * (ns / sc); sc = ns; draw();
  });

  // drag to move
  var drag = null;
  stage.addEventListener('pointerdown', function (e) { if (!img) return; drag = { x: e.clientX, y: e.clientY, ox: ox, oy: oy }; stage.setPointerCapture(e.pointerId); });
  stage.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var r = S / stage.getBoundingClientRect().width;
    ox = drag.ox + (e.clientX - drag.x) * r; oy = drag.oy + (e.clientY - drag.y) * r; draw();
  });
  ['pointerup', 'pointercancel'].forEach(function (t) { stage.addEventListener(t, function () { drag = null; }); });

  dl.addEventListener('click', function () {
    cv.toBlob(function (b) {
      if (!b) return;
      ext = b.type === 'image/webp' ? 'webp' : 'png';      // older Safari cannot write WEBP: PNG works the same
      preview();
      var n = String(Math.max(1, parseInt(num.value, 10) || 1)).padStart(2, '0');
      var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = slug(n) + '.' + ext;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
    }, 'image/webp', 0.9);
  });

  cp.addEventListener('click', function () {
    var t = code.textContent;
    var ok = function () { cp.textContent = 'Copied'; setTimeout(function () { cp.textContent = 'Copy the lines'; }, 1600); };
    try { navigator.clipboard.writeText(t).then(ok, sel); } catch (e) { sel(); }
    function sel() { var r = document.createRange(); r.selectNodeContents(code); var s = getSelection(); s.removeAllRanges(); s.addRange(r); }
  });

  preview();
})();
