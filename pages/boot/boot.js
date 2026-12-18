// MiniMax-niang Deep-Sea Songstress startup animation (MIT, by @甶丶).
// Talks to MiniMax Code strictly via window.mcodeAppearance.
(function () {
  'use strict';
  var host = window.mcodeAppearance || previewHost();
  var clip = document.getElementById('clip');
  var poster = document.getElementById('poster');
  var veil = document.getElementById('veil');
  var bar = document.getElementById('bar');
  var progress = document.getElementById('progress');
  var hint = document.getElementById('hint');

  var settings = {
    sound: true,
    ending: 'dissolve',
    'fade-ms': 800,
    'click-to-skip': true,
    'show-progress': true
  };
  var ready = false;
  var finished = false;
  var leaving = false;
  var reducedMotion = false;
  var startup = 0;
  var STALL_MS = 4000;

  function fadeMs() {
    var value = Number(settings['fade-ms']);
    return Number.isFinite(value) ? Math.min(3000, Math.max(200, value)) : 800;
  }

  function playback() {
    if (finished || leaving) return 1;
    if (!clip.duration) return 0;
    var end = settings.ending === 'after' ? clip.duration : clip.duration - fadeMs() / 1000;
    return end > 0 ? Math.min(1, clip.currentTime / end) : 1;
  }

  function renderProgress() {
    var value = leaving ? 1 : Math.min(startup, playback());
    bar.style.width = Math.round(value * 100) + '%';
  }

  function leave() {
    if (leaving) return;
    leaving = true;
    renderProgress();
    var ms = reducedMotion ? 0 : fadeMs();
    document.body.style.setProperty('--fade-ms', ms + 'ms');
    document.body.classList.add('leaving');
    var startVol = clip.volume;
    var began = performance.now();
    function step(now) {
      var t = ms ? Math.min(1, (now - began) / ms) : 1;
      clip.volume = Math.max(0, startVol * (1 - t));
      if (t < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
    setTimeout(function () {
      host.dismiss().catch(function () {});
    }, ms);
  }

  function maybeLeave() {
    if (ready && finished) leave();
  }

  function finishVideo() {
    if (finished) return;
    finished = true;
    renderProgress();
    maybeLeave();
  }

  function revealStage() {
    requestAnimationFrame(function () {
      veil.classList.add('revealed');
    });
  }

  function playClip() {
    clip.muted = !settings.sound;
    var started = false;
    var stall = setTimeout(function () {
      if (!started) finishVideo();
    }, STALL_MS);

    clip.addEventListener('playing', function () {
      started = true;
      clearTimeout(stall);
      clip.classList.add('playing');
      revealStage();
    });
    clip.addEventListener('ended', function () {
      if (clip.duration) clip.currentTime = clip.duration;
      finishVideo();
    });
    clip.addEventListener('error', function () {
      clearTimeout(stall);
      revealStage();
      finishVideo();
    });
    clip.addEventListener('timeupdate', function () {
      renderProgress();
      if (settings.ending === 'after' || !ready || leaving || !clip.duration) return;
      if (clip.duration - clip.currentTime <= fadeMs() / 1000) {
        finished = true;
        leave();
      }
    });

    var attempt = clip.play();
    if (attempt && attempt.catch) {
      attempt.catch(function () {
        clip.muted = true;
        clip.play().catch(function () {
          clearTimeout(stall);
          revealStage();
          finishVideo();
        });
      });
    }
  }

  function applySettings(next) {
    if (next && typeof next === 'object') {
      for (var key in next) settings[key] = next[key];
    }
    progress.classList.toggle('hidden', settings['show-progress'] === false);
  }

  function applyLanguage(language) {
    var skip = settings['click-to-skip'] !== false;
    hint.textContent =
      language === 'en'
        ? (skip ? 'Click or press Esc to skip' : 'Press Esc to skip')
        : (skip ? '点击画面或按 Esc 跳过' : '按 Esc 跳过');
  }

  function start(appearance) {
    reducedMotion = Boolean(appearance && appearance.reducedMotion);
    applyLanguage(appearance && appearance.language);
    if (reducedMotion) {
      poster.src = 'media/end.jpg';
      clip.remove();
      revealStage();
      finishVideo();
      return;
    }
    playClip();
  }

  host.onProgress(function (p) {
    if (p && typeof p.value === 'number') {
      startup = Math.max(0, Math.min(1, p.value));
      renderProgress();
    }
  });
  host.onReady(function () {
    ready = true;
    startup = 1;
    renderProgress();
    maybeLeave();
  });
  document.addEventListener('click', function () {
    if (settings['click-to-skip'] === false) return;
    finished = true;
    renderProgress();
    maybeLeave();
  });

  function previewHost() {
    var readyCbs = [];
    var progCbs = [];
    var began = Date.now();
    var timer = setInterval(function () {
      var v = Math.min(1, (Date.now() - began) / 5000);
      progCbs.forEach(function (cb) { cb({ stage: v < 1 ? 'starting' : 'ready', value: v }); });
      if (v >= 1) {
        clearInterval(timer);
        readyCbs.forEach(function (cb) { cb(); });
      }
    }, 200);
    var res = function (val) { return function () { return Promise.resolve(val); }; };
    return {
      getSettings: res({}),
      getAppearance: res({ mode: 'dark', themeId: null, reducedMotion: false, language: 'zh' }),
      onAppearanceChanged: function () { return function () {}; },
      onProgress: function (cb) { progCbs.push(cb); return function () {}; },
      onReady: function (cb) { readyCbs.push(cb); return function () {}; },
      dismiss: function () {
        setTimeout(function () { location.reload(); }, 1500);
        return Promise.resolve();
      }
    };
  }

  Promise.all([
    host.getSettings().catch(function () { return null; }),
    host.getAppearance().catch(function () { return null; })
  ]).then(function (values) {
    applySettings(values[0]);
    start(values[1]);
  });
})();
