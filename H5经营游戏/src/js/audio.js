function ensureAudio() {
  if (app.audio.ctx) return;
  var AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  app.audio.ctx = new AudioCtx();
  app.audio.masterGain = app.audio.ctx.createGain();
  app.audio.masterGain.gain.value = 0.12;
  app.audio.masterGain.connect(app.audio.ctx.destination);
}

/* AI生成代码开始 - 音效播放系统（基于Web Audio API的多类型音效生成） */
function playTone(freq, durationMs, type, gain) {
  type = type || "sine";
  gain = gain || 0.2;
  ensureAudio();
  if (!app.audio.ctx || !app.audio.enabled) return;
  var ctx = app.audio.ctx;
  var o = ctx.createOscillator();
  var g = ctx.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.value = gain;
  o.connect(g);
  g.connect(app.audio.masterGain);
  var now = ctx.currentTime;
  g.gain.setValueAtTime(gain, now);
  g.gain.exponentialRampToValueAtTime(0.001, now + durationMs / 1000);
  o.start(now);
  o.stop(now + durationMs / 1000);
}

function playSfx(kind) {
  if (!app.audio.enabled) return;
  if (kind === "click") { playTone(520, 90, "triangle", 0.22); return; }
  if (kind === "settle") { playTone(420, 110, "square", 0.24); setTimeout(function() { playTone(580, 120, "triangle", 0.2); }, 90); return; }
  if (kind === "win") { playTone(660, 110, "triangle", 0.25); setTimeout(function() { playTone(840, 130, "triangle", 0.22); }, 100); return; }
  if (kind === "warn") { playTone(240, 170, "sawtooth", 0.2); return; }
  if (kind === "event") { playTone(740, 70, "sine", 0.18); setTimeout(function() { playTone(880, 80, "sine", 0.15); }, 75); return; }
  if (kind === "good") { playTone(600, 100, "triangle", 0.2); setTimeout(function() { playTone(720, 100, "triangle", 0.18); }, 90); return; }
  if (kind === "fail") { playTone(200, 200, "sawtooth", 0.2); return; }
}
/* AI生成代码结束 */

/* AI生成代码开始 - 背景音乐循环播放与音效开关控制 */
function startBgm() {
  ensureAudio();
  if (!app.audio.ctx || app.audio.bgmTimer) return;
  var seq = [392, 440, 523, 440, 392, 349, 392, 523];
  app.audio.bgmTimer = setInterval(function() {
    if (!app.audio.enabled || !app.audio.bgmOn) return;
    var n = seq[app.audio.bgmIndex % seq.length];
    app.audio.bgmIndex += 1;
    playTone(n, 280, "sine", 0.08);
  }, 320);
}

function stopBgm() {
  if (app.audio.bgmTimer) {
    clearInterval(app.audio.bgmTimer);
    app.audio.bgmTimer = null;
  }
}

function toggleAudio() {
  ensureAudio();
  if (app.audio.ctx && app.audio.ctx.state === "suspended") app.audio.ctx.resume();
  app.audio.enabled = !app.audio.enabled;
  app.audio.bgmOn = app.audio.enabled;
  var btn = document.getElementById("audio-toggle");
  btn.textContent = app.audio.enabled ? "🔊 音效开" : "🔈 音效关";
  if (app.audio.enabled) {
    playSfx("click");
    startBgm();
  } else {
    stopBgm();
  }
}
/* AI生成代码结束 */
