// MiniMax-niang (octopus-minimax-fuzhu, MIT) native Appearance Desktop Pet.
// 73-frame spritesheet (8 cols x 11 rows, 192x208/cell) with session-reactive animations & 16-angle gaze tracking.
(function () {
  'use strict';
  var host = window.mcodeAppearance || previewHost();
  var canvas = document.getElementById('canvas');
  var ctx = canvas.getContext('2d');
  var badge = document.getElementById('badge');

  var CELL_W = 192;
  var CELL_H = 208;
  var ANIMS = {
    idle:      { row: 0,  frames: 6, fps: 6,  loop: true },
    runRight:  { row: 1,  frames: 8, fps: 12, loop: true },
    runLeft:   { row: 2,  frames: 8, fps: 12, loop: true },
    waving:    { row: 3,  frames: 4, fps: 8,  loop: false },
    jumping:   { row: 4,  frames: 5, fps: 10, loop: false },
    failed:    { row: 5,  frames: 8, fps: 9,  loop: true },
    waiting:   { row: 6,  frames: 6, fps: 7,  loop: true },
    working:   { row: 7,  frames: 6, fps: 9,  loop: true },
    review:    { row: 8,  frames: 6, fps: 7,  loop: true },
    gazeRight: { row: 9,  frames: 8, fps: 1,  loop: false },
    gazeLeft:  { row: 10, frames: 8, fps: 1,  loop: false }
  };

  var SIZE_PRESETS = {
    small:  { w: 180, h: 196 },
    medium: { w: 220, h: 240 },
    large:  { w: 268, h: 292 }
  };

  var STATUS_RANK = ['awaiting', 'error', 'running', 'completed', 'idle'];
  var STATUS_TEXT_ZH = {
    awaiting:  '等你拍板啦~',
    error:     '哎呀报错了!',
    running:   '触手赶工中...',
    completed: '活干完啦!',
    idle:      ''
  };
  var STATUS_TEXT_EN = {
    awaiting:  'Needs approval',
    error:     'Error detected!',
    running:   'Working...',
    completed: 'Task ready!',
    idle:      ''
  };

  var settings = { 'pet-size': 'medium', 'pet-gaze': true, 'pet-badge': true };
  var lang = 'zh';
  var reducedMotion = false;
  var sessions = [];
  var topSession = null;
  var currentStatus = 'idle';

  var sheet = new Image();
  var sheetReady = false;
  var hitCanvas = document.createElement('canvas');
  hitCanvas.width = CELL_W;
  hitCanvas.height = CELL_H;
  var hitCtx = hitCanvas.getContext('2d', { willReadFrequently: true });

  var oneShot = null; // { name, frame, timer }
  var animName = 'idle';
  var animFrame = 0;
  var animAcc = 0;
  var lastTime = performance.now();

  var gazeActive = false;
  var gazeRow = 9;
  var gazeCol = 0;
  var gazeLastMove = 0;

  var isDragging = false;
  var dragMoved = false;
  var dragStartScreenX = 0;
  var dragStartScreenY = 0;
  var winX = 0;
  var winY = 0;
  var dragDir = 0;
  var clickThrough = true;
  var currentDrawCell = { row: 0, col: 0 };

  function syncCanvasSize() {
    var dpr = window.devicePixelRatio || 1;
    var w = Math.max(1, window.innerWidth);
    var h = Math.max(1, window.innerHeight);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  function applyWindowSize() {
    var preset = SIZE_PRESETS[settings['pet-size']] || SIZE_PRESETS.medium;
    if (host.resize) {
      host.resize(preset.w, preset.h).then(function (b) {
        if (b && typeof b.x === 'number') { winX = b.x; winY = b.y; }
      }).catch(function () {});
    }
  }

  function updateBadge() {
    if (settings['pet-badge'] === false || currentStatus === 'idle') {
      badge.classList.remove('show');
      return;
    }
    var map = lang === 'en' ? STATUS_TEXT_EN : STATUS_TEXT_ZH;
    var label = map[currentStatus] || '';
    if (!label) {
      badge.classList.remove('show');
      return;
    }
    badge.dataset.status = currentStatus;
    badge.textContent = label;
    badge.classList.add('show');
  }

  function statusToAnim(st) {
    if (st === 'awaiting') return 'waiting';
    if (st === 'error') return 'failed';
    if (st === 'running') return 'working';
    if (st === 'completed') return 'review';
    return 'idle';
  }

  function handleSessions(list) {
    sessions = Array.isArray(list) ? list : [];
    var sorted = sessions.slice().sort(function (a, b) {
      var ra = STATUS_RANK.indexOf(a.status);
      var rb = STATUS_RANK.indexOf(b.status);
      return (ra < 0 ? 99 : ra) - (rb < 0 ? 99 : rb);
    });
    topSession = sorted[0] || null;
    currentStatus = topSession ? topSession.status : 'idle';
    if (!oneShot && !isDragging) {
      var next = statusToAnim(currentStatus);
      if (next !== animName) {
        animName = next;
        animFrame = 0;
        animAcc = 0;
      }
    }
    updateBadge();
  }

  function triggerOneShot(name) {
    oneShot = { name: name, frame: 0, acc: 0 };
  }

  function getDrawRect() {
    var w = window.innerWidth;
    var h = window.innerHeight;
    var topPad = 24;
    var availH = Math.max(40, h - topPad);
    var scale = Math.min(w / CELL_W, availH / CELL_H);
    var dw = CELL_W * scale;
    var dh = CELL_H * scale;
    return { x: (w - dw) / 2, y: h - dh, w: dw, h: dh };
  }

  function isPointOverSprite(clientX, clientY) {
    if (!sheetReady) return false;
    var r = getDrawRect();
    if (clientX < r.x || clientX > r.x + r.w || clientY < r.y || clientY > r.y + r.h) return false;
    var sx = Math.floor(((clientX - r.x) / r.w) * CELL_W);
    var sy = Math.floor(((clientY - r.y) / r.h) * CELL_H);
    sx = Math.max(0, Math.min(CELL_W - 1, sx));
    sy = Math.max(0, Math.min(CELL_H - 1, sy));
    hitCtx.clearRect(0, 0, CELL_W, CELL_H);
    hitCtx.drawImage(
      sheet,
      currentDrawCell.col * CELL_W, currentDrawCell.row * CELL_H, CELL_W, CELL_H,
      0, 0, CELL_W, CELL_H
    );
    var alpha = hitCtx.getImageData(sx, sy, 1, 1).data[3];
    return alpha > 16;
  }

  function setCT(on) {
    if (clickThrough === on) return;
    clickThrough = on;
    if (host.setClickThrough) host.setClickThrough(on).catch(function () {});
  }

  function updateGaze(clientX, clientY) {
    if (settings['pet-gaze'] === false || currentStatus !== 'idle' || isDragging || oneShot) {
      gazeActive = false;
      return;
    }
    var cx = window.innerWidth / 2;
    var cy = window.innerHeight * 0.48;
    var dx = clientX - cx;
    var dy = clientY - cy;
    var dist = Math.hypot(dx, dy);
    if (dist < 18) {
      gazeActive = false;
      return;
    }
    gazeActive = true;
    gazeLastMove = performance.now();
    gazeRow = dx >= 0 ? 9 : 10;
    // Map vertical angle [-90..+90 deg] into 8 frames (0..7)
    var angle = Math.atan2(dy, Math.abs(dx)); // -pi/2 .. +pi/2
    var norm = (angle + Math.PI / 2) / Math.PI;
    gazeCol = Math.max(0, Math.min(7, Math.floor(norm * 8)));
  }

  function tick(now) {
    var dt = Math.min(0.1, (now - lastTime) / 1000);
    lastTime = now;
    syncCanvasSize();

    var drawRow = 0;
    var drawCol = 0;

    if (reducedMotion) {
      var specR = ANIMS[statusToAnim(currentStatus)] || ANIMS.idle;
      drawRow = specR.row;
      drawCol = 0;
    } else if (isDragging && dragMoved) {
      var dragSpec = dragDir < 0 ? ANIMS.runLeft : ANIMS.runRight;
      animAcc += dt;
      if (animAcc >= 1 / dragSpec.fps) {
        animAcc = 0;
        animFrame = (animFrame + 1) % dragSpec.frames;
      }
      drawRow = dragSpec.row;
      drawCol = animFrame;
    } else if (oneShot) {
      var osSpec = ANIMS[oneShot.name];
      oneShot.acc += dt;
      if (oneShot.acc >= 1 / osSpec.fps) {
        oneShot.acc = 0;
        oneShot.frame += 1;
        if (oneShot.frame >= osSpec.frames) {
          oneShot = null;
        }
      }
      if (oneShot) {
        drawRow = osSpec.row;
        drawCol = Math.min(osSpec.frames - 1, oneShot.frame);
      }
    } else if (gazeActive && currentStatus === 'idle' && (now - gazeLastMove < 2200)) {
      drawRow = gazeRow;
      drawCol = gazeCol;
    } else {
      gazeActive = false;
      var spec = ANIMS[animName] || ANIMS.idle;
      animAcc += dt;
      if (animAcc >= 1 / spec.fps) {
        animAcc = 0;
        animFrame = (animFrame + 1) % spec.frames;
      }
      drawRow = spec.row;
      drawCol = animFrame;
    }

    currentDrawCell.row = drawRow;
    currentDrawCell.col = drawCol;

    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    if (sheetReady) {
      var r = getDrawRect();
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(
        sheet,
        drawCol * CELL_W, drawRow * CELL_H, CELL_W, CELL_H,
        r.x, r.y, r.w, r.h
      );
    }
    requestAnimationFrame(tick);
  }

  document.addEventListener('mousemove', function (e) {
    if (isDragging) {
      var dx = e.screenX - dragStartScreenX;
      var dy = e.screenY - dragStartScreenY;
      if (Math.hypot(dx, dy) > 4) {
        dragMoved = true;
        if (Math.abs(dx) > 1) dragDir = dx;
        if (host.moveTo) {
          host.moveTo(Math.round(winX + dx), Math.round(winY + dy)).catch(function () {});
        }
      }
      return;
    }
    var over = isPointOverSprite(e.clientX, e.clientY);
    setCT(!over);
    updateGaze(e.clientX, e.clientY);
  });

  canvas.addEventListener('mousedown', function (e) {
    if (e.button !== 0) return;
    if (!isPointOverSprite(e.clientX, e.clientY)) return;
    isDragging = true;
    dragMoved = false;
    dragStartScreenX = e.screenX;
    dragStartScreenY = e.screenY;
    canvas.classList.add('dragging');
    // Sync current bounds via no-op resize/move reading if available
    if (host.moveTo && typeof window.screenX === 'number') {
      winX = window.screenX;
      winY = window.screenY;
    }
  });

  window.addEventListener('mouseup', function (e) {
    if (!isDragging) return;
    isDragging = false;
    canvas.classList.remove('dragging');
    if (dragMoved && host.moveTo) {
      var dx = e.screenX - dragStartScreenX;
      var dy = e.screenY - dragStartScreenY;
      host.moveTo(Math.round(winX + dx), Math.round(winY + dy)).then(function (b) {
        if (b && typeof b.x === 'number') { winX = b.x; winY = b.y; }
      }).catch(function () {});
    }
  });

  canvas.addEventListener('click', function (e) {
    if (dragMoved) return;
    if (!isPointOverSprite(e.clientX, e.clientY)) return;
    triggerOneShot('waving');
    if (topSession && currentStatus !== 'idle' && host.openSession) {
      host.openSession(topSession.sessionId).catch(function () {});
    } else if (host.openMainWindow) {
      host.openMainWindow().catch(function () {});
    }
  });

  canvas.addEventListener('dblclick', function (e) {
    if (!isPointOverSprite(e.clientX, e.clientY)) return;
    triggerOneShot('jumping');
  });

  canvas.addEventListener('contextmenu', function (e) {
    e.preventDefault();
    if (!host.showMenu) return;
    var items = [
      { id: 'wave',     label: lang === 'en' ? 'Wave hello' : '打个招呼 👋' },
      { id: 'jump',     label: lang === 'en' ? 'Happy jump' : '开心跳一跳 ✨' },
      { id: 'open',     label: lang === 'en' ? 'Open MiniMax Code' : '打开主窗口' },
      { id: 'size-s',   label: lang === 'en' ? 'Size: Small (180)' : '尺寸：小巧 (180)' },
      { id: 'size-m',   label: lang === 'en' ? 'Size: Medium (220)' : '尺寸：标准 (220)' },
      { id: 'size-l',   label: lang === 'en' ? 'Size: Large (268)' : '尺寸：大号 (268)' },
      { id: 'settings', label: lang === 'en' ? 'Plugin settings' : '外观与桌宠设置' }
    ];
    if (topSession) {
      items.unshift({
        id: 'session',
        label: (lang === 'en' ? 'Jump to: ' : '直达会话：') + (topSession.title || topSession.status).slice(0, 22)
      });
    }
    host.showMenu(items).then(function (choice) {
      if (!choice) return;
      if (choice === 'wave') triggerOneShot('waving');
      else if (choice === 'jump') triggerOneShot('jumping');
      else if (choice === 'session' && topSession) host.openSession(topSession.sessionId).catch(function () {});
      else if (choice === 'open') host.openMainWindow().catch(function () {});
      else if (choice === 'size-s') { settings['pet-size'] = 'small'; applyWindowSize(); }
      else if (choice === 'size-m') { settings['pet-size'] = 'medium'; applyWindowSize(); }
      else if (choice === 'size-l') { settings['pet-size'] = 'large'; applyWindowSize(); }
      else if (choice === 'settings') host.openSettings().catch(function () {});
    }).catch(function () {});
  });

  function applyAppearance(a) {
    if (!a) return;
    lang = a.language === 'en' ? 'en' : 'zh';
    reducedMotion = Boolean(a.reducedMotion);
    updateBadge();
  }

  function applySettings(s) {
    if (s && typeof s === 'object') {
      for (var k in s) settings[k] = s[k];
    }
    applyWindowSize();
    updateBadge();
  }

  function previewHost() {
    var res = function (v) { return function () { return Promise.resolve(v); }; };
    return {
      getSettings: res({}),
      getAppearance: res({ mode: 'dark', themeId: null, reducedMotion: false, language: 'zh' }),
      onAppearanceChanged: function () { return function () {}; },
      getSessions: res([{ sessionId: 'demo', title: 'Demo task', status: 'idle' }]),
      onSessionsChanged: function () { return function () {}; },
      setClickThrough: res(undefined),
      moveTo: function (x, y) { return Promise.resolve({ x: x, y: y, width: 220, height: 240 }); },
      resize: function (w, h) { return Promise.resolve({ x: 0, y: 0, width: w, height: h }); },
      showMenu: res(null),
      openMainWindow: res(undefined),
      openSession: res(undefined),
      openSettings: res(undefined)
    };
  }

  sheet.onload = function () {
    sheetReady = true;
    requestAnimationFrame(tick);
  };
  sheet.src = 'spritesheet.png';

  setCT(true);
  host.onAppearanceChanged(applyAppearance);
  host.onSessionsChanged(handleSessions);
  Promise.all([
    host.getSettings().catch(function () { return null; }),
    host.getAppearance().catch(function () { return null; }),
    host.getSessions().catch(function () { return []; })
  ]).then(function (vals) {
    applySettings(vals[0]);
    applyAppearance(vals[1]);
    handleSessions(vals[2]);
  });
})();
