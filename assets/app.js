"use strict";
/* 洛水韩语主程序（v1.21 起拆为独立文件 assets/app.js，
   依赖 assets/data.js 先加载的词库数据；v1.23 修复安卓 App 里
   背景音乐播不出：file:// 页面 fetch 本地音乐会被 WebView 拦，
   内置曲目在 App 里改走 <audio> 元素直读本地文件） */
/* ---------- icons (inline SVG) ---------- */
var ICON_PATHS = {
  volume: '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" stroke="none"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/>',
  star: '<polygon points="12 2 15.1 8.6 22 9.3 16.7 14 18.2 21 12 17.3 5.8 21 7.3 14 2 9.3 8.9 8.6"/>',
  chevL: '<polyline points="15 18 9 12 15 6"/>',
  chevR: '<polyline points="9 18 15 12 9 6"/>',
  x: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
  check: '<polyline points="20 6 9 17 4 12"/>',
  search: '<circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.5" y2="16.5"/>',
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/>',
  book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V2H6.5A2.5 2.5 0 0 0 4 4.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
  gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1"/>',
  calendar: '<rect x="3" y="4.5" width="18" height="17" rx="2"/><line x1="3" y1="9.5" x2="21" y2="9.5"/><line x1="8" y1="2.5" x2="8" y2="6.5"/><line x1="16" y1="2.5" x2="16" y2="6.5"/>',
  flame: '<path d="M12 22c4.4 0 7-2.8 7-6.8 0-3-1.9-5.2-3.4-7C14.2 6.4 13 4.6 13 2c-3 2-4.6 4.4-4.7 7-.8-.6-1.4-1.4-1.8-2.5C5.6 8.2 5 10 5 12c0 5.5 3 10 7 10z"/>',
  trophy: '<path d="M8 21h8M12 17v4M7 4h10v6a5 5 0 0 1-10 0z"/><path d="M7 6H4a1 1 0 0 0-1 1c0 2.2 1.8 4 4 4M17 6h3a1 1 0 0 1 1 1c0 2.2-1.8 4-4 4"/>',
  layers: '<polygon points="12 2 22 8.5 12 15 2 8.5"/><polyline points="2 13 12 19.5 22 13"/>',
  archive: '<rect x="2.5" y="3.5" width="19" height="5" rx="1"/><path d="M4.5 8.5V20a1.5 1.5 0 0 0 1.5 1.5h12A1.5 1.5 0 0 0 19.5 20V8.5"/><line x1="9.5" y1="13" x2="14.5" y2="13"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.8"/><polyline points="21 15.5 16 10.5 5 21"/>',
  bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.7.5 1 1.2 1.1 2.1h4.8c.1-.9.4-1.6 1.1-2.1A6 6 0 0 0 12 3z"/>',
  keyboard: '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M6 14h.01M18 14h.01M9 14h6"/>',
  pen: '<path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z"/><path d="m15 5 4 4"/>',
  del: '<path d="M20 5H9L2.5 12 9 19h11a1.5 1.5 0 0 0 1.5-1.5v-11A1.5 1.5 0 0 0 20 5z"/><line x1="16.5" y1="9.5" x2="11.5" y2="14.5"/><line x1="11.5" y1="9.5" x2="16.5" y2="14.5"/>',
  eye: '<path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff: '<path d="M3 3l18 18"/><path d="M10.6 5.9A9.8 9.8 0 0 1 12 5.5c6.5 0 10 6.5 10 6.5a17.6 17.6 0 0 1-3.2 3.7M6.6 7.2C3.9 9 2 12 2 12s3.5 6.5 10 6.5c1.5 0 2.9-.3 4.1-.8"/>',
  undo: '<polyline points="9 14 4 9 9 4"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
  more: '<circle cx="5" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.6" fill="currentColor" stroke="none"/>',
  moreV: '<circle cx="12" cy="5" r="1.6" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="12" cy="19" r="1.6" fill="currentColor" stroke="none"/>',
  notebook: '<path d="M5 3h13a1 1 0 0 1 1 1v17a1 1 0 0 1-1 1H5z"/><path d="M5 3v19"/><path d="m13.5 15.5 4.2-4.2a1.6 1.6 0 0 0-2.3-2.3l-4.2 4.2-.6 2.9z"/>',
  shift: '<polygon points="12 3 21 12.5 15.5 12.5 15.5 21 8.5 21 8.5 12.5 3 12.5"/>',
  refresh: '<polyline points="23 4 23 10 17 10"/><path d="M20.5 15a9 9 0 1 1-2.1-9.4L23 10"/>',
  download: '<path d="M12 3v12"/><polyline points="6.5 10 12 15.5 17.5 10"/><path d="M4 19.5h16"/>',
  upload: '<path d="M12 16V4"/><polyline points="6.5 9 12 3.5 17.5 9"/><path d="M4 19.5h16"/>',
  trash: '<path d="M4 7h16"/><path d="M9.5 7V4.5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1V7"/><path d="M6 7l1 13a1.5 1.5 0 0 0 1.5 1.4h7A1.5 1.5 0 0 0 17 20l1-13"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/>',
  message: '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>',
  heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21.2l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8z"/>',
  user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  play: '<polygon points="6 3.5 20 12 6 20.5" fill="currentColor" stroke="none"/>',
  pause: '<rect x="6" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none"/><rect x="14" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none"/>',
  prev: '<polygon points="19 5 9 12 19 19" fill="currentColor" stroke="none"/><line x1="5" y1="5" x2="5" y2="19"/>',
  next: '<polygon points="5 5 15 12 5 19" fill="currentColor" stroke="none"/><line x1="19" y1="5" x2="19" y2="19"/>',
  plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
  send: '<line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>',
  gift: '<rect x="3" y="8" width="18" height="4"/><path d="M12 8v13"/><path d="M5 12v9h14v-9"/><path d="M12 8a3 3 0 1 1 3-3c0 2-3 3-3 3z"/><path d="M12 8a3 3 0 1 0-3-3c0 2 3 3 3 3z"/>'
};
var iconCache = {};
function icon(name, size, filled) {
  var key = name + "|" + (size || 20) + "|" + (filled ? 1 : 0);
  if (iconCache[key]) return iconCache[key];
  var out = '<svg width="' + (size || 20) + '" height="' + (size || 20) + '" viewBox="0 0 24 24" fill="' +
    (filled ? "currentColor" : "none") + '" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    ICON_PATHS[name] + "</svg>";
  iconCache[key] = out;
  return out;
}
var ESC_MAP = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return ESC_MAP[c]; });
}
function keyChip(k) { return '<span class="keychip">' + esc(k) + "</span>"; }

/* ---------- dates / SRS ---------- */
function todayStr(offsetDays) {
  var d = new Date();
  d.setDate(d.getDate() + (offsetDays || 0));
  var mm = String(d.getMonth() + 1).padStart(2, "0");
  var dd = String(d.getDate()).padStart(2, "0");
  return d.getFullYear() + "-" + mm + "-" + dd;
}
function addDays(day, n) {
  var p = day.split("-").map(Number);
  var d = new Date(p[0], p[1] - 1, p[2] + n);
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}
var INTERVALS = [0, 1, 3, 7, 30];
var MAX_STAGE = INTERVALS.length - 1;
function reviewTimingLabel(nextReview, today, justScheduled) {
  if (!nextReview) return null;
  var diff = Math.round((Date.parse(nextReview + "T00:00:00Z") - Date.parse(today + "T00:00:00Z")) / 86400000);
  if (diff <= 0) return justScheduled ? "已加入今日复习库" : "今日待复习";
  if (diff === 1) return "明天复习";
  if (diff === 30) return "一个月后复习";
  return diff + "天后复习";
}
function streakDays(studyDays) {
  var d = new Date();
  function key(dt) {
    return dt.getFullYear() + "-" + String(dt.getMonth() + 1).padStart(2, "0") + "-" +
      String(dt.getDate()).padStart(2, "0");
  }
  if (!studyDays[key(d)]) d.setDate(d.getDate() - 1);
  var streak = 0;
  while (studyDays[key(d)]) { streak++; d.setDate(d.getDate() - 1); }
  return streak;
}

/* ---------- Korean pronunciation ----------
   单词、例句、搭配、语法例句全部是我们自己逐条生成的发音。
   单词 v1.29（2026-12-16）全部 775 词去 NAVER 词典核对标准
   发音后重新跑了一遍，在 ko-new18-*.mp3 按课打包（索引
   ko-new-review.js，redo18.naver 逐词标了读作和来源）；
   例句/搭配/语法例句是 v1.27 逐条生成的那套，在
   ko-ex-<课>-<包>.mp3 按课打包（索引 ko-ex-audio.js），
   同一个声音、同一套处理。以后每个读音先去 NAVER 核对再
   生成（用户 2026-12-16 定）。老师/教材原音和旧录音已整套
   移除，不再回退到别人的语音，也不用系统语音包。播放走
   Web Audio 解码后按时间点切段，慢速保音高拉伸；file://
   （安卓 App）fetch 读不了本地 mp3 时退到 <audio> 元素直读
   同一切段。 */
var speakSeq = 0;
var pendingSpeak = null;   // autoplay blocked by the browser; replay on next tap
var queuedSpeak = null;    // example sentence waiting for the word clip to end
var clipPlayingUntil = 0;
var autoplayWarned = false;
var audioCtx = null, currentSource = null;
var htmlAudioEl = null, htmlStopTimer = null;
function delayedNotice(msg) { setTimeout(function () { notice(msg); }, 0); }
function ensureAudioCtx() {
  if (audioCtx) return audioCtx;
  var AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  try { audioCtx = new AC(); } catch (e) { audioCtx = null; }
  return audioCtx;
}
/* 答错震动：答错/拼错/听写错都走 playFx(false)，在这里统一震。
   与答题音效开关互相独立（关音效照样震）；设置「答错震动」可关。
   安卓浏览器/APK 支持 navigator.vibrate（APK 壳需 VIBRATE 权限），
   iPhone 网页版没有这个接口，静默跳过。 */
function vibrateWrong() {
  try {
    if (typeof settings === "function" && settings().vibrateOnWrong === false) return;
    if (navigator && typeof navigator.vibrate === "function") {
      navigator.vibrate([70, 40, 70]);
    }
  } catch (e) { /* 震不了不影响答题 */ }
}
/* 答题提示音：WebAudio 合成，不依赖外部文件；音量压低，不盖过单词发音 */
function playFx(correct) {
  try { petReact(correct); } catch (e) { /* 宠物反应失败不影响答题 */ }
  if (!correct) vibrateWrong();
  try {
    if (typeof settings === "function" && settings().soundFx === false) return;
    var ctx = ensureAudioCtx();
    if (!ctx) return;
    if (ctx.state === "suspended") ctx.resume();
    var t = ctx.currentTime;
    function tone(freq, at, dur, peak, type) {
      var osc = ctx.createOscillator(), g = ctx.createGain();
      osc.type = type || "sine";
      osc.frequency.setValueAtTime(freq, at);
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(peak, at + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
      osc.connect(g); g.connect(ctx.destination);
      osc.start(at); osc.stop(at + dur + 0.02);
    }
    if (correct) {
      /* 4号「风铃」：sine 三音，间隔 0.06s，衰减约 0.7s */
      tone(1567.98, t, 0.7, 0.18);
      tone(2093, t + 0.06, 0.7, 0.18);
      tone(2637, t + 0.12, 0.7, 0.18);
    } else {
      tone(196, t, 0.2, 0.07, "triangle");  /* G3 低沉短音 */
    }
  } catch (e) { /* 音效失败不影响答题 */ }
}
/* ---------- 背景音乐 ----------
   内置 12 首真人演奏纯音乐（见 BGM_TRACKS 出处授权）+ 10 个系统合成
   白噪音环境音（雨声/海浪/溪流等，60 秒无缝循环）+ 用户导入的
   本地音乐（IndexedDB 存本机，不上传）共用一条播放列表：
   单曲循环 / 自然切换（播完自动下一首，列表循环）、响度可调、
   上一首/下一首。浏览器不让自动播放，第一次点按后才开始；
   读单词发音时自动压低音量，读完恢复。
   内置曲目分两条路（v1.23 修）：网站/iPhone（http/https）走 WebAudio
   解码播放，先把字节取出来 decodeAudioData 成 AudioBuffer 再播，
   只缓存当前一首的解码结果控制内存，暂停记住位置、切歌重新解码；
   安卓 App 里页面是 file:///android_asset/ 本地文件，WebView 默认
   不许 file:// 页面 fetch/XHR 读本地文件（allowFileAccessFromFileURLs
   没开），v1.21 拆多文件后曲目从内嵌 data URI 变成相对路径文件，
   fetch 全被拦、12 首逐首判失败切下一首，最后弹「背景音乐没能
   播放，先停下了」。所以 file:// 下内置曲目直接用 <audio> 元素
   读本地文件播（和图片一样是子资源加载，不受 fetch 限制，APK 里
   mp3 是未压缩存放、能正常读）；fetch 读字节失败时也退到元素直读，
   不再直接判失败。单文件离线版曲目是内嵌大 data URI，仍走解码
   （大 data URI 塞 <audio> 在安卓 WebView 解不开）。导入的本地音乐
   本来就是 Blob URL 且文件可能很大，继续用 <audio> 元素播。 */
var BGM = { audio: null, imported: [], importedLoaded: false,
  playingId: "", elementId: "", wantPlay: false, duck: 1, duckTimer: null,
  fadeTimer: null, resumeOnVisible: false, importing: false, errCount: 0,
  source: null, gain: null, buffer: null, bufferId: "", offset: 0, decodeTried: "",
  startedAt: 0, playing: false, loading: "", seq: 0, blobUrl: "",
  selfTest: "", selfTesting: false };
function bgmPlaylist() {
  return BGM_TRACKS.map(function (t) { return t.id; })
    .concat(BGM.imported.map(function (t) { return "imported:" + t.id; }));
}
function bgmTrackInfo(id) {
  var builtin = BGM_TRACKS.filter(function (t) { return t.id === id; })[0];
  if (builtin) {
    /* 曲目行只留曲风说明；逐首署名/授权收进下面默认折叠的
       「音乐授权」里，不在列表里逐首公示（2026-12-16 用户定）。 */
    return { id: builtin.id, title: builtin.title, src: builtin.src, imported: false,
      sub: builtin.desc };
  }
  if (typeof id === "string" && id.indexOf("imported:") === 0) {
    var found = BGM.imported.filter(function (t) { return "imported:" + t.id === id; })[0];
    if (found) {
      return { id: id, title: found.name, src: found.url, blob: found.blob || null, imported: true,
        sub: (found.session ? "我导入的音乐 · 本次打开可播（没能存进本机）"
                            : "我导入的音乐 · 存在本机") +
          (found.size ? " · " + bgmSizeLabel(found.size) : "") };
    }
  }
  return null;
}
function bgmSizeLabel(bytes) {
  if (!bytes) return "";
  return bytes >= 1048576 ? (bytes / 1048576).toFixed(1) + " MB"
    : Math.max(1, Math.round(bytes / 1024)) + " KB";
}
function bgmCurrentId() {
  var id = settings().bgmTrack;
  return bgmTrackInfo(id) ? id : BGM_TRACKS[0].id;
}
function bgmIsPlaying() {
  return !!(BGM.playing ||
    (BGM.audio && BGM.elementId && !BGM.audio.paused && !BGM.audio.ended));
}
function bgmRenderSettings() {
  if (UI.view === "settings" && !UI.session) render();
}
function bgmTargetVolume() {
  var v = Math.min(1, Math.max(0, Number(settings().bgmVolume) || 0));
  return Math.min(1, v * BGM.duck);
}
/* 响度只作用在背景音乐自己的增益/元素上；韩语发音走独立路径，
   音量恒为 1，不受这个滑杆影响。压低/恢复用短斜坡免得突兀。 */
function bgmApplyVolume() {
  var target = bgmTargetVolume();
  if (BGM.gain && audioCtx) {
    var t = audioCtx.currentTime;
    try {
      BGM.gain.gain.cancelScheduledValues(t);
      BGM.gain.gain.setValueAtTime(BGM.gain.gain.value, t);
      BGM.gain.gain.linearRampToValueAtTime(target, t + 0.15);
    } catch (e) { BGM.gain.gain.value = target; }
  }
  if (BGM.audio) BGM.audio.volume = target;
}
function bgmGainNode(ctx) {
  if (!BGM.gain) {
    BGM.gain = ctx.createGain();
    BGM.gain.gain.value = bgmTargetVolume();
    BGM.gain.connect(ctx.destination);
  }
  return BGM.gain;
}
function bgmStopSource(saveOffset) {
  if (!BGM.source) { BGM.playing = false; return; }
  if (saveOffset && BGM.buffer && audioCtx && BGM.buffer.duration > 0) {
    BGM.offset = (BGM.offset + audioCtx.currentTime - BGM.startedAt) %
      BGM.buffer.duration;
  }
  var src = BGM.source;
  BGM.source = null;
  BGM.playing = false;
  try { src.onended = null; src.stop(); } catch (e) {}
  try { src.disconnect(); } catch (e) {}
}
function bgmStopElement() {
  BGM.elementId = "";
  if (BGM.fadeTimer) { clearInterval(BGM.fadeTimer); BGM.fadeTimer = null; }
  if (BGM.audio) {
    try { BGM.audio.pause(); } catch (e) {}
    BGM.audio.removeAttribute("src");
    try { BGM.audio.load(); } catch (e) {}
  }
  if (BGM.blobUrl) { URL.revokeObjectURL(BGM.blobUrl); BGM.blobUrl = ""; }
}
function bgmStopAll() {
  BGM.seq++;
  BGM.loading = "";
  BGM.wantPlay = false;
  bgmStopSource(false);
  bgmStopElement();
  BGM.playingId = "";
  BGM.offset = 0;
}
function bgmFail(id) {
  BGM.playing = false;
  BGM.loading = "";
  BGM.errCount = (BGM.errCount || 0) + 1;
  if (BGM.errCount > bgmPlaylist().length) {
    BGM.wantPlay = false;
    notice("背景音乐没能播放，先停下了。换一首试试。");
    bgmRenderSettings();
    return;
  }
  var info = bgmTrackInfo(id);
  notice("《" + (info ? info.title : "背景音乐") + "》没能播放，已切到下一首。");
  if (settings().bgmOn) bgmStep(1, true);
  else bgmRenderSettings();
}
function bgmAudioEl() {
  if (BGM.audio) return BGM.audio;
  var a = new Audio();
  a.preload = "auto";
  a.addEventListener("ended", function () {
    if (!BGM.elementId || BGM.elementId !== BGM.playingId) return;
    if (!settings().bgmOn || !BGM.wantPlay) return;
    if (settings().bgmMode === "loop") {
      a.currentTime = 0;
      a.play().catch(function () {});
    } else {
      bgmStep(1, true);
    }
  });
  a.addEventListener("playing", function () {
    BGM.errCount = 0;
    bgmRenderSettings();
  });
  a.addEventListener("error", function () {
    if (!BGM.elementId || BGM.elementId !== BGM.playingId || !a.src) return;
    var id = BGM.elementId;
    BGM.elementId = "";
    /* 导入的歌 <audio> 元素播不开（安卓 WebView 对某些编码/Blob URL
       会直接报错）时，先改走和内置曲目一样的解码播放，别直接跳下一首 */
    var info = bgmTrackInfo(id);
    if (info && info.imported && BGM.decodeTried !== id) {
      BGM.decodeTried = id;
      bgmPlayImportedDecoded(info);
      return;
    }
    bgmFail(id);
  });
  BGM.audio = a;
  return a;
}
function bgmFadeTo(target, ms, done) {
  var a = bgmAudioEl();
  if (BGM.fadeTimer) clearInterval(BGM.fadeTimer);
  var start = a.volume, t0 = Date.now();
  BGM.fadeTimer = setInterval(function () {
    var k = Math.min(1, (Date.now() - t0) / ms);
    a.volume = start + (target - start) * k;
    if (k >= 1) {
      clearInterval(BGM.fadeTimer);
      BGM.fadeTimer = null;
      if (done) done();
    }
  }, 40);
}
function bgmPlayElement(info, src, fadeIn) {
  bgmStopSource(false);
  BGM.buffer = null;
  BGM.bufferId = "";
  BGM.offset = 0;
  var a = bgmAudioEl();
  /* a.src 读回来是绝对地址，相对路径 src 要先解析再比，
     不然每次暂停再播都重设 src、从头放 */
  var absSrc = src;
  try { absSrc = new URL(src, window.location.href).href; } catch (e) {}
  if (BGM.elementId !== info.id || a.src !== absSrc) {
    BGM.elementId = info.id;
    a.src = src;
  }
  bgmApplyVolume();
  function onPlayFail(err) {
    if (err && err.name === "NotAllowedError") return; /* 等第一次点按 */
    if (BGM.playingId !== info.id || !BGM.wantPlay) return; /* 已切歌/暂停 */
    if (info.imported && BGM.decodeTried !== info.id) {
      BGM.decodeTried = info.id;
      BGM.elementId = "";
      bgmPlayImportedDecoded(info);
      return;
    }
    /* 内置曲目元素也播不开才算真失败；先清 elementId 防 error 事件
       再触发一次 bgmFail 重复切歌 */
    if (BGM.elementId === info.id) {
      BGM.elementId = "";
      bgmFail(info.id);
    }
  }
  if (fadeIn) {
    var target = a.volume;
    a.volume = 0;
    a.play().then(function () { bgmFadeTo(target, 700); }).catch(onPlayFail);
  } else {
    a.play().catch(onPlayFail);
  }
}
function bgmFetchBytes(src) {
  if (src.indexOf("data:") === 0) {
    /* offline file / APK: let the browser decode base64 natively instead
       of a ~1 MB charCodeAt loop on the main thread; manual loop is the
       fallback for WebViews whose fetch refuses data: URIs */
    try {
      return fetch(src).then(function (r) { return r.arrayBuffer(); })
        .catch(function () { return dataUriToArrayBuffer(src); });
    } catch (e) {
      return Promise.resolve().then(function () { return dataUriToArrayBuffer(src); });
    }
  }
  return fetch(src).then(function (r) {
    if (!r.ok) throw new Error(src);
    return r.arrayBuffer();
  });
}
function bgmDecode(ctx, bytes) {
  return new Promise(function (resolve, reject) {
    var p;
    try { p = ctx.decodeAudioData(bytes.slice(0), resolve, reject); }
    catch (e) { reject(e); return; }
    if (p && p.then) p.then(resolve, reject);
  });
}
function bgmStartBuffer(id, fadeIn) {
  var ctx = ensureAudioCtx();
  if (!ctx || !BGM.buffer || BGM.bufferId !== id) return false;
  if (document.visibilityState === "hidden") {
    /* 切后台期间解码完不偷偷出声，回来再接着播 */
    BGM.resumeOnShow = true;
    BGM.playing = false;
    BGM.loading = "";
    return true;
  }
  bgmStopElement();
  bgmStopSource(false);
  if (ctx.state === "suspended" && ctx.resume) ctx.resume().catch(function () {});
  var src = ctx.createBufferSource();
  src.buffer = BGM.buffer;
  src.loop = settings().bgmMode === "loop";
  src.connect(bgmGainNode(ctx));
  src.onended = function () {
    if (BGM.source !== src) return;
    BGM.source = null;
    BGM.playing = false;
    BGM.offset = 0;
    if (!settings().bgmOn || !BGM.wantPlay) { bgmRenderSettings(); return; }
    if (settings().bgmMode === "loop") bgmPlay(id, true);
    else bgmStep(1, true);
  };
  BGM.offset = BGM.buffer.duration > 0 ? BGM.offset % BGM.buffer.duration : 0;
  BGM.startedAt = ctx.currentTime;
  BGM.source = src;
  var target = bgmTargetVolume();
  if (fadeIn) {
    var t = ctx.currentTime;
    BGM.gain.gain.cancelScheduledValues(t);
    BGM.gain.gain.setValueAtTime(0, t);
    BGM.gain.gain.linearRampToValueAtTime(target, t + 0.7);
  } else {
    bgmApplyVolume();
  }
  try { src.start(0, BGM.offset); } catch (e) { bgmFail(id); return false; }
  BGM.playing = true;
  BGM.loading = "";
  BGM.errCount = 0;
  bgmRenderSettings();
  return true;
}
/* 导入音乐的解码播放兜底：把 Blob 字节解码成 AudioBuffer 再播，
   和内置曲目同一条路；大文件解码占内存，只在元素播不开时用 */
function bgmPlayImportedDecoded(info) {
  var ctx = ensureAudioCtx();
  if (!ctx) { bgmFail(info.id); return; }
  if (ctx.state === "suspended" && ctx.resume) ctx.resume().catch(function () {});
  BGM.loading = info.id;
  bgmRenderSettings();
  var bytesPromise = info.blob && typeof info.blob.arrayBuffer === "function"
    ? info.blob.arrayBuffer() : bgmFetchBytes(info.src);
  bytesPromise.then(function (bytes) {
    return bgmDecode(ctx, bytes);
  }).then(function (buffer) {
    if (BGM.playingId !== info.id || !BGM.wantPlay) { BGM.loading = ""; return; }
    BGM.buffer = buffer;
    BGM.bufferId = info.id;
    BGM.offset = 0;
    if (!bgmStartBuffer(info.id, false)) bgmFail(info.id);
  }).catch(function () {
    if (BGM.playingId === info.id) bgmFail(info.id);
  });
}
function bgmPlay(id, fadeIn) {
  var info = bgmTrackInfo(id);
  if (!info) return;
  settings().bgmTrack = id;
  persist();
  BGM.wantPlay = true;
  var seq = ++BGM.seq;
  if (info.imported) {
    BGM.loading = "";
    if (BGM.playingId !== id) { BGM.offset = 0; BGM.decodeTried = ""; }
    BGM.playingId = id;
    if (BGM.buffer && BGM.bufferId === id && BGM.decodeTried === id) {
      if (!BGM.playing) bgmStartBuffer(id, fadeIn);
    } else {
      bgmStopSource(false);
      bgmPlayElement(info, info.src, fadeIn);
    }
    bgmRenderSettings();
    return;
  }
  if (BGM.playingId !== id) BGM.offset = 0;
  BGM.playingId = id;
  if (window.location.protocol === "file:" &&
      info.src.indexOf("data:") !== 0) {
    /* 安卓 App（file:///android_asset/）：fetch 读本地文件会被拦，
       直接让 <audio> 元素读本地 mp3；暂停再播同曲不重设 src，
       从刚才的位置接着放 */
    BGM.loading = "";
    bgmPlayElement(info, info.src, fadeIn);
    bgmRenderSettings();
    return;
  }
  if (BGM.buffer && BGM.bufferId === id) {
    BGM.loading = "";
    if (!BGM.playing) bgmStartBuffer(id, fadeIn);
    bgmRenderSettings();
    return;
  }
  bgmStopSource(false);
  bgmStopElement();
  BGM.offset = 0;
  BGM.loading = id;
  bgmRenderSettings();
  var ctx = ensureAudioCtx();
  if (!ctx) { bgmPlayElement(info, info.src, fadeIn); return; }
  if (ctx.state === "suspended" && ctx.resume) ctx.resume().catch(function () {});
  bgmFetchBytes(info.src).then(function (bytes) {
    if (seq !== BGM.seq) return null;
    return bgmDecode(ctx, bytes).then(function (buffer) {
      if (id === BGM.playingId) { BGM.buffer = buffer; BGM.bufferId = id; }
      if (seq !== BGM.seq || !BGM.wantPlay) { BGM.loading = ""; return; }
      bgmStartBuffer(id, fadeIn);
    }, function () {
      if (seq !== BGM.seq || !BGM.wantPlay) { BGM.loading = ""; return; }
      /* 解码不行就退到 Blob URL 元素播（同样不碰大 data URI） */
      try {
        if (BGM.blobUrl) URL.revokeObjectURL(BGM.blobUrl);
        BGM.blobUrl = URL.createObjectURL(new Blob([bytes], { type: "audio/mpeg" }));
        BGM.loading = "";
        bgmPlayElement(info, BGM.blobUrl, fadeIn);
        bgmRenderSettings();
      } catch (e) { bgmFail(id); }
    });
  }).catch(function () {
    if (seq !== BGM.seq || !BGM.wantPlay) return;
    /* 读字节失败（file:// 被拦、网络断等）不等于播不了：
       退到 <audio> 元素直读原文件，元素也报错才由 error 事件
       走 bgmFail 切下一首，不再 12 首逐首误判全灭 */
    BGM.loading = "";
    bgmPlayElement(info, info.src, fadeIn);
    bgmRenderSettings();
  });
}
function bgmPause() {
  BGM.wantPlay = false;
  BGM.seq++;
  BGM.loading = "";
  bgmStopSource(true);
  if (BGM.audio) BGM.audio.pause();
  bgmRenderSettings();
}
function bgmStep(dir, auto) {
  var list = bgmPlaylist();
  if (!list.length) return;
  var at = list.indexOf(bgmCurrentId());
  var next = list[(at + dir + list.length) % list.length];
  /* 立即切歌只淡入：等淡出定时器再切，切后台被节流时会卡住不切 */
  bgmPlay(next, true);
}
function bgmMaybeStart() {
  if (!settings().bgmOn || bgmIsPlaying() || BGM.loading) return;
  /* 当前是导入曲目但 IndexedDB 还没读完时先等读完再播 */
  if (String(settings().bgmTrack).indexOf("imported:") === 0 && !BGM.importedLoaded) return;
  bgmPlay(bgmCurrentId(), true);
}
function bgmApplyMode() {
  if (BGM.source) BGM.source.loop = settings().bgmMode === "loop";
}
function bgmDuck(on) {
  /* 读单词时音乐只剩约一成，明显让出发音；读完 clipEnded 还原 */
  BGM.duck = on ? 0.12 : 1;
  if (BGM.duckTimer) clearTimeout(BGM.duckTimer);
  if (on) {
    /* 发音结束事件不一定有（TTS），兜底 8 秒后恢复，长句也不中途抬起 */
    BGM.duckTimer = setTimeout(function () { BGM.duck = 1; bgmApplyVolume(); }, 8000);
  }
  bgmApplyVolume();
}
/* ---- 导入本地音乐：IndexedDB 存本机（刷新/重开都在，可删除） ---- */
function bgmDb() {
  return new Promise(function (resolve, reject) {
    if (!window.indexedDB) { reject(new Error("no-idb")); return; }
    var req = window.indexedDB.open("luoshui-bgm", 1);
    req.onupgradeneeded = function () {
      if (!req.result.objectStoreNames.contains("tracks")) {
        req.result.createObjectStore("tracks", { keyPath: "id" });
      }
    };
    req.onsuccess = function () { resolve(req.result); };
    req.onerror = function () { reject(req.error || new Error("idb")); };
    req.onblocked = function () { reject(new Error("idb-blocked")); };
  });
}
function bgmIdb(op) {
  return bgmDb().then(function (db) {
    return new Promise(function (resolve, reject) {
      var tx = db.transaction("tracks", op.readonly ? "readonly" : "readwrite");
      var store = tx.objectStore("tracks");
      var req = op.run(store);
      tx.oncomplete = function () { db.close(); resolve(req ? req.result : null); };
      tx.onerror = function () { db.close(); reject(tx.error || new Error("idb")); };
      tx.onabort = function () { db.close(); reject(tx.error || new Error("idb-abort")); };
    });
  });
}
function bgmLoadImported() {
  return bgmIdb({ readonly: true, run: function (store) { return store.getAll(); } })
    .then(function (rows) {
      var sessionTracks = BGM.imported.filter(function (t) { return t.session; });
      BGM.imported.forEach(function (t) {
        if (t.url && !t.session) URL.revokeObjectURL(t.url);
      });
      BGM.imported = (rows || []).filter(function (r) { return r && (r.blob || r.bytes); })
        .sort(function (a, b) { return (a.addedAt || 0) - (b.addedAt || 0); })
        .map(function (r) {
          var blob = r.blob instanceof Blob ? r.blob
            : new Blob([r.bytes || r.blob], { type: r.type || "audio/mpeg" });
          return { id: r.id, name: r.name || "导入的音乐", blob: blob,
            size: r.size || blob.size || 0, url: URL.createObjectURL(blob) };
        }).concat(sessionTracks);
      BGM.importedLoaded = true;
      if (String(settings().bgmTrack).indexOf("imported:") === 0 &&
          !bgmTrackInfo(settings().bgmTrack)) {
        settings().bgmTrack = BGM_TRACKS[0].id;
        persist();
      }
      if (UI.view === "settings" && !UI.session) render();
    }).catch(function () {
      BGM.importedLoaded = true;
    });
}
/* 选完文件立刻把字节读进内存：安卓 APK 的文件选择返回的是
   content:// 临时授权，File 对象本身存进 IndexedDB 后再读经常失败
   （授权已失效/结构化克隆读不到），表现为「选了却没导入」。
   先读成 ArrayBuffer、包成带正确类型的 Blob 再存，就稳了。
   头像/背景图上传同理，共用这个读取。 */
function readFileBytes(file) {
  /* 安卓选回来的 content:// 文件，arrayBuffer() 经常直接拒绝
     （临时授权/文件提供方不支持），以前就此判「没能读出来」、
     导入不了。现在 arrayBuffer 失败自动退到 FileReader 再读一遍，
     两条路都失败才算真读不出来。 */
  function viaReader() {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () { resolve(reader.result); };
      reader.onerror = function () { reject(reader.error || new Error("read")); };
      reader.onabort = function () { reject(new Error("read-abort")); };
      reader.readAsArrayBuffer(file);
    });
  }
  if (file && typeof file.arrayBuffer === "function") {
    return file.arrayBuffer().then(function (bytes) {
      if (bytes && bytes.byteLength) return bytes;
      return viaReader();
    }, viaReader);
  }
  return viaReader();
}
/* 本机存储偶尔会挂住不回调（IndexedDB 被占用/安卓 WebView 抽风），
   以前导入就一直卡在「导入中…」再也点不了。给存储操作加超时：
   超时按存不进本机处理，歌先在本次打开里能播，不卡死导入。 */
function bgmWithTimeout(promise, ms) {
  return Promise.race([promise, new Promise(function (resolve, reject) {
    setTimeout(function () { reject(new Error("idb-timeout")); }, ms);
  })]);
}
function bgmSniffType(bytes, name, declared) {
  var ext = (/\.([a-z0-9]+)$/i.exec(name || "") || [])[1];
  var byExt = { mp3: "audio/mpeg", mp2: "audio/mpeg", mpga: "audio/mpeg",
    m4a: "audio/mp4", m4b: "audio/mp4", m4p: "audio/mp4", mp4: "audio/mp4",
    aac: "audio/aac", wav: "audio/wav", wave: "audio/wav", ogg: "audio/ogg",
    oga: "audio/ogg", spx: "audio/ogg", opus: "audio/opus",
    flac: "audio/flac", amr: "audio/amr", awb: "audio/amr",
    wma: "audio/x-ms-wma", ape: "audio/x-ape", aif: "audio/aiff",
    aiff: "audio/aiff", caf: "audio/x-caf", webm: "audio/webm",
    "3gp": "audio/3gpp", "3gpp": "audio/3gpp", mid: "audio/midi",
    midi: "audio/midi", ra: "audio/x-realaudio", mka: "audio/x-matroska" };
  var b = new Uint8Array(bytes.slice(0, 16));
  function tag(t, at) {
    for (var i = 0; i < t.length; i++) if (b[(at || 0) + i] !== t.charCodeAt(i)) return false;
    return true;
  }
  /* 先看文件头（最准）：扩展名/声明类型经常是假的或缺失 */
  if (tag("ID3")) return "audio/mpeg";
  if (b[0] === 0xff && (b[1] & 0xe0) === 0xe0) {
    /* ADTS AAC 的 layer 位为 00，MP3 不是——分开标，免得 AAC 被当 mp3 播不开 */
    return ((b[1] >> 1) & 0x3) === 0 ? "audio/aac" : "audio/mpeg";
  }
  if (tag("fLaC")) return "audio/flac";
  if (tag("OggS")) return "audio/ogg";
  if ((tag("RIFF") || tag("RF64") || tag("RIFX")) && tag("WAVE", 8)) return "audio/wav";
  if (tag("ftyp", 4)) return "audio/mp4"; /* m4a/mp4/3gp 都是这个盒子 */
  if (tag("#!AMR")) return "audio/amr";
  if (tag("MAC ")) return "audio/x-ape";
  if (tag("FORM") && (tag("AIFF", 8) || tag("AIFC", 8))) return "audio/aiff";
  if (tag("caff")) return "audio/x-caf";
  if (tag("MThd")) return "audio/midi";
  if (b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3) return "audio/webm";
  if (b[0] === 0x30 && b[1] === 0x26 && b[2] === 0xb2 && b[3] === 0x75) return "audio/x-ms-wma";
  if (ext && byExt[ext.toLowerCase()]) return byExt[ext.toLowerCase()];
  if (declared && declared.indexOf("audio/") === 0) return declared;
  if (declared && declared.indexOf("video/") === 0) return declared; /* mp4 歌曲 */
  return "";
}
/* QQ音乐/网易云等下载的加密格式（.mgg/.qmcflac/.ncm 等）只有原 App 能播，
   浏览器解不开——明确告诉用户，而不是含糊的「无法识别」 */
function bgmEncryptedExt(name) {
  var ext = (/\.([a-z0-9]+)$/i.exec(name || "") || [])[1];
  if (!ext) return "";
  ext = ext.toLowerCase();
  var enc = { mgg: 1, mflac: 1, ncm: 1, kgm: 1, kwm: 1, xm: 1, x2m: 1, tkm: 1 };
  if (enc[ext] || ext.indexOf("qmc") === 0) return ext;
  return "";
}
function bgmImportFiles(fileList) {
  var files = Array.prototype.slice.call(fileList || []);
  if (!files.length || BGM.importing) return;
  var candidates = [], skipped = 0, skipReasons = [];
  files.forEach(function (f) {
    /* 安卓选回来的文件常没类型、没扩展名（只有一串数字名），
       不能光凭名字就拒：先收下，读到字节后按文件头判断是不是音频 */
    var encExt = bgmEncryptedExt(f.name);
    if (encExt) {
      skipped++;
      skipReasons.push("《" + (f.name || "歌曲") + "》是 ." + encExt +
        " 加密格式，只有下载它的 App 能播，请在原 App 里转成 mp3/m4a/flac 再导入");
      return;
    }
    if (f.size > 150 * 1024 * 1024) {
      skipped++;
      skipReasons.push("《" + (f.name || "歌曲") + "》超过 150MB 太大了");
      return;
    }
    if (!f.size) {
      skipped++;
      skipReasons.push("《" + (f.name || "歌曲") + "》是空文件（0 字节）");
      return;
    }
    if (f.type && f.type.indexOf("image/") === 0) { skipped++; return; }
    candidates.push(f);
  });
  if (!candidates.length) {
    notice(skipReasons.length ? "没导入成功：" + skipReasons.join("；") + "。"
      : "没导入成功：请选择 mp3、m4a、flac、wav 等音频文件，单个不超过 150MB。");
    return;
  }
  BGM.importing = true;
  render();
  var imported = [], firstId = "", saveFailed = 0;
  var chain = Promise.resolve();
  candidates.forEach(function (f, i) {
    chain = chain.then(function () {
      return readFileBytes(f).then(function (bytes) {
        if (!bytes || !bytes.byteLength) {
          skipped++;
          skipReasons.push("《" + (f.name || "歌曲") + "》读出来是空的");
          return null;
        }
        var type = bgmSniffType(bytes, f.name, f.type);
        if (!type) {
          /* 文件头/扩展名/类型都认不出：试着解码，解得开就是歌，照收；
             解不开才报不支持，并说清文件名 */
          var ctx = ensureAudioCtx();
          var probe = ctx ? bgmDecode(ctx, bytes).then(function () { return "audio/mpeg"; },
            function () { return ""; }) : Promise.resolve("");
          return probe.then(function (probed) {
            if (!probed) {
              skipped++;
              skipReasons.push("《" + (f.name || "歌曲") +
                "》这个格式浏览器解不开，换 mp3、m4a、flac、wav 再试");
              return null;
            }
            return finishImport(f, i, bytes, probed);
          });
        }
        return finishImport(f, i, bytes, type);
      }).catch(function () {
        skipped++;
        skipReasons.push("《" + (f.name || "歌曲") + "》没能读出来");
      });
    });
  });
  function finishImport(f, i, bytes, type) {
        return Promise.resolve().then(function () {
        var id = Date.now().toString(36) + "-" + i + "-" +
          Math.random().toString(36).slice(2, 8);
        var name = (f.name || "导入的音乐").replace(/\.[^.]*$/, "")
          .trim().slice(0, 60) || "导入的音乐";
        var blob = new Blob([bytes], { type: type });
        var track = { id: id, name: name, size: bytes.byteLength, blob: blob,
          url: URL.createObjectURL(blob) };
        return bgmWithTimeout(bgmIdb({ run: function (store) {
          return store.put({ id: id, name: name, size: bytes.byteLength,
            type: type, blob: blob, addedAt: Date.now() + i });
        } }), 10000).then(function () {
          imported.push(track);
          if (!firstId) firstId = id;
        }, function () {
          /* 存不进本机（空间满/IndexedDB 被禁）也不让歌消失：
             本次打开先能播，列表里如实标注没存进本机 */
          saveFailed++;
          track.session = true;
          imported.push(track);
          if (!firstId) firstId = id;
        });
        });
  }
  chain.then(function () {
    /* 已存进 IndexedDB 的从库里读回核对，确认真存上了再进列表；
       本次可播的直接并入。读回失败时用手里这份，不让歌丢掉 */
    var sessionTracks = imported.filter(function (t) { return t.session; });
    var savedTracks = imported.filter(function (t) { return !t.session; });
    BGM.imported = BGM.imported.concat(sessionTracks);
    return bgmWithTimeout(bgmLoadImported(), 10000).catch(function () {}).then(function () {
      savedTracks.forEach(function (track) {
        if (!BGM.imported.some(function (t) { return t.id === track.id; })) {
          track.session = true;
          saveFailed++;
          BGM.imported.push(track);
        } else if (track.url) {
          URL.revokeObjectURL(track.url); /* 列表里用读回的那份 URL */
        }
      });
    });
  }).then(function () {
    BGM.importing = false;
    if (!imported.length) {
      render();
      notice("没导入成功：" + (skipReasons.length ? skipReasons.join("；") + "。"
        : "选到的文件读不出来或不是音频，换 mp3、m4a、flac、wav 再试。"));
      return;
    }
    settings().bgmOn = true;
    persist();
    notice("已导入 " + imported.length + " 首到播放列表" +
      (saveFailed ? "（其中 " + saveFailed + " 首没能存进本机，本次打开可播）"
                  : "，存在本机") +
      (skipped ? "，跳过 " + skipped + " 个（" +
        (skipReasons[0] || "不支持的格式") + "）" : "") + "，开始播放。");
    BGM.decodeTried = "";
    bgmPlay("imported:" + firstId, true);
    render();
  }).catch(function () {
    BGM.importing = false;
    render();
    notice("导入失败：文件没能读出来，换一首或换个格式再试。");
  });
}
function bgmDeleteImported(id) {
  var wasCurrent = settings().bgmTrack === "imported:" + id;
  var sessionTrack = BGM.imported.filter(function (t) {
    return t.id === id && t.session;
  })[0];
  if (sessionTrack) {
    BGM.imported = BGM.imported.filter(function (t) { return t.id !== id; });
    if (sessionTrack.url) URL.revokeObjectURL(sessionTrack.url);
    notice("已删除这首导入的音乐。");
    if (wasCurrent) {
      settings().bgmTrack = BGM_TRACKS[0].id;
      persist();
      if (settings().bgmOn) bgmPlay(BGM_TRACKS[0].id, true);
      else bgmStopAll();
    }
    render();
    return;
  }
  bgmIdb({ run: function (store) { return store.delete(id); } })
    .then(function () { return bgmLoadImported(); })
    .then(function () {
      notice("已删除这首导入的音乐。");
      if (wasCurrent) {
        settings().bgmTrack = BGM_TRACKS[0].id;
        persist();
        if (settings().bgmOn) bgmPlay(BGM_TRACKS[0].id, true);
        else bgmStopAll();
      }
      render();
    }).catch(function () {
      notice("删除失败，请再试一次。");
    });
}
/* 导入自检（2026-12-16，用户定：发之前自己试导入、成功再发，
   不允许再出现音乐导不了）：现场生成一小段 wav 当「选好的歌」，
   和真导入走同一条路——readFileBytes 读字节 → bgmSniffType 按
   文件头认格式 → IndexedDB 存本机 → bgmLoadImported 读回核对
   进播放列表 → 试解码确认能播 → 自动删掉不留痕。每一步都过
   才报通过，卡在哪一步就如实写哪一步。设置「背景音乐」里点
   「导入自检」随时可跑（手机/App 里也能验本机这条链路）；
   系统文件选择器那一下自检代替不了，仍要真选一首歌确认。 */
function bgmSelfTestWavFile() {
  var rate = 8000, secs = 0.4, n = Math.floor(rate * secs);
  var buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf);
  function str(off, s) { for (var i = 0; i < s.length; i++) v.setUint8(off + i, s.charCodeAt(i)); }
  str(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); str(8, "WAVEfmt ");
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true);
  v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  str(36, "data"); v.setUint32(40, n * 2, true);
  for (var i = 0; i < n; i++) {
    var fade = Math.min(1, i / 400, (n - i) / 400);
    v.setInt16(44 + i * 2, Math.round(Math.sin(2 * Math.PI * 523 * i / rate) * 12000 * fade), true);
  }
  try {
    return new File([buf], "导入自检.wav", { type: "audio/wav" });
  } catch (e) {
    var blob = new Blob([buf], { type: "audio/wav" });
    blob.name = "导入自检.wav";
    return blob;
  }
}
function bgmSelfTestImport() {
  if (BGM.selfTesting || BGM.importing) return;
  BGM.selfTesting = true;
  BGM.selfTest = "自检中：试导入一首歌…";
  render();
  var step = "读文件";
  var id = "selftest-" + Date.now().toString(36);
  var file = bgmSelfTestWavFile();
  function cleanup() {
    return bgmWithTimeout(bgmIdb({ run: function (store) {
      return store.delete(id);
    } }), 10000).then(function () { return bgmLoadImported(); })
      .catch(function () {});
  }
  readFileBytes(file).then(function (bytes) {
    if (!bytes || !bytes.byteLength) throw new Error("读出来是空的");
    step = "认格式";
    var type = bgmSniffType(bytes, file.name, file.type);
    if (type !== "audio/wav") throw new Error("文件头没认出 wav（认成 " + (type || "空") + "）");
    step = "存本机";
    var blob = new Blob([bytes], { type: type });
    return bgmWithTimeout(bgmIdb({ run: function (store) {
      return store.put({ id: id, name: "导入自检", size: bytes.byteLength,
        type: type, blob: blob, addedAt: Date.now() });
    } }), 10000).then(function () { return bytes; });
  }).then(function (bytes) {
    step = "读回核对";
    return bgmWithTimeout(bgmLoadImported(), 10000).then(function () { return bytes; });
  }).then(function (bytes) {
    var found = BGM.imported.filter(function (t) { return t.id === id; })[0];
    if (!found || found.session) throw new Error("存完读不回来、没进播放列表");
    step = "试解码播放";
    var ctx = ensureAudioCtx();
    if (!ctx) return null; /* 无 WebAudio 时元素直读那条路仍在，不判失败 */
    return bgmDecode(ctx, bytes.slice(0));
  }).then(function () {
    step = "自动删除";
    return cleanup();
  }).then(function () {
    if (BGM.imported.some(function (t) { return t.id === id; })) {
      throw new Error("自检歌没删干净");
    }
    BGM.selfTesting = false;
    BGM.selfTest = "导入自检通过：读文件、认格式、存本机、进播放列表、能解码播放都正常，自检歌已自动删掉。真选一首自己的歌导入即可。";
    notice("导入自检通过，音乐导入这条路是通的。");
    render();
  }).catch(function (err) {
    cleanup().then(function () {
      BGM.selfTesting = false;
      BGM.selfTest = "导入自检没通过：卡在「" + step + "」" +
        (err && err.message ? "（" + err.message + "）" : "") +
        "。先别发这一版，修好再发。";
      notice("导入自检没通过，卡在「" + step + "」。");
      render();
    });
  });
}
function dataUriToArrayBuffer(uri) {
  var bin = atob(uri.slice(uri.indexOf(",") + 1));
  var bytes = new Uint8Array(bin.length);
  for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes.buffer;
}
function stopCurrentClip() {
  if (currentSource) {
    try { currentSource.onended = null; currentSource.stop(); } catch (e) {}
    currentSource = null;
  }
  if (htmlStopTimer) { clearTimeout(htmlStopTimer); htmlStopTimer = null; }
  if (htmlAudioEl) { try { htmlAudioEl.pause(); } catch (e) {} }
}
function clipEnded(seq) {
  if (seq !== speakSeq) return;
  clipPlayingUntil = 0;
  if (queuedSpeak) {
    var q = queuedSpeak; queuedSpeak = null;
    speakKorean(q.text, q.rate);
  } else {
    bgmDuck(false);
  }
}
/* 保音高变速（WSOLA 重叠相加）：把 clip 这一段拉长/缩短到 dur/rate，
   音调和响度都不变。慢速 0.6 / 0.7、快速 1.15 都走这里，保证真出声，
   不再依赖 HTMLAudio 的 preservesPitch。 */
function stretchClipBuffer(ctx, buffer, local, dur, rate) {
  try {
    var sr = buffer.sampleRate;
    var start = Math.max(0, Math.floor(local * sr));
    var segLen = Math.min(Math.floor(dur * sr), buffer.length - start);
    if (segLen <= 0) return null;
    var outLen = Math.max(1, Math.round(segLen / rate));
    var out = ctx.createBuffer(buffer.numberOfChannels, outLen, sr);
    var win = 1024, hop = win / 4, anaHop = hop * rate, tol = 256;
    var w = new Float32Array(win);
    for (var i = 0; i < win; i++) w[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (win - 1));
    var ref = buffer.getChannelData(0), refOut = out.getChannelData(0);
    var srcs = [], dsts = [];
    for (var ch = 0; ch < buffer.numberOfChannels; ch++) {
      srcs.push(buffer.getChannelData(ch));
      dsts.push(out.getChannelData(ch));
    }
    for (var outPos = 0, inPos = 0; outPos < outLen; outPos += hop, inPos += anaHop) {
      var inStart = start + Math.floor(inPos);
      if (outPos > 0) {
        /* 在预期位置附近找与已合成尾巴最接得上的一段，避免相位抵消变小声 */
        var best = -Infinity, bestOff = 0, overlap = win - hop;
        for (var off = -tol; off <= tol; off += 4) {
          var cand = inStart + off, corr = 0;
          for (var j = 0; j < overlap; j += 4) {
            var si = cand + j;
            var sv = (si >= start && si < start + segLen) ? ref[si] : 0;
            corr += sv * refOut[outPos + j];
          }
          if (corr > best) { best = corr; bestOff = off; }
        }
        inStart += bestOff;
      }
      for (var c = 0; c < srcs.length; c++) {
        for (var k = 0; k < win && outPos + k < outLen; k++) {
          var sIdx = inStart + k;
          if (sIdx >= start && sIdx < start + segLen) {
            dsts[c][outPos + k] += srcs[c][sIdx] * w[k] * 0.5;
          }
        }
      }
    }
    return out;
  } catch (e) { return null; }
}
function startClipSource(ctx, buffer, local, dur, r, seq) {
  stopCurrentClip();
  var source = ctx.createBufferSource();
  var stretched = Math.abs(r - 1) > 0.05
    ? stretchClipBuffer(ctx, buffer, local, dur, r) : null;
  if (stretched) {
    source.buffer = stretched;
    source.playbackRate.value = 1;
  } else {
    source.buffer = buffer;
    /* 拉伸失败也宁可变调出声，不要没声音 */
    source.playbackRate.value = r;
  }
  source.connect(ctx.destination);
  currentSource = source;
  clipPlayingUntil = Date.now() + (dur / r) * 1000;
  source.onended = function () {
    if (currentSource === source) currentSource = null;
    clipEnded(seq);
  };
  if (stretched) source.start(0, 0, stretched.duration);
  else source.start(0, local, dur);
}
/* Prefetch: decode packs ahead of the tap, one at a time in idle time so
   decoding never competes with scrolling/animation. Only after the first
   gesture created the context; packBuffer 的 LRU 上限内存。 */
var prefetchQueue = [], prefetchScheduled = false;
function schedulePrefetch() {
  if (prefetchScheduled || prefetchQueue.length === 0) return;
  prefetchScheduled = true;
  var run = function () {
    prefetchScheduled = false;
    var src = prefetchQueue.shift();
    if (!src || !audioCtx) { schedulePrefetch(); return; }
    packBuffer(src).catch(function () {}).then(schedulePrefetch);
  };
  if (window.requestIdleCallback) window.requestIdleCallback(run, { timeout: 1500 });
  else setTimeout(run, 300);
}
function prefetchPack(src) {
  if (!audioCtx || !src || packBuffers[src]) return;
  if (prefetchQueue.indexOf(src) >= 0 || prefetchQueue.length >= 4) return;
  prefetchQueue.push(src);
  schedulePrefetch();
}
function prefetchText(text) {
  if (!text || !audioCtx) return;
  var hit = packClipFor(text);
  if (hit) prefetchPack(hit.src);
}
function prefetchWordAudio(word, withCollocations) {
  if (!word) return;
  prefetchText(word.ko);
  var ex = exampleOf(word);
  if (ex) {
    prefetchText(ex.ko);
    if (withCollocations) ex.collocations.forEach(function (c) { prefetchText(c.ko); });
  }
}
/* 全部发音走自己生成的那套：单词 v1.29 全部 775 词去 NAVER
   词典核对标准发音后重新生成（k/t/g 强收音尾音只收住不发
   出来、语调向下）；例句、搭配、语法例句是 v1.27 逐条生成
   的那套（ko-ex-<课>-<包>.mp3），和单词同一个声音。
   老师/教材原音、旧录音整套移除：查不到自生成片段就提示，
   绝不回退别人的语音或系统语音包。 */
var packClipMap = null;
function packClipFor(text) {
  if (!packClipMap) {
    packClipMap = {};
    if (typeof KO_NEW_REVIEW !== "undefined" && typeof WORDS !== "undefined") {
      WORDS.forEach(function (w) {
        if (packClipMap[w.ko]) return; /* 重复词读音相同，取首次出现的那课 */
        var L = KO_NEW_REVIEW.lessons[String(w.lesson)];
        var clip = L && L.clips[w.id];
        if (clip) packClipMap[w.ko] = { src: L.src, clip: clip };
      });
    }
    if (typeof KO_EXAMPLE_AUDIO !== "undefined") {
      Object.keys(KO_EXAMPLE_AUDIO.lessons).forEach(function (lesson) {
        var L = KO_EXAMPLE_AUDIO.lessons[lesson];
        Object.keys(L.clips).forEach(function (t) {
          var c = L.clips[t];
          if (!packClipMap[t]) {
            packClipMap[t] = { src: L.srcs[(c[2] || 1) - 1], clip: c };
          }
        });
      });
    }
  }
  return packClipMap[text] || null;
}
/* 按课打包的音频解码缓存：单词包和例句包共用，只留最近 3 个包
   控制内存（每包解码后约 15–25MB）。学习、试听、预取共用。 */
var packBuffers = {}, packBufferOrder = [];
function packBuffer(src) {
  if (!packBuffers[src]) {
    packBuffers[src] = fetch(src).then(function (r) {
      if (!r.ok) throw new Error("http " + r.status);
      return r.arrayBuffer();
    }).then(function (buf) { return ensureAudioCtx().decodeAudioData(buf); });
    /* 解码失败别把坏 Promise 缓存住，下次点还能重试/走元素直读 */
    packBuffers[src].catch(function () { delete packBuffers[src]; });
  }
  packBufferOrder = packBufferOrder.filter(function (x) { return x !== src; });
  packBufferOrder.push(src);
  while (packBufferOrder.length > 3) {
    delete packBuffers[packBufferOrder.shift()];
  }
  return packBuffers[src];
}
function playPackClip(text, hit, rate, seq) {
  var r = Math.min(1.5, Math.max(0.4, rate == null ? 1 : rate));
  var local = Math.max(0, hit.clip[0] - 0.02);
  var dur = hit.clip[1] + 0.08;
  clipPlayingUntil = Date.now() + (dur / r) * 1000 + 800;
  var ctx = ensureAudioCtx();
  if (!ctx) { playPackHtml(text, hit, local, dur, rate, seq, r); return; }
  var resumeP = (ctx.state === "suspended" && ctx.resume)
    ? ctx.resume().catch(function () {}) : Promise.resolve();
  var resumeWait = Promise.race([resumeP,
    new Promise(function (res) { setTimeout(res, 1200); })]);
  Promise.all([packBuffer(hit.src), resumeWait]).then(function (parts) {
    if (seq !== speakSeq) return;
    if (ctx.state === "suspended") {
      clipPlayingUntil = 0;
      pendingSpeak = { text: text, rate: rate, at: Date.now() };
      if (!autoplayWarned) {
        autoplayWarned = true;
        delayedNotice("浏览器拦下了自动发音，点一下屏幕任意处就会补播。");
      }
      return;
    }
    startClipSource(ctx, parts[0], local, dur, r, seq);
  }).catch(function () {
    if (seq !== speakSeq) return;
    /* file://（安卓 App 本地文件）fetch 读不了本地 mp3，退元素直读 */
    playPackHtml(text, hit, local, dur, rate, seq, r);
  });
}
function playPackHtml(text, hit, local, dur, rate, seq, r) {
  try {
    if (!htmlAudioEl) { htmlAudioEl = new Audio(); htmlAudioEl.preload = "auto"; }
    var el = htmlAudioEl;
    stopCurrentClip();
    var src = hit.src;
    if (el.getAttribute("data-pack") !== src) {
      el.src = src;
      el.setAttribute("data-pack", src);
    }
    el.volume = 1;
    el.onerror = function () {
      if (seq !== speakSeq) return;
      clipPlayingUntil = 0;
      delayedNotice("发音没能加载，联网后再点一次。");
    };
    try { el.preservesPitch = true; } catch (e) {}
    try { el.webkitPreservesPitch = true; } catch (e) {}
    el.playbackRate = r;
    var end = local + dur, started = false;
    var begin = function () {
      if (seq !== speakSeq || started) return;
      started = true;
      try { el.currentTime = local; } catch (e) {}
      var p = el.play();
      clipPlayingUntil = Date.now() + (dur / r) * 1000 + 1500;
      if (p && p.catch) p.catch(function (err) {
        if (seq !== speakSeq) return;
        if (err && err.name === "NotAllowedError") {
          clipPlayingUntil = 0;
          pendingSpeak = { text: text, rate: rate, at: Date.now() };
        } else {
          clipPlayingUntil = 0;
          delayedNotice("发音没能加载，联网后再点一次。");
        }
      });
      var iv = setInterval(function () {
        if (seq !== speakSeq) { clearInterval(iv); return; }
        if (el.currentTime >= end || el.ended) {
          clearInterval(iv);
          try { el.pause(); } catch (e) {}
          clipEnded(seq);
        }
      }, 50);
      htmlStopTimer = setTimeout(function () {
        clearInterval(iv);
        if (seq === speakSeq) { try { el.pause(); } catch (e) {} clipEnded(seq); }
      }, (dur / r) * 1000 + 4000);
    };
    if (el.readyState >= 1) begin();
    else {
      el.addEventListener("loadedmetadata", function h() {
        el.removeEventListener("loadedmetadata", h); begin();
      });
      setTimeout(begin, 2500);
    }
  } catch (e) {
    clipPlayingUntil = 0;
    delayedNotice("发音没能加载，联网后再点一次。");
  }
}
function speakKorean(text, rate) {
  if (!text) return;
  var seq = ++speakSeq;
  queuedSpeak = null;
  /* 读发音时把背景音乐压低，读完恢复（clipEnded/stopSpeaking 里还原，
     bgmDuck 自带 3 秒兜底） */
  bgmDuck(true);
  var hit = packClipFor(text);
  if (hit) { playPackClip(text, hit, rate, seq); return; }
  clipPlayingUntil = 0;
  bgmDuck(false);
  delayedNotice("这条发音还没生成好，先看文字。");
}
function speakKoreanQueued(text, rate) {
  if (!text) return;
  if (packClipFor(text) && Date.now() < clipPlayingUntil) {
    queuedSpeak = { text: text, rate: rate };
    return;
  }
  speakKorean(text, rate);
}
function stopSpeaking() {
  speakSeq++;
  pendingSpeak = null;
  queuedSpeak = null;
  clipPlayingUntil = 0;
  bgmDuck(false);
  stopCurrentClip();
}
/* First user gesture: create/resume the AudioContext inside the gesture
   (the only moment browsers let it start) and replay any blocked
   autoplay. Runs on every tap; all steps are cheap no-ops once running. */
var audioUnlocked = false;
function unlockAudio() {
  if (audioUnlocked && audioCtx && audioCtx.state === "running" && !pendingSpeak) {
    bgmMaybeStart();
    return;
  }
  var ctx = ensureAudioCtx();
  if (ctx) {
    if (ctx.state === "running") audioUnlocked = true;
    else if (ctx.resume) {
      ctx.resume().then(function () { audioUnlocked = ctx.state === "running"; })
        .catch(function () {});
    }
  }
  if (pendingSpeak && Date.now() - pendingSpeak.at < 60000) {
    var ps = pendingSpeak;
    pendingSpeak = null;
    speakKorean(ps.text, ps.rate);
  } else {
    pendingSpeak = null;
  }
  /* 第一次点按后背景音乐才被浏览器允许播放 */
  bgmMaybeStart();
}

/* ---------- romanization ---------- */
var INITIAL = ["g","kk","n","d","tt","r","m","b","pp","s","ss","","j","jj","ch","k","t","p","h"];
var MEDIAL = ["a","ae","ya","yae","eo","e","yeo","ye","o","wa","wae","oe","yo","u","wo","we","wi","yu","eu","ui","i"];
var FINAL = ["","k","k","ks","n","nj","nh","t","l","lg","lm","lb","ls","lt","lp","lh","m","p","ps","t","t","ng","t","t","k","t","p","t"];
var romanizeCache = {};
function romanize(ko) {
  if (romanizeCache[ko]) return romanizeCache[ko];
  var out = "";
  for (var i = 0; i < ko.length; i++) {
    var code = ko.charCodeAt(i) - 0xac00;
    if (code < 0 || code > 11171) { out += ko[i] === " " ? " " : ""; continue; }
    out += INITIAL[Math.floor(code / 588)] + MEDIAL[Math.floor((code % 588) / 28)] + FINAL[code % 28];
  }
  romanizeCache[ko] = out.trim();
  return romanizeCache[ko];
}

/* ---------- Hangul composition (on-screen keyboard) ---------- */
var CHOSEONG = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ".split("");
var JUNGSEONG = "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ".split("");
var JONGSEONG = "ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ".split("");
var VOWEL_COMBINE = { "ㅗㅏ": "ㅘ", "ㅗㅐ": "ㅙ", "ㅗㅣ": "ㅚ", "ㅜㅓ": "ㅝ", "ㅜㅔ": "ㅞ", "ㅜㅣ": "ㅟ", "ㅡㅣ": "ㅢ" };
var VOWEL_BASE = { "ㅘ": "ㅗ", "ㅙ": "ㅗ", "ㅚ": "ㅗ", "ㅝ": "ㅜ", "ㅞ": "ㅜ", "ㅟ": "ㅜ", "ㅢ": "ㅡ" };
var FINAL_COMBINE = { "ㄱㅅ": "ㄳ", "ㄴㅈ": "ㄵ", "ㄴㅎ": "ㄶ", "ㄹㄱ": "ㄺ", "ㄹㅁ": "ㄻ", "ㄹㅂ": "ㄼ",
  "ㄹㅅ": "ㄽ", "ㄹㅌ": "ㄾ", "ㄹㅍ": "ㄿ", "ㄹㅎ": "ㅀ", "ㅂㅅ": "ㅄ" };
var FINAL_SPLIT = { "ㄳ": ["ㄱ","ㅅ"], "ㄵ": ["ㄴ","ㅈ"], "ㄶ": ["ㄴ","ㅎ"], "ㄺ": ["ㄹ","ㄱ"], "ㄻ": ["ㄹ","ㅁ"],
  "ㄼ": ["ㄹ","ㅂ"], "ㄽ": ["ㄹ","ㅅ"], "ㄾ": ["ㄹ","ㅌ"], "ㄿ": ["ㄹ","ㅍ"], "ㅀ": ["ㄹ","ㅎ"], "ㅄ": ["ㅂ","ㅅ"] };
function composeSyllable(initial, medial, final) {
  var i = CHOSEONG.indexOf(initial), m = JUNGSEONG.indexOf(medial);
  var f = final ? JONGSEONG.indexOf(final) + 1 : 0;
  return String.fromCharCode(0xac00 + (i * 21 + m) * 28 + f);
}
function decomposeSyllable(ch) {
  var code = ch.charCodeAt(0) - 0xac00;
  if (code < 0 || code > 11171) return null;
  var fi = code % 28;
  return { initial: CHOSEONG[Math.floor(code / 588)] || "",
    medial: JUNGSEONG[Math.floor(code / 28) % 21] || "",
    final: fi ? (JONGSEONG[fi - 1] || "") : "" };
}
function hangulKeyInput(text, jamo) {
  var last = text.slice(-1);
  if (!last) return jamo;
  var head = text.slice(0, -1);
  var isVowel = JUNGSEONG.indexOf(jamo) >= 0;
  var syl = decomposeSyllable(last);
  if (isVowel) {
    if (CHOSEONG.indexOf(last) >= 0) return head + composeSyllable(last, jamo);
    var cv = VOWEL_COMBINE[last + jamo];
    if (JUNGSEONG.indexOf(last) >= 0 && cv) return head + cv;
    if (syl) {
      if (!syl.final) {
        var combined = VOWEL_COMBINE[syl.medial + jamo];
        if (combined) return head + composeSyllable(syl.initial, combined);
        return text + jamo;
      }
      var split = FINAL_SPLIT[syl.final];
      var stay = split ? split[0] : "";
      var move = split ? split[1] : syl.final;
      return head + composeSyllable(syl.initial, syl.medial, stay) + composeSyllable(move, jamo);
    }
    return text + jamo;
  }
  if (syl) {
    if (!syl.final) {
      if (JONGSEONG.indexOf(jamo) >= 0) return head + composeSyllable(syl.initial, syl.medial, jamo);
      return text + jamo;
    }
    var cf = FINAL_COMBINE[syl.final + jamo];
    if (cf) return head + composeSyllable(syl.initial, syl.medial, cf);
    return text + jamo;
  }
  return text + jamo;
}
function hangulBackspace(text) {
  var last = text.slice(-1);
  if (!last) return text;
  var head = text.slice(0, -1);
  var syl = decomposeSyllable(last);
  if (!syl) return head;
  if (syl.final) {
    var split = FINAL_SPLIT[syl.final];
    return head + composeSyllable(syl.initial, syl.medial, split ? split[0] : "");
  }
  var base = VOWEL_BASE[syl.medial];
  if (base) return head + composeSyllable(syl.initial, base);
  return head + syl.initial;
}


/* ---------- 手写韩语识别（离线模板匹配 + 结构判断，不联网） ----------
   候选 = 词书/例句里出现过的音节 + 全部无终声音节（初声×中声，
   整音节手写都能选）+ 全部字母。每个音节有印刷体骨架模板和
   三种手写布局模板（初声满高/居中/小而圆，如 아 的 ㅇ 手写
   是居中的圆圈，不是满高椭圆）。模板分 = 双向 chamfer 距离 +
   宽高比/墨量/连通域/笔画方向惩罚；再叠加结构分：圆圈笔画
   （ㅇ/ㅎ 与 ㅁ/ㅂ 方框分开判）、右侧竖笔+横笔方向判中声
   （ㅏ/ㅓ/ㅑ/ㅕ/ㅐ/ㅔ/ㅣ）、底部独立笔画判终声、总笔画数
   是否落在该音节的合理区间。复杂字墨迹多不再占便宜：
   写 ㅇ+ㅏ 时 차/빵 这类无圆圈或带终声的字会被结构分压下去。
   写单个字母也能选，选中后按组字规则拼进输入框。
   v1.32：整词多音节一次写在板上时按音节分段识别（投影空白 +
   笔画顺序找分界），候选给整词组合；ㅇ 圆圈容错放宽（小圈、
   没闭合、写歪都算），初声 ㅇ（左上/上部圆圈）与收音 ㅇ
   （底部圆圈）分开判，영/왕 这种两个圈的也认；候选库补齐
   全部初声 ㅇ / 收音 ㅇ 音节（왕 以前根本不在库里），模板
   构建字母与 ㅇ 音节优先、正在拼的词的音节即时补建，不再
   等整套模板建完才认得出 ㅇ。 */
var HW = { strokes: [], cands: [], templates: null, timer: null, drawing: null, w: 0, h: 0, color: "",
  context: "", typed: "", segments: 1, builtChars: {} };
/* context = 正在拼的词，typed = 已输入部分，候选排序用；
   segments = 本次识别分出的音节数；builtChars = 模板已建的字符 */
var HW_N = 40;
function clearHW() {
  HW.strokes = []; HW.cands = []; HW.drawing = null; HW.segments = 1;
  if (HW.timer) { clearTimeout(HW.timer); HW.timer = null; }
}
var HW_LIGHT = {}; /* 补齐的 ㅇ 音节只建两套布局模板，控制构建时间 */
function hwIsOieungSyllable(c) {
  var syl = decomposeSyllable(c);
  return !!syl && (syl.initial === "ㅇ" || syl.final === "ㅇ");
}
function hwChars() {
  var seen = {}, book = [], rest = [];
  function addTo(list, text) {
    String(text || "").split("").forEach(function (c) {
      var code = c.charCodeAt(0);
      if (code >= 0xac00 && code <= 0xd7a3 && !seen[c]) { seen[c] = 1; list.push(c); }
    });
  }
  WORDS.forEach(function (w) { addTo(book, w.ko); });
  if (typeof EXAMPLES !== "undefined") {
    Object.keys(EXAMPLES).forEach(function (id) {
      (EXAMPLES[id] || []).forEach(function (text) { addTo(book, text); });
    });
  }
  /* 全部初声 ㅇ / 收音 ㅇ 音节补齐：왕/영 这类词书没收的带 ㅇ
     音节以前不在候选库里，怎么写都选不出来 */
  for (var i = 0; i < 19; i++) for (var m = 0; m < 21; m++) for (var f = 0; f < 28; f++) {
    var c = String.fromCharCode(0xac00 + (i * 21 + m) * 28 + f);
    if (!seen[c] && hwIsOieungSyllable(c)) {
      seen[c] = 1; HW_LIGHT[c] = 1; rest.push(c);
    }
  }
  /* 全部无终声音节：아/어/오 这类整音节手写不依赖词书是否收录 */
  for (var i2 = 0; i2 < 19; i2++) for (var m2 = 0; m2 < 21; m2++) {
    addTo(rest, String.fromCharCode(0xac00 + (i2 * 21 + m2) * 28));
  }
  /* 构建顺序：字母最先（ㅇ 单写马上能认），其次词书里带 ㅇ 的
     音节、其余词书音节、补齐的 ㅇ 音节，最后其余无终声音节。
     模板是分片异步建的，排后面的字符在建完前选不出来，
     ㅇ 以前排在最后就是这么丢的。 */
  var jamo = (CHOSEONG.join("") + JUNGSEONG.join("") + JONGSEONG.join(""))
    .split("").filter(function (c, idx, arr) { return arr.indexOf(c) === idx; });
  var bookO = book.filter(hwIsOieungSyllable);
  var bookRest = book.filter(function (c) { return !hwIsOieungSyllable(c); });
  return jamo.concat(bookO, bookRest, rest);
}
/* 宽高分别拉伸填满网格：手写时各部件比例和印刷体差很多，
   拉伸对齐比保宽高比更容易对上，宽高比本身单独计惩罚 */
function hwGridFromPoints(pts) {
  var minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9, i;
  for (i = 0; i < pts.length; i++) {
    if (pts[i][0] < minX) minX = pts[i][0];
    if (pts[i][0] > maxX) maxX = pts[i][0];
    if (pts[i][1] < minY) minY = pts[i][1];
    if (pts[i][1] > maxY) maxY = pts[i][1];
  }
  var bw = Math.max(1, maxX - minX), bh = Math.max(1, maxY - minY);
  var sx = (HW_N - 6) / bw, sy = (HW_N - 6) / bh;
  var grid = new Uint8Array(HW_N * HW_N);
  for (i = 0; i < pts.length; i++) {
    var gx = Math.round(3 + (pts[i][0] - minX) * sx);
    var gy = Math.round(3 + (pts[i][1] - minY) * sy);
    gx = Math.max(0, Math.min(HW_N - 1, gx));
    gy = Math.max(0, Math.min(HW_N - 1, gy));
    grid[gy * HW_N + gx] = 1;
  }
  return { grid: grid, aspect: Math.max(0.08, Math.min(12, bw / bh)) };
}
/* Zhang-Suen 细化：把印刷体粗笔画削成一格宽的骨架，和手写笔迹同粗细再比 */
function hwThin(grid) {
  var N = HW_N, changed = true, guard = 0;
  function at(x, y) { return (x < 0 || y < 0 || x >= N || y >= N) ? 0 : grid[y * N + x]; }
  while (changed && guard++ < 40) {
    changed = false;
    for (var step = 0; step < 2; step++) {
      var del = [];
      for (var y = 1; y < N - 1; y++) for (var x = 1; x < N - 1; x++) {
        if (!grid[y * N + x]) continue;
        var p2 = at(x, y - 1), p3 = at(x + 1, y - 1), p4 = at(x + 1, y), p5 = at(x + 1, y + 1),
          p6 = at(x, y + 1), p7 = at(x - 1, y + 1), p8 = at(x - 1, y), p9 = at(x - 1, y - 1);
        var nb = p2 + p3 + p4 + p5 + p6 + p7 + p8 + p9;
        if (nb < 2 || nb > 6) continue;
        var seq = [p2, p3, p4, p5, p6, p7, p8, p9, p2], trans = 0;
        for (var i = 0; i < 8; i++) if (!seq[i] && seq[i + 1]) trans++;
        if (trans !== 1) continue;
        if (step === 0) { if (p2 * p4 * p6 || p4 * p6 * p8) continue; }
        else if (p2 * p4 * p8 || p2 * p6 * p8) continue;
        del.push(y * N + x);
      }
      if (del.length) {
        changed = true;
        del.forEach(function (idx) { grid[idx] = 0; });
      }
    }
  }
  return grid;
}
function hwDist(grid) {
  var N = HW_N, INF = 1e4, d = new Float32Array(N * N), x, y, i;
  for (i = 0; i < N * N; i++) d[i] = grid[i] ? 0 : INF;
  for (y = 0; y < N; y++) for (x = 0; x < N; x++) {
    i = y * N + x; if (!d[i]) continue;
    if (x > 0) d[i] = Math.min(d[i], d[i - 1] + 1);
    if (y > 0) d[i] = Math.min(d[i], d[i - N] + 1);
    if (x > 0 && y > 0) d[i] = Math.min(d[i], d[i - N - 1] + 1.414);
    if (x < N - 1 && y > 0) d[i] = Math.min(d[i], d[i - N + 1] + 1.414);
  }
  for (y = N - 1; y >= 0; y--) for (x = N - 1; x >= 0; x--) {
    i = y * N + x; if (!d[i]) continue;
    if (x < N - 1) d[i] = Math.min(d[i], d[i + 1] + 1);
    if (y < N - 1) d[i] = Math.min(d[i], d[i + N] + 1);
    if (x < N - 1 && y < N - 1) d[i] = Math.min(d[i], d[i + N + 1] + 1.414);
    if (x > 0 && y < N - 1) d[i] = Math.min(d[i], d[i + N - 1] + 1.414);
  }
  return d;
}
function hwComponents(grid) {
  var N = HW_N, seen = new Uint8Array(N * N), comp = 0;
  for (var i = 0; i < N * N; i++) {
    if (!grid[i] || seen[i]) continue;
    comp++;
    var stack = [i]; seen[i] = 1;
    while (stack.length) {
      var cur = stack.pop(), cx = cur % N, cy = Math.floor(cur / N);
      for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
        var nx = cx + dx, ny = cy + dy;
        if (nx < 0 || ny < 0 || nx >= N || ny >= N) continue;
        var j = ny * N + nx;
        if (grid[j] && !seen[j]) { seen[j] = 1; stack.push(j); }
      }
    }
  }
  return comp;
}
/* 笔画方向分布（横/斜/竖/斜四档）：区分 ㅅ 的斜线和 ㅇ 的圆弧这类形状接近的字 */
function hwGridOrient(grid) {
  var N = HW_N, bins = [0, 0, 0, 0];
  var axes = [[1, 0], [1, 1], [0, 1], [-1, 1]];
  for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) {
    if (!grid[y * N + x]) continue;
    for (var b = 0; b < 4; b++) {
      var c = 0;
      for (var s = -1; s <= 1; s += 2) {
        var nx = x + axes[b][0] * s, ny = y + axes[b][1] * s;
        if (nx >= 0 && ny >= 0 && nx < N && ny < N && grid[ny * N + nx]) c++;
      }
      bins[b] += c / 2;
    }
  }
  var total = bins[0] + bins[1] + bins[2] + bins[3] || 1;
  return bins.map(function (v) { return v / total; });
}
function hwStrokeOrient(strokes) {
  var bins = [0, 0, 0, 0];
  strokes.forEach(function (st) {
    for (var i = 1; i < st.length; i++) {
      var dx = st[i][0] - st[i - 1][0], dy = st[i][1] - st[i - 1][1];
      var len = Math.hypot(dx, dy);
      if (len < 0.1) continue;
      var ang = Math.atan2(dy, dx) * 180 / Math.PI % 180;
      if (ang < 0) ang += 180;
      var pos = ang / 45, lo = Math.floor(pos) % 4, frac = pos - Math.floor(pos);
      bins[lo] += len * (1 - frac);
      bins[(lo + 1) % 4] += len * frac;
    }
  });
  var total = bins[0] + bins[1] + bins[2] + bins[3] || 1;
  return bins.map(function (v) { return v / total; });
}
function hwTemplate(ch, grid, aspect) {
  var ink = [];
  for (var i = 0; i < grid.length; i++) if (grid[i]) ink.push(i);
  if (ink.length < 3) return null;
  return { ch: ch, ink: ink, dist: hwDist(grid), aspect: aspect,
    comp: hwComponents(grid), orient: hwGridOrient(grid) };
}
/* 手写体字母笔画（单位方框内，; 分笔画，@cx,cy,r 是圆） */
var HW_BASE_SRC = {
  "ㄱ": "0,0 1,0 1,.72", "ㄴ": "0,0 0,1 .88,1", "ㄷ": ".92,0 0,0 0,1 .95,1",
  "ㄹ": "0,0 1,0 1,.42 0,.42 0,1 1,1", "ㅁ": "0,0 1,0 1,1 0,1 0,0",
  "ㅂ": "0,0 0,1 1,1 1,0;0,.55 1,.55", "ㅅ": ".5,0 0,1;.5,0 1,1",
  "ㅇ": "@.5,.5,.48", "ㅈ": "0,0 1,0;.5,.12 0,1;.5,.12 1,1",
  "ㅊ": ".32,0 .68,0;0,.3 1,.3;.5,.3 0,1;.5,.3 1,1",
  "ㅋ": "0,0 1,0 1,.8;0,.45 1,.45", "ㅌ": ".92,0 0,0 0,1 .95,1;0,.5 .95,.5",
  "ㅍ": "0,0 1,0;.18,0 .18,1;.82,0 .82,1;0,1 1,1",
  "ㅎ": ".3,0 .7,0;0,.28 1,.28;@.5,.7,.28",
  "ㅏ": ".35,0 .35,1;.35,.5 .95,.5", "ㅐ": ".28,0 .28,1;.28,.35 .72,.35;.28,.65 .72,.65;.85,0 .85,1",
  "ㅑ": ".35,0 .35,1;.35,.32 .95,.32;.35,.62 .95,.62",
  "ㅒ": ".2,0 .2,1;.2,.32 .65,.32;.2,.62 .65,.62;.85,0 .85,1",
  "ㅓ": ".65,0 .65,1;.05,.5 .65,.5", "ㅔ": ".55,0 .55,1;.12,.35 .55,.35;.12,.65 .55,.65;.85,0 .85,1",
  "ㅕ": ".65,0 .65,1;.05,.32 .65,.32;.05,.62 .65,.62",
  "ㅖ": ".55,0 .55,1;.12,.3 .55,.3;.12,.6 .55,.6;.85,0 .85,1",
  "ㅗ": "0,.72 1,.72;.5,.08 .5,.72", "ㅛ": "0,.72 1,.72;.3,.08 .3,.72;.7,.08 .7,.72",
  "ㅜ": "0,.28 1,.28;.5,.28 .5,.95", "ㅠ": "0,.28 1,.28;.3,.28 .3,.95;.7,.28 .7,.95",
  "ㅡ": "0,.5 1,.5", "ㅣ": ".5,0 .5,1", "ㅢ": "0,.42 .72,.42;.85,.05 .85,1",
  "ㅘ": "0,.68 .62,.68;.3,.05 .3,.68;.82,.05 .82,1;.82,.5 1,.5",
  "ㅙ": "0,.68 .62,.68;.3,.05 .3,.68;.82,.05 .82,1;.82,.32 1,.32;.82,.62 1,.62",
  "ㅚ": "0,.68 .6,.68;.28,.05 .28,.68;.85,.05 .85,1",
  "ㅝ": "0,.3 .62,.3;.3,.3 .3,.92;.85,.05 .85,1;.6,.5 .85,.5",
  "ㅞ": "0,.3 .62,.3;.3,.3 .3,.92;.85,.05 .85,1;.6,.32 .85,.32;.6,.62 .85,.62",
  "ㅟ": "0,.3 .6,.3;.28,.3 .28,.92;.85,.05 .85,1"
};
var HW_DOUBLE = { "ㄲ": "ㄱㄱ", "ㄸ": "ㄷㄷ", "ㅃ": "ㅂㅂ", "ㅆ": "ㅅㅅ", "ㅉ": "ㅈㅈ",
  "ㄳ": "ㄱㅅ", "ㄵ": "ㄴㅈ", "ㄶ": "ㄴㅎ", "ㄺ": "ㄹㄱ", "ㄻ": "ㄹㅁ", "ㄼ": "ㄹㅂ",
  "ㄽ": "ㄹㅅ", "ㄾ": "ㄹㅌ", "ㄿ": "ㄹㅍ", "ㅀ": "ㄹㅎ", "ㅄ": "ㅂㅅ" };
var hwBaseCache = {};
function hwJamoStrokes(ch) {
  if (hwBaseCache[ch]) return hwBaseCache[ch];
  var out = [];
  if (HW_DOUBLE[ch]) {
    var pair = HW_DOUBLE[ch];
    [0, 1].forEach(function (half) {
      hwJamoStrokes(pair[half]).forEach(function (st) {
        out.push(st.map(function (pt) { return [half * 0.53 + pt[0] * 0.47, pt[1]]; }));
      });
    });
  } else if (HW_BASE_SRC[ch]) {
    HW_BASE_SRC[ch].split(";").forEach(function (strokeSrc) {
      if (strokeSrc.charAt(0) === "@") {
        var c = strokeSrc.slice(1).split(",").map(Number), pts = [];
        for (var i = 0; i <= 16; i++) {
          var a = i * Math.PI / 8;
          pts.push([c[0] + c[2] * Math.cos(a), c[1] + c[2] * Math.sin(a)]);
        }
        out.push(pts);
      } else {
        out.push(strokeSrc.split(" ").map(function (pair) {
          var xy = pair.split(",");
          return [Number(xy[0]), Number(xy[1])];
        }));
      }
    });
  }
  hwBaseCache[ch] = out;
  return out;
}
/* 把初声/中声/终声笔画按音节布局摆进方框，得到手写体音节模板。
   variant 0 初声满高、1 初声居中、2 初声小而圆：手写 아 的 ㅇ
   是居中圆圈，只用满高椭圆模板会输给 차/사 这类斜线字。
   variant 3 是随手写布局：初声缩在左上、中声竖笔又高又靠右、
   终声拉得宽（截图里 적 就是这样写的，规整模板对不上）。
   variant 4/5 只给带终声的音节：终声写得大、占下半截，
   中声竖笔只到上半截（4），甚至终声上横从中线就起笔、
   占大半个字高（5），初声和中声都缩在左上/右上。 */
function hwComposeStrokes(initial, medial, final, variant) {
  var boxes, v = variant || 0;
  if ("ㅏㅐㅑㅒㅓㅔㅕㅖㅣ".indexOf(medial) >= 0) {
    if (final) boxes = v === 5
      ? [[initial, 0, 0, .46, .4], [medial, .58, 0, .42, .44], [final, .08, .42, .82, .58]]
      : v === 4
      ? [[initial, 0, 0, .5, .44], [medial, .6, 0, .4, .48], [final, .1, .58, .74, .42]]
      : v === 3
      ? [[initial, 0, 0, .5, .5], [medial, .58, -.02, .42, .72], [final, .06, .66, .78, .34]]
      : v === 2
      ? [[initial, .02, .04, .5, .48], [medial, .56, 0, .44, .62], [final, .12, .68, .52, .32]]
      : v === 1
        ? [[initial, 0, 0, .54, .54], [medial, .56, 0, .44, .64], [final, .18, .7, .58, .3]]
        : [[initial, 0, 0, .54, .6], [medial, .56, 0, .44, .66], [final, .16, .68, .68, .32]];
    else boxes = v === 3
      ? [[initial, .02, .1, .5, .68], [medial, .58, 0, .42, 1]]
      : v === 2
      ? [[initial, .02, .24, .5, .52], [medial, .56, 0, .44, 1]]
      : v === 1
        ? [[initial, 0, .14, .54, .72], [medial, .56, 0, .44, 1]]
        : [[initial, 0, .06, .54, .88], [medial, .56, 0, .44, 1]];
  } else if ("ㅗㅛㅜㅠㅡ".indexOf(medial) >= 0) {
    if (final) boxes = v === 5
      ? [[initial, .22, 0, .56, .26], [medial, .02, .26, .96, .28], [final, .08, .56, .82, .44]]
      : v === 4
      ? [[initial, .2, 0, .6, .3], [medial, .02, .3, .96, .3], [final, .1, .62, .74, .38]]
      : v === 3
      ? [[initial, .2, 0, .6, .34], [medial, .02, .32, .96, .34], [final, .08, .68, .8, .32]]
      : v === 0
      ? [[initial, .18, 0, .64, .36], [medial, .04, .34, .92, .34], [final, .16, .7, .68, .3]]
      : [[initial, .22, 0, .56, .34], [medial, .04, .32, .92, .34], [final, .2, .7, .6, .3]];
    else boxes = v === 2
      ? [[initial, .24, .06, .52, .4], [medial, 0, .48, 1, .5]]
      : v === 1
        ? [[initial, .18, .02, .64, .44], [medial, 0, .46, 1, .52]]
        : [[initial, .14, 0, .72, .52], [medial, 0, .5, 1, .5]];
  } else {
    if (final) boxes = v === 5
      ? [[initial, 0, 0, .42, .32], [medial, .28, .02, .72, .48], [final, .08, .52, .82, .48]]
      : v === 4
      ? [[initial, 0, 0, .44, .36], [medial, .28, .02, .72, .54], [final, .1, .6, .74, .4]]
      : v === 0
      ? [[initial, 0, 0, .46, .42], [medial, .28, .04, .72, .62], [final, .16, .7, .68, .3]]
      : [[initial, .02, .02, .44, .38], [medial, .28, .04, .72, .62], [final, .2, .7, .6, .3]];
    else boxes = v === 2
      ? [[initial, .02, .18, .44, .36], [medial, .28, .08, .72, .9]]
      : v === 1
        ? [[initial, 0, .1, .46, .42], [medial, .28, .08, .72, .9]]
        : [[initial, 0, 0, .46, .5], [medial, .28, .08, .72, .92]];
  }
  var strokes = [];
  boxes.forEach(function (box) {
    hwJamoStrokes(box[0]).forEach(function (st) {
      strokes.push(st.map(function (pt) {
        return [box[1] + pt[0] * box[3], box[2] + pt[1] * box[4]];
      }));
    });
  });
  return strokes;
}
function hwStrokePoints(strokes, scale) {
  var pts = [];
  strokes.forEach(function (st) {
    for (var i = 0; i < st.length; i++) {
      var p = [st[i][0] * scale, st[i][1] * scale];
      if (i === 0) { pts.push(p); continue; }
      var a = [st[i - 1][0] * scale, st[i - 1][1] * scale];
      var dx = p[0] - a[0], dy = p[1] - a[1];
      var steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 2));
      for (var k = 1; k <= steps; k++) pts.push([a[0] + dx * k / steps, a[1] + dy * k / steps]);
    }
  });
  return pts;
}
/* 模板分片异步构建：近千套模板一次算完会卡住手机，
   手写板先打开可用，模板在后台一小片一小片建，建完自动刷新候选 */
var HW_BUILD = null;
function hwBuildChar(ch, ctx, out) {
  /* 印刷体模板：系统字体渲染 + 细化骨架 */
  ctx.clearRect(0, 0, 96, 96);
  ctx.font = '300 68px "Malgun Gothic","Apple SD Gothic Neo","Noto Sans KR","Noto Sans CJK KR",sans-serif';
  ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = "#000";
  ctx.fillText(ch, 48, 50);
  var data = null;
  try { data = ctx.getImageData(0, 0, 96, 96).data; } catch (e) { data = null; }
  if (data) {
    var pts = [];
    for (var y = 0; y < 96; y++) for (var x = 0; x < 96; x++) {
      if (data[(y * 96 + x) * 4 + 3] > 70) pts.push([x, y]);
    }
    if (pts.length >= 8) {
      var norm = hwGridFromPoints(pts);
      var t = hwTemplate(ch, hwThin(norm.grid), norm.aspect);
      if (t) out.push(t);
    }
  }
  /* 手写体模板：字母笔画按布局拼，音节三种初声布局各一份 */
  var code = ch.charCodeAt(0), strokes = null, aspect = 0.95;
  if (code >= 0xac00 && code <= 0xd7a3) {
    var idx = code - 0xac00;
    var fi = idx % 28;
    /* 带终声的音节多建 variant 4/5 两套大终声布局（终声位置大小容错）；
       补齐的 ㅇ 音节只建居中 + 大终声两套，先保证选得出来 */
    var variants = HW_LIGHT[ch] ? [1, 4] : null;
    for (var vi = 0; vi < (variants ? variants.length : (fi ? 6 : 4)); vi++) {
      var v = variants ? variants[vi] : vi;
      var vstrokes = hwComposeStrokes(CHOSEONG[Math.floor(idx / 588)],
        JUNGSEONG[Math.floor(idx / 28) % 21], fi ? JONGSEONG[fi - 1] : null, v);
      var vnorm = hwGridFromPoints(hwStrokePoints(vstrokes, 300));
      var vt = hwTemplate(ch, vnorm.grid, [0.95, 0.92, 0.9, 0.88, 0.78, 0.72][v]);
      if (vt) out.push(vt);
    }
  } else if (HW_BASE_SRC[ch] || HW_DOUBLE[ch]) {
    strokes = hwJamoStrokes(ch);
    var flat = [];
    strokes.forEach(function (st) { flat = flat.concat(st); });
    var xs = flat.map(function (pt) { return pt[0]; });
    var ys = flat.map(function (pt) { return pt[1]; });
    var bw = Math.max.apply(null, xs) - Math.min.apply(null, xs);
    var bh = Math.max.apply(null, ys) - Math.min.apply(null, ys);
    aspect = ch === "ㅡ" ? 4.5 : ch === "ㅣ" ? 0.22
      : Math.max(0.15, Math.min(6, bw / Math.max(bh, 0.18)));
  }
  if (strokes && strokes.length) {
    var norm2 = hwGridFromPoints(hwStrokePoints(strokes, 300));
    var t2 = hwTemplate(ch, norm2.grid, aspect);
    if (t2) out.push(t2);
  }
}
function buildHWTemplates() {
  if (HW.templates) return HW.templates;
  if (!HW_BUILD) {
    var cv = document.createElement("canvas");
    cv.width = cv.height = 96;
    HW_BUILD = { chars: hwChars(), i: 0, out: [],
      ctx: cv.getContext("2d", { willReadFrequently: true }) };
    var step = function () {
      if (!HW_BUILD) return;
      var t0 = Date.now();
      while (HW_BUILD.i < HW_BUILD.chars.length && Date.now() - t0 < 24) {
        var ch = HW_BUILD.chars[HW_BUILD.i++];
        if (!HW.builtChars[ch]) {
          HW.builtChars[ch] = 1;
          hwBuildChar(ch, HW_BUILD.ctx, HW_BUILD.out);
        }
      }
      if (HW_BUILD.i < HW_BUILD.chars.length) { setTimeout(step, 0); return; }
      HW.templates = HW_BUILD.out;
      HW_BUILD = null;
      if (HW.strokes.length) { recognizeHW(); syncHWCands(); }
    };
    setTimeout(step, 0);
  }
  return HW_BUILD.out;
}
/* 正在拼的词的音节（和 ㅇ 字母）不等整套模板排队：即时补建，
   刚打开手写板就写 아/영/왕 也选得出来 */
function ensureHWChars(text) {
  var chars = String(text || "").split("").concat(["ㅇ"]);
  var need = chars.filter(function (c) { return c && !HW.builtChars[c]; });
  if (!need.length) return;
  var out = HW.templates || (HW_BUILD ? HW_BUILD.out : null);
  if (!out) { buildHWTemplates(); out = HW_BUILD ? HW_BUILD.out : null; }
  if (!out) return;
  var cv = document.createElement("canvas");
  cv.width = cv.height = 96;
  var ctx = cv.getContext("2d", { willReadFrequently: true });
  need.forEach(function (c) {
    HW.builtChars[c] = 1;
    hwBuildChar(c, ctx, out);
  });
}
/* ---------- 结构判断：圆圈 / 中声方向 / 终声 / 笔画数 ----------
   模板距离分不清「圆圈+竖横」和斜线堆成的复杂字，结构分补上：
   有圆圈就该是 ㅇ/ㅎ 初声（或 ㅇ 终声），右侧竖笔带向右横笔
   就是 ㅏ 类中声，底部没有独立笔画就不该带终声。 */
var HW_JAMO_RANGE = {
  "ㄱ": [1, 2], "ㄲ": [2, 3], "ㄴ": [1, 2], "ㄷ": [1, 3], "ㄸ": [2, 4],
  "ㄹ": [1, 3], "ㅁ": [1, 3], "ㅂ": [1, 3], "ㅃ": [2, 5], "ㅅ": [1, 2],
  "ㅆ": [2, 4], "ㅇ": [1, 1], "ㅈ": [2, 3], "ㅉ": [3, 5], "ㅊ": [3, 5],
  "ㅋ": [2, 3], "ㅌ": [2, 4], "ㅍ": [3, 5], "ㅎ": [3, 4],
  "ㅏ": [1, 2], "ㅐ": [3, 4], "ㅑ": [2, 3], "ㅒ": [4, 5], "ㅓ": [1, 2],
  "ㅔ": [3, 4], "ㅕ": [2, 3], "ㅖ": [4, 5], "ㅗ": [2, 2], "ㅘ": [3, 4],
  "ㅙ": [4, 5], "ㅚ": [3, 3], "ㅛ": [3, 3], "ㅜ": [2, 2], "ㅝ": [3, 4],
  "ㅞ": [4, 5], "ㅟ": [3, 3], "ㅠ": [3, 3], "ㅡ": [1, 1], "ㅢ": [2, 2],
  "ㅣ": [1, 1]
};
function hwJamoRange(ch) {
  if (HW_JAMO_RANGE[ch]) return HW_JAMO_RANGE[ch];
  if (HW_DOUBLE[ch]) {
    var a = hwJamoRange(HW_DOUBLE[ch][0]), b = hwJamoRange(HW_DOUBLE[ch][1]);
    return [a[0] + b[0], a[1] + b[1]];
  }
  return [1, 3];
}
function hwStrokeRange(ch) {
  var syl = decomposeSyllable(ch);
  if (!syl) return hwJamoRange(ch);
  var r = hwJamoRange(syl.initial), m = hwJamoRange(syl.medial);
  var lo = r[0] + m[0], hi = r[1] + m[1];
  if (syl.final) {
    var f = hwJamoRange(syl.final);
    lo += f[0]; hi += f[1];
  }
  return [lo, hi];
}
function hwAnalyze(strokes) {
  var minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9, all = [];
  strokes.forEach(function (st) {
    st.forEach(function (pt) {
      all.push(pt);
      if (pt[0] < minX) minX = pt[0];
      if (pt[0] > maxX) maxX = pt[0];
      if (pt[1] < minY) minY = pt[1];
      if (pt[1] > maxY) maxY = pt[1];
    });
  });
  var W = Math.max(1, maxX - minX), H = Math.max(1, maxY - minY);
  function nx(x) { return (x - minX) / W; }
  function ny(y) { return (y - minY) / H; }
  /* 圆圈/方框笔画：绕质心转角累计接近一整圈；急转弯多的是方框。
     ㅇ 经常写得小、没闭合、带个小尾巴，门槛放宽：点数少、
     缺口大、只绕大半圈也算圆圈候选，靠 round 分档而不是一刀切。
     全部圈都记下（영/왕 初声收音两个圈），不只留最大的。 */
  var loop = null, loops = [];
  strokes.forEach(function (st) {
    if (st.length < 6) return;
    var sx = 1e9, sy = 1e9, ex = -1e9, ey = -1e9, cx = 0, cy = 0, path = 0, i;
    for (i = 0; i < st.length; i++) {
      cx += st[i][0]; cy += st[i][1];
      if (st[i][0] < sx) sx = st[i][0];
      if (st[i][0] > ex) ex = st[i][0];
      if (st[i][1] < sy) sy = st[i][1];
      if (st[i][1] > ey) ey = st[i][1];
      if (i) path += Math.hypot(st[i][0] - st[i - 1][0], st[i][1] - st[i - 1][1]);
    }
    cx /= st.length; cy /= st.length;
    var w = ex - sx, h = ey - sy;
    if (w < 0.09 * W || h < 0.09 * H || path < 0.98 * (w + h)) return;
    if (w > 2.6 * h || h > 2.6 * w) return; /* 拉得太扁的不是圈 */
    var sweep = 0;
    for (i = 1; i < st.length; i++) {
      var d = Math.atan2(st[i][1] - cy, st[i][0] - cx) -
        Math.atan2(st[i - 1][1] - cy, st[i - 1][0] - cx);
      while (d > Math.PI) d -= Math.PI * 2;
      while (d < -Math.PI) d += Math.PI * 2;
      sweep += d;
    }
    if (Math.abs(sweep) < 3.1) return;
    /* 起终点离太远的是 ㄷ 这类开口形，不是圈；ㅇ 没闭合时
       缺口能到大半个圈径，放宽到 0.72，靠转角和急转弯兜底 */
    var gap = Math.hypot(st[st.length - 1][0] - st[0][0], st[st.length - 1][1] - st[0][1]);
    if (gap > 0.72 * Math.hypot(w, h)) return;
    /* 按弧长重采样数急转弯：圆圈几乎没有，ㅁ/ㅂ 方框有 3-4 个 */
    var step = path / 24, acc = 0, dirs = [], prev = st[0];
    for (i = 1; i < st.length; i++) {
      acc += Math.hypot(st[i][0] - st[i - 1][0], st[i][1] - st[i - 1][1]);
      if (acc >= step) {
        dirs.push(Math.atan2(st[i][1] - prev[1], st[i][0] - prev[0]));
        prev = st[i]; acc = 0;
      }
    }
    var sharp = 0;
    for (i = 1; i < dirs.length; i++) {
      var turn = Math.abs(dirs[i] - dirs[i - 1]);
      while (turn > Math.PI) turn = Math.abs(turn - Math.PI * 2);
      if (turn > 0.6) sharp++;
    }
    /* 手写圆圈常带 2 个小折角，sharp<=2 仍算圆；ㅁ/ㅂ 方框
       3-4 个直角急转弯，靠这个分开 */
    var cand = { round: sharp <= 2, sharp: sharp, cx: nx((sx + ex) / 2),
      cy: ny((sy + ey) / 2), top: ny(sy), right: nx(ex), area: w * h };
    loops.push(cand);
    if (!loop || cand.area > loop.area) loop = cand;
  });
  loops.forEach(function (lp) {
    var above = 0;
    all.forEach(function (pt) {
      if (ny(pt[1]) < lp.top - 0.04 && nx(pt[0]) < lp.right + 0.06) above++;
    });
    lp.above = above / Math.max(1, all.length);
  });
  /* 竖笔/横笔连续段：手指采样点很密，先把同方向小段并成整段再判中声 */
  var verts = [], hors = [];
  strokes.forEach(function (st) {
    var run = null;
    function flush() {
      if (!run) return;
      run.x = run.sumX / run.lenPx;
      run.y = run.sumY / run.lenPx;
      run.len = run.lenPx / (run.vert ? H : W);
      (run.vert ? verts : hors).push(run);
      run = null;
    }
    for (var i = 1; i < st.length; i++) {
      var dx = st[i][0] - st[i - 1][0], dy = st[i][1] - st[i - 1][1];
      var len = Math.hypot(dx, dy);
      if (len < 1.5) continue;
      var vert = Math.abs(dy) > 2.2 * Math.abs(dx);
      var hor = Math.abs(dx) > 2.2 * Math.abs(dy);
      if (!vert && !hor) { flush(); continue; }
      var mx = nx((st[i][0] + st[i - 1][0]) / 2), my = ny((st[i][1] + st[i - 1][1]) / 2);
      if (!run || run.vert !== vert) {
        flush();
        run = { vert: vert, lenPx: 0, sumX: 0, sumY: 0,
          x1: 1, x2: 0, yn1: 1, yn2: 0 };
      }
      run.lenPx += len;
      run.sumX += mx * len;
      run.sumY += my * len;
      run.x1 = Math.min(run.x1, nx(Math.min(st[i][0], st[i - 1][0])));
      run.x2 = Math.max(run.x2, nx(Math.max(st[i][0], st[i - 1][0])));
      run.yn1 = Math.min(run.yn1, ny(Math.min(st[i][1], st[i - 1][1])));
      run.yn2 = Math.max(run.yn2, ny(Math.max(st[i][1], st[i - 1][1])));
    }
    flush();
  });
  /* 右半边竖笔按 x 聚类，取最左的强竖笔为主竖（ㅏ/ㅐ/ㅔ 的第一竖） */
  var clusters = [];
  verts.forEach(function (v) {
    if (v.x < 0.34) return;
    var found = null;
    clusters.forEach(function (c) { if (Math.abs(c.x - v.x) < 0.09) found = c; });
    if (!found) { found = { x: v.x, len: 0, yMin: 1, yMax: 0 }; clusters.push(found); }
    found.len += v.len;
    found.yMin = Math.min(found.yMin, v.yn1);
    found.yMax = Math.max(found.yMax, v.yn2);
  });
  /* 纵向中声的竖笔从顶部起笔；带大终声时它只占上半截
     （截图里 적 的 ㅓ 竖笔只到中线，下半截是终声 ㄱ），
     长度门槛不能按贯到底算，不然中声会被漏判、终声横笔
     被误当成 ㅜ/ㅡ。ㅗ/ㅜ 的中央竖笔起笔在中下部，
     靠 yMin 挡住，落到横向判断。 */
  clusters = clusters.filter(function (c) {
    return c.len > 0.34 && c.yMax - c.yMin > 0.3 && c.yMin < 0.3 &&
      c.len > 0.6 * (c.yMax - c.yMin);
  }).sort(function (a, b) { return a.x - b.x; });
  /* 横向中声判断：最长横笔 + 贴着它的中央竖笔朝上 ㅗ / 朝下 ㅜ */
  function barVowel() {
    var bar = null, barLen = 0;
    hors.forEach(function (s) {
      /* 无终声时 ㅗ 的横笔就是最底下那根，不能按贴底排除；
         终声 ㄴ/ㄷ 的底横靠下面 endUp（左端升起的竖笔）挡 */
      if (s.y <= 0.35 || s.len < 0.1) return;
      var total = 0;
      hors.forEach(function (o) {
        if (Math.abs(o.y - s.y) < 0.1) total += o.len;
      });
      if (total > barLen) { barLen = total; bar = s; }
    });
    if (!bar || barLen <= 0.42) return null;
    var up = 0, down = 0, upX = [], downX = [], endDown = false, endUp = false;
    var barCx = (bar.x1 + bar.x2) / 2;
    verts.forEach(function (v) {
      /* 横笔右端垂下的竖笔是终声 ㄱ、左端升起的是终声 ㄴ，
         不是 ㅜ/ㅗ 的中央竖笔：认出这种形状就不拿这根横笔
         判中声（截图里 적 的终声 ㄱ 曾被误判成 ㅜ/ㅡ） */
      if (v.x > bar.x2 - 0.16 && v.yn1 < bar.y + 0.14 && v.yn2 > bar.y + 0.15) endDown = true;
      if (v.x < bar.x1 + 0.16 && v.yn2 > bar.y - 0.14 && v.yn1 < bar.y - 0.15) endUp = true;
      if (Math.abs(v.x - barCx) > 0.2) return;
      /* 中央竖笔两侧都要有横笔伸出去，贴边的不算 */
      if (v.x - bar.x1 < 0.12 || bar.x2 - v.x < 0.12) return;
      if (v.yn2 > bar.y - 0.14 && v.yn1 < bar.y - 0.08) {
        up += v.len;
        if (!upX.some(function (x) { return Math.abs(x - v.x) < 0.14; })) upX.push(v.x);
      } else if (v.yn1 < bar.y + 0.14 && v.yn2 > bar.y + 0.08) {
        down += v.len;
        if (!downX.some(function (x) { return Math.abs(x - v.x) < 0.14; })) downX.push(v.x);
      }
    });
    if (up > 0.16 && up >= down) return upX.length >= 2 ? "yo" : "o";
    if (down > 0.16) return downX.length >= 2 ? "yu" : "u";
    if (endDown || endUp) return null;
    return "eu";
  }
  var vowel = null;
  if (clusters.length) {
    /* 每根竖笔数紧贴它的短横笔：初声的长横笔/圆弧不算中声横笔。
       主竖优先选带向右横笔的（ㅏ/ㅐ），其次带向左横笔的（ㅓ/ㅔ），
       避免 ㅁ/ㅂ 的右边竖被误当成中声竖。 */
    /* 短横笔候选：除了并好的横段，整笔就是一根短横的也算——
       ㅓ/ㅏ 的短横常写得又短又斜、还没连上竖笔（截图里 적 的
       短横就是悬空的），只看横段会漏判成 ㅣ */
    var tickSegs = hors.slice();
    strokes.forEach(function (st) {
      if (st.length < 2) return;
      var a = st[0], b = st[st.length - 1];
      var dx = Math.abs(b[0] - a[0]) / W, dy = Math.abs(b[1] - a[1]) / H;
      if (dx < 0.05 || dx > 0.42 || dx < 1.7 * dy) return;
      tickSegs.push({ len: dx, y: ny((a[1] + b[1]) / 2),
        x1: nx(Math.min(a[0], b[0])), x2: nx(Math.max(a[0], b[0])) });
    });
    clusters.forEach(function (c) {
      c.tickR = []; c.tickL = [];
      tickSegs.forEach(function (s) {
        /* 短横写得靠上也算（截图里 적 的短横在上部 1/8 处，
           以前 y<0.16 直接漏判成 ㅣ）；整根不能太长，
           免得把终声的上横误认成中声短横 */
        /* y 上限 0.66：收音 ㅇ 的上弧、收音 ㄱ 的上横都在下部，
           以前算进短横把 생 的 ㅐ 误判成 ㅔ（tickL 多一条） */
        if (s.len < 0.05 || s.len > 0.42 || s.y < 0.05 || s.y > 0.66) return;
        var side = null;
        /* 近端离竖笔 0.36 以内都算贴着（悬空短横） */
        if (s.x1 > c.x - 0.3 && s.x1 < c.x + 0.22 && s.x2 > c.x + 0.08) side = c.tickR;
        else if (s.x2 < c.x + 0.1 && s.x2 > c.x - 0.36 && s.x1 < c.x - 0.08) side = c.tickL;
        if (!side) return;
        if (!side.some(function (y) { return Math.abs(y - s.y) < 0.14; })) side.push(s.y);
      });
    });
    var main = clusters.filter(function (c) { return c.tickR.length; })[0] ||
      clusters.filter(function (c) { return c.tickL.length; })[0] ||
      clusters[clusters.length - 1];
    var second = clusters.some(function (c) { return c.x > main.x + 0.12; });
    var tickR = main.tickR, tickL = main.tickL;
    /* 复合中声 ㅘ/ㅝ：左侧横笔还要带一根贴着它的竖笔（ㅗ/ㅜ 的竖），
       初声 ㅂ 的底横、终声 ㄱ 的上横都不算 */
    var leftBarLow = 0, leftBarHigh = 0;
    hors.forEach(function (s) {
      if (s.x2 > 0.58 || s.len < 0.2) return;
      var tickUp = verts.some(function (v) {
        return v.x < 0.52 && Math.abs(v.yn2 - s.y) < 0.1 && v.yn1 < s.y - 0.12 && v.len > 0.12;
      });
      var tickDown = verts.some(function (v) {
        return v.x < 0.52 && Math.abs(v.yn1 - s.y) < 0.1 && v.yn2 > s.y + 0.12 && v.len > 0.12;
      });
      if (s.y > 0.56 && s.y < 0.74 && tickUp) leftBarLow += s.len;
      if (s.y > 0.14 && s.y < 0.44 && tickDown) leftBarHigh += s.len;
    });
    if (second && tickR.length >= 2 && !tickL.length) vowel = "ae";
    else if (second && tickL.length >= 1) vowel = "e";
    else if (tickR.length >= 2 && !tickL.length) vowel = "ya";
    else if (tickR.length === 1 && !tickL.length) {
      vowel = second ? "ae" : leftBarLow > 0.22 ? "wa" : "a";
    } else if (tickL.length >= 2 && !tickR.length) vowel = "yeo";
    else if (tickL.length === 1 && !tickR.length) {
      vowel = leftBarHigh > 0.22 ? "wo" : "eo";
    } else if (!tickR.length && !tickL.length) {
      /* 没横笔的竖可能是 ㅣ，也可能是 ㅁ/ㄱ 的右边竖 + 横向中声 */
      vowel = barVowel() || "i";
    }
  } else {
    vowel = barVowel();
  }
  /* 终声证据：下部独立笔画（纯横笔是 ㅑ 第二横/中声横笔，不算）。
     终声常写得又大又宽、上横甚至从中线起笔（截图里 적 的 ㄱ
     占下大半个字），位置大小都放宽：起笔在上部以下、落点
     靠右下（ㄱ/ㄴ/ㄷ 这类终声的收笔都在右下）就算；
     最后两笔里有这种形状的也算（终声写得没贴底、
     中声竖笔反而更长时）。 */
  var finalEvidence = strokes.some(function (st, idx) {
    var sx = 1e9, sy = 1e9, ex = -1e9, ey = -1e9;
    st.forEach(function (pt) {
      if (pt[0] < sx) sx = pt[0];
      if (pt[0] > ex) ex = pt[0];
      if (pt[1] < sy) sy = pt[1];
      if (pt[1] > ey) ey = pt[1];
    });
    var top = ny(sy), bottom = ny(ey), h = (ey - sy) / H, w = (ex - sx) / W;
    if (top > 0.52 && h < 0.56 && w < 0.88 && w > 0.06 && h > 0.09 &&
        Math.hypot(ex - sx, ey - sy) > 0.12 * Math.hypot(W, H)) return true;
    var end = st[st.length - 1];
    var endsLowRight = ny(end[1]) > bottom - 0.16 && nx(end[0]) > nx(ex) - 0.2;
    if (!endsLowRight || w < 0.16 || h < 0.16) return false;
    if (top > 0.32 && bottom > 0.78 && h < 0.74 && w < 0.95) return true;
    return idx >= strokes.length - 2 && top > 0.36 && bottom > 0.64 && h < 0.64;
  });
  /* 终声形状：上横+右竖是 ㄱ 类，左竖+下横是 ㄴ，模板分不清时靠这个 */
  var finalType = null;
  if (finalEvidence) {
    /* 大终声的上横能到中线（y≈0.4），竖笔也从那里起笔，
       门槛按大终声放宽；中声竖笔从顶部起笔，不会误入 */
    var topBar = hors.some(function (s) {
      return s.y > 0.34 && s.y < 0.84 && s.len > 0.28 && s.len < 0.92;
    });
    var bottomBar = hors.some(function (s) {
      return s.y > 0.78 && s.len > 0.14 && s.len < 0.92;
    });
    var rightVert = verts.some(function (v) {
      return v.yn1 > 0.3 && v.x > 0.4 && v.len > 0.12;
    });
    var leftVert = verts.some(function (v) {
      return v.yn1 > 0.3 && v.x < 0.44 && v.len > 0.12;
    });
    var bottomBars = hors.filter(function (s) {
      return s.y > 0.76 && s.len > 0.14 && s.len < 0.92;
    }).length;
    if (bottomBars >= 2 && leftVert && rightVert) finalType = "b";
    else if (topBar && rightVert && !leftVert) finalType = "g";
    else if (bottomBar && leftVert && !rightVert) finalType = "n";
  }
  return { loop: loop, loops: loops, vowel: vowel,
    clusters: clusters.map(function (c) {
      return { x: c.x, len: c.len, tickR: c.tickR || [], tickL: c.tickL || [] };
    }),
    finalEvidence: finalEvidence, finalType: finalType,
    strokeCount: strokes.length };
}
var HW_VOWEL_PEN = {
  a: { "ㅏ": 0, "ㅑ": .8, "ㅐ": 1, "ㅒ": 1.5, "ㅘ": .9, "ㅙ": 1.4, "ㅚ": 1.2, "ㅣ": 1.3 },
  ya: { "ㅑ": 0, "ㅏ": .8, "ㅒ": .7, "ㅐ": 1.3, "ㅘ": 1.4 },
  ae: { "ㅐ": 0, "ㅒ": 1.2, "ㅏ": 1, "ㅑ": 1.2, "ㅙ": 1.2 },
  eo: { "ㅓ": 0, "ㅕ": .8, "ㅔ": 1, "ㅖ": 1.5, "ㅝ": .9, "ㅞ": 1.4, "ㅟ": 1.2, "ㅣ": 1.3 },
  yeo: { "ㅕ": 0, "ㅓ": .8, "ㅖ": .7, "ㅔ": 1.3 },
  e: { "ㅔ": 0, "ㅖ": 1.2, "ㅓ": 1, "ㅕ": 1.2, "ㅞ": 1.2 },
  ye: { "ㅖ": 0, "ㅔ": .8, "ㅕ": 1 },
  i: { "ㅣ": 0, "ㅏ": .9, "ㅓ": .9, "ㅐ": .8, "ㅔ": .8, "ㅢ": 1 },
  o: { "ㅗ": 0, "ㅛ": .8, "ㅘ": 1, "ㅙ": 1.3, "ㅚ": 1, "ㅡ": 1.1, "ㅜ": 1.7 },
  yo: { "ㅛ": 0, "ㅗ": .8 },
  u: { "ㅜ": 0, "ㅠ": .8, "ㅝ": 1, "ㅞ": 1.3, "ㅟ": 1, "ㅡ": 1.1, "ㅗ": 1.7 },
  yu: { "ㅠ": 0, "ㅜ": .8 },
  eu: { "ㅡ": 0, "ㅢ": .9, "ㅗ": 1, "ㅜ": 1 },
  wa: { "ㅘ": 0, "ㅙ": .8, "ㅏ": 1.2, "ㅗ": 1.4 },
  wo: { "ㅝ": 0, "ㅞ": .8, "ㅓ": 1.2, "ㅜ": 1.4 }
};
function hwFeaturePenalty(ch, feat) {
  var syl = decomposeSyllable(ch);
  var initial = syl ? syl.initial : (JUNGSEONG.indexOf(ch) >= 0 ? "" : ch);
  var medial = syl ? syl.medial : (JUNGSEONG.indexOf(ch) >= 0 ? ch : "");
  var final = syl ? syl.final : "";
  var pen = 0, loop = feat.loop;
  /* ㅇ 位置分开判：初声 ㅇ 的圈在左上/上部（아/어/오/우/이），
     收音 ㅇ 的圈在底部（영/왕/생），两个圈都出现时两边都给分；
     只有一个底部圈时不拿它罚初声 ㅇ、也不奖励无 ㅇ 初声 */
  var roundLoops = (feat.loops || []).filter(function (l) { return l.round; });
  var squareLoops = (feat.loops || []).filter(function (l) { return !l.round; });
  var topLoop = roundLoops.some(function (l) { return l.cy < 0.58; });
  var bottomLoop = roundLoops.some(function (l) { return l.cy >= 0.52; });
  var leftLoop = roundLoops.some(function (l) { return l.cx < 0.58 && l.cy < 0.68; });
  if (initial === "ㅇ") {
    if (topLoop || leftLoop) pen += -0.95;
    else if (roundLoops.length) pen += -0.35;
    else if (squareLoops.length) pen += 0.15;
    else pen += 1.05;
  } else if (initial === "ㅎ") {
    var hLoop = roundLoops.filter(function (l) { return l.cy > 0.3; })[0];
    if (hLoop) pen += hLoop.above > 0.08 ? -0.6 : -0.1;
    else if (squareLoops.length) pen += 0.3;
    else pen += 0.7;
  } else if ("ㅁㅂㅃ".indexOf(initial) >= 0 && initial) {
    if (squareLoops.length) pen += -0.45;
    else if (topLoop) pen += 0.85;
  } else if (topLoop && !(final === "ㅇ" && !leftLoop)) {
    /* 上部有圆圈却不是 ㅇ/ㅎ 初声：压下去，但比以前轻，
       写歪的 ㅁ/ㅂ 不至于把真字挤出候选 */
    pen += 1.55;
  }
  if (final === "ㅇ") {
    if (bottomLoop) pen += roundLoops.length >= 2 && initial === "ㅇ" ? -1.0 : -0.85;
    else if (roundLoops.length) pen += -0.2;
    else if (squareLoops.length) pen += 0.35;
    else pen += 0.8;
  } else if (syl && bottomLoop && initial !== "ㅇ" && initial !== "ㅎ" &&
      roundLoops.length >= 2) {
    pen += 0.9; /* 底部多一个圈，收音多半是 ㅇ */
  }
  if (!syl && ch === "ㅇ") pen += roundLoops.length ? -0.5 : 0.6;
  if (feat.vowel) {
    if (medial) {
      var table = HW_VOWEL_PEN[feat.vowel] || {};
      pen += table[medial] !== undefined ? table[medial] : 2.0;
    } else if (feat.strokeCount >= 2) {
      pen += 1.2;
    }
  }
  if (syl) {
    /* 终声形状都认出来了（ㄱ/ㄴ/ㅂ 类），无终声的候选压得更狠，
       免得 지/쭈 这类无终声字靠模板分挤掉真正的带终声字 */
    if (feat.finalEvidence && !final) pen += feat.finalType ? 1.45 : 1.1;
    else if (!feat.finalEvidence && final) pen += 0.85;
    if (feat.finalType === "g" && final) {
      pen += "ㄱㄲㅋ".indexOf(final) >= 0 ? -0.4 : final === "ㄴ" ? 1.2 : 0.3;
    } else if (feat.finalType === "n" && final) {
      pen += final === "ㄴ" ? -0.4 : "ㄱㄲㅋ".indexOf(final) >= 0 ? 1.2 : 0.3;
    } else if (feat.finalType === "b" && final) {
      pen += "ㅂㅁ".indexOf(final) >= 0 ? -0.5 : "ㄴㄷ".indexOf(final) >= 0 ? 0.8 : 0;
    }
  }
  var range = hwStrokeRange(ch);
  if (feat.strokeCount < range[0]) pen += Math.min(1.65, (range[0] - feat.strokeCount) * 0.55);
  else if (feat.strokeCount > range[1]) pen += Math.min(1.65, (feat.strokeCount - range[1]) * 0.55);
  return pen;
}
/* 手写上下文：复习/学习默写、听写、每课默写（中文默韩文）共用。
   typed 先归一化再数音节，系统键盘分解式/字母式输入时
   「下一个该写的音节」才对得上 */
function hwContextNow() {
  var ctxSess = UI.session, ctxTask = ctxSess && ctxSess.queue[0];
  if (ctxTask && ctxTask.round === "spell") {
    HW.context = ctxTask.word.ko;
    HW.typed = ctxSess.spellInput || "";
  } else if (UI.dict && UI.dict.items[UI.dict.idx]) {
    HW.context = UI.dict.items[UI.dict.idx].ko;
    HW.typed = UI.dict.spellInput || "";
  } else if (UI.view === "write" && UI.write && UI.write.dir === "zhko" &&
      UI.write.items[UI.write.focusIdx]) {
    HW.context = UI.write.items[UI.write.focusIdx].ko;
    HW.typed = UI.write.answers[UI.write.focusIdx] || "";
  }
  return {
    word: String(HW.context || "").replace(/\s/g, ""),
    typedLen: normalizeSpelling(HW.typed || "").length
  };
}
/* 单个音节（或字母）识别：返回按分排序的 [{ch, score}] */
function hwRecognizeStrokes(strokes, ctxWord, ctxNext) {
  var pts = hwStrokePoints(strokes, 1);
  if (pts.length < 4) return [];
  var norm = hwGridFromPoints(pts);
  var ink = [];
  for (var i = 0; i < norm.grid.length; i++) if (norm.grid[i]) ink.push(i);
  if (ink.length < 3) return [];
  var userDist = hwDist(norm.grid);
  var userComp = hwComponents(norm.grid);
  var userOrient = hwStrokeOrient(strokes);
  var feat = hwAnalyze(strokes);
  var featPen = {};
  var best = {};
  buildHWTemplates().forEach(function (t) {
    var sum = 0, j;
    for (j = 0; j < ink.length; j++) sum += t.dist[ink[j]];
    var fwd = sum / ink.length;
    sum = 0;
    for (j = 0; j < t.ink.length; j++) sum += userDist[t.ink[j]];
    var back = sum / t.ink.length;
    var orientDiff = 0;
    for (j = 0; j < 4; j++) orientDiff += Math.abs(userOrient[j] - t.orient[j]);
    if (featPen[t.ch] === undefined) featPen[t.ch] = hwFeaturePenalty(t.ch, feat);
    /* 上下文：正在拼的这个词的音节给一点优先（像输入法联想），
       下一个该写的音节优先更多；只是排序权重，写得完全不像
       还是排不进来，不会把答案直接塞到第一位 */
    var score = fwd + 1.15 * back
      + Math.abs(Math.log(norm.aspect / t.aspect)) * 1.6
      + Math.abs(Math.log(ink.length / t.ink.length)) * 0.9
      + Math.abs(userComp - t.comp) * 0.3
      + orientDiff / 2 * 1.8
      + featPen[t.ch]
      - (t.ch === ctxNext ? 0.55 : ctxWord.indexOf(t.ch) >= 0 ? 0.25 : 0);
    if (best[t.ch] === undefined || score < best[t.ch]) best[t.ch] = score;
  });
  return Object.keys(best).map(function (ch) {
    return { ch: ch, score: best[ch] };
  }).sort(function (a, b) { return a.score - b.score; });
}
/* 多音节分段：整词一排写在板上时，先按横向投影空白找音节
   分界（音节之间通常留缝），找不到缝再按笔画顺序找
   「新笔画整体跳到已写区域右边」的位置。分不出来就整块
   按一个音节认，不硬拆。 */
function hwSegmentStrokes(strokes) {
  var minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
  var boxes = strokes.map(function (st) {
    var b = { minX: 1e9, minY: 1e9, maxX: -1e9, maxY: -1e9, cx: 0 };
    st.forEach(function (pt) {
      if (pt[0] < b.minX) b.minX = pt[0];
      if (pt[0] > b.maxX) b.maxX = pt[0];
      if (pt[1] < b.minY) b.minY = pt[1];
      if (pt[1] > b.maxY) b.maxY = pt[1];
    });
    b.cx = (b.minX + b.maxX) / 2;
    if (b.minX < minX) minX = b.minX;
    if (b.maxX > maxX) maxX = b.maxX;
    if (b.minY < minY) minY = b.minY;
    if (b.maxY > maxY) maxY = b.maxY;
    return b;
  });
  var W = maxX - minX, H = Math.max(1, maxY - minY);
  if (strokes.length < 4 || W < 1.35 * H) return [strokes];
  function splitAt(cutX, list) {
    var left = [], right = [];
    list.forEach(function (st, i) {
      (boxes[strokes.indexOf(st)].cx < cutX ? left : right).push(st);
    });
    return [left, right];
  }
  function segWidth(list) {
    var a = 1e9, b = -1e9;
    list.forEach(function (st) {
      var bx = boxes[strokes.indexOf(st)];
      if (bx.minX < a) a = bx.minX;
      if (bx.maxX > b) b = bx.maxX;
    });
    return b - a;
  }
  function trySplit(list, depth) {
    if (depth >= 5 || list.length < 4) return [list];
    var pts = hwStrokePoints(list, 1);
    var a = 1e9, b = -1e9;
    pts.forEach(function (pt) {
      if (pt[0] < a) a = pt[0];
      if (pt[0] > b) b = pt[0];
    });
    if (b - a < 1.35 * H) return [list];
    /* 投影空白：找最宽的竖直空白带，两边都得够一个音节宽 */
    var binW = Math.max(3, H / 48);
    var nb = Math.ceil((b - a) / binW) + 1;
    var col = new Array(nb).fill(0);
    pts.forEach(function (pt) {
      col[Math.min(nb - 1, Math.floor((pt[0] - a) / binW))]++;
    });
    var bestGap = null, runStart = -1;
    for (var i = 0; i <= nb; i++) {
      if (i < nb && col[i] === 0) { if (runStart < 0) runStart = i; }
      else if (runStart >= 0) {
        var gapW = (i - runStart) * binW;
        var cut = a + (runStart + i) / 2 * binW;
        if (runStart > 0 && i < nb && gapW >= Math.max(9, 0.13 * H) &&
            cut - a >= 0.38 * H && b - cut >= 0.38 * H &&
            (!bestGap || gapW > bestGap.gapW)) {
          bestGap = { cut: cut, gapW: gapW };
        }
        runStart = -1;
      }
    }
    var parts = null;
    if (bestGap) parts = splitAt(bestGap.cut, list);
    else {
      /* 没缝：按笔画顺序，找新音节起笔跳到右边的位置 */
      var segMaxX = -1e9, segMinX = 1e9, bestAt = -1, bestJump = 0;
      for (var k = 0; k < list.length; k++) {
        var bx = boxes[strokes.indexOf(list[k])];
        if (k >= 2 && k <= list.length - 2 &&
            segMaxX - segMinX >= 0.42 * H && segMaxX - segMinX <= 1.45 * H &&
            bx.minX > segMaxX - 0.06 * H) {
          var jump = bx.minX - segMaxX;
          if (jump > bestJump) { bestJump = jump; bestAt = k; }
        }
        if (bx.maxX > segMaxX) segMaxX = bx.maxX;
        if (bx.minX < segMinX) segMinX = bx.minX;
      }
      if (bestAt > 0) parts = [list.slice(0, bestAt), list.slice(bestAt)];
    }
    if (!parts || parts[0].length < 2 || parts[1].length < 2 ||
        segWidth(parts[0]) < 0.3 * H || segWidth(parts[1]) < 0.3 * H) {
      return [list];
    }
    return trySplit(parts[0], depth + 1).concat(trySplit(parts[1], depth + 1));
  }
  /* 笔画顺序 DP 分段（主路）：音节都是一个写完再写下一个，
     分段 = 连续笔画组。每段宽应接近一个音节宽（~0.92H）、
     段间不重叠、中心逐段右移；投影空白法会把 ㅘ 这类宽中声
     的内部空白误当音节分界（전화번호 的 화 被切走右半），
     DP 按整段形状打分避开。DP 分不出来再退回投影法。 */
  function dpSegment() {
    var n = strokes.length;
    var estK = Math.round(W / (0.92 * H));
    if (estK < 2 || estK > 6) return null;
    function segBox(a, b) {
      var bx = { minX: 1e9, maxX: -1e9, minY: 1e9, maxY: -1e9 };
      for (var i = a; i < b; i++) {
        if (boxes[i].minX < bx.minX) bx.minX = boxes[i].minX;
        if (boxes[i].maxX > bx.maxX) bx.maxX = boxes[i].maxX;
        if (boxes[i].minY < bx.minY) bx.minY = boxes[i].minY;
        if (boxes[i].maxY > bx.maxY) bx.maxY = boxes[i].maxY;
      }
      bx.w = bx.maxX - bx.minX;
      bx.h = bx.maxY - bx.minY;
      bx.cx = (bx.minX + bx.maxX) / 2;
      return bx;
    }
    var best = null;
    [estK, estK - 1, estK + 1].forEach(function (k) {
      if (k < 2 || k > 6) return;
      /* dp[i][j] = 前 i 笔分 j 段的最小代价 */
      var dp = [], from = [];
      for (var i = 0; i <= n; i++) { dp.push(new Array(k + 1).fill(Infinity)); from.push(new Array(k + 1).fill(-1)); }
      dp[0][0] = 0;
      for (var j = 1; j <= k; j++) {
        for (var end = j * 2; end <= n - (k - j) * 2; end++) {
          for (var start = (j - 1) * 2; start <= end - 2; start++) {
            if (!isFinite(dp[start][j - 1])) continue;
            if (end - start > 10) continue;
            var bx = segBox(start, end);
            if (bx.w < 0.32 * H || bx.w > 1.55 * H || bx.h < 0.32 * H) continue;
            var cost = Math.abs(bx.w - 0.92 * H) / H * 1.1;
            if (start > 0) {
              var prev = segBox(from[start][j - 1] >= 0 ? from[start][j - 1] : 0, start);
              var gap = bx.minX - prev.maxX;
              if (gap < -0.12 * H) cost += (-gap / H) * 2.2;
              else cost -= Math.min(Math.max(gap, 0), 0.3 * H) / H * 0.6;
              if (bx.cx < prev.cx + 0.32 * H) cost += 1.6;
            }
            if (dp[start][j - 1] + cost < dp[end][j]) {
              dp[end][j] = dp[start][j - 1] + cost;
              from[end][j] = start;
            }
          }
        }
      }
      if (!isFinite(dp[n][k])) return;
      var avg = dp[n][k] / k;
      if (best && avg >= best.avg) return;
      var cuts = [], at = n;
      for (var jj = k; jj >= 1; jj--) { cuts.unshift(from[at][jj]); at = from[at][jj]; }
      cuts.push(n);
      var parts = [];
      for (var c = 0; c < k; c++) parts.push(strokes.slice(cuts[c], cuts[c + 1]));
      best = { avg: avg, parts: parts };
    });
    return best && best.avg < 0.85 ? best.parts : null;
  }
  var dpSegs = dpSegment();
  if (dpSegs) return dpSegs;
  var segs = trySplit(strokes, 0);
  return segs.length > 1 ? segs : [strokes];
}
function recognizeHW() {
  if (!HW.strokes.length) { HW.cands = []; HW.segments = 1; return; }
  var ctx = hwContextNow();
  ensureHWChars(ctx.word);
  var segs = hwSegmentStrokes(HW.strokes);
  HW.segments = segs.length;
  if (segs.length === 1) {
    var ranked = hwRecognizeStrokes(HW.strokes, ctx.word,
      ctx.word.charAt(ctx.typedLen));
    HW.cands = ranked.slice(0, 8).map(function (r) { return r.ch; });
    return;
  }
  /* 多音节：逐段识别（每段对上正在拼的词的对应音节），
     候选给整词组合——每段第一名拼一个，另加逐段换第二/
     第三名的组合，按总分排，点一个整词填入 */
  var perSeg = segs.map(function (seg, i) {
    return hwRecognizeStrokes(seg, ctx.word,
      ctx.word.charAt(ctx.typedLen + i)).slice(0, 4);
  });
  if (perSeg.some(function (r) { return !r.length; })) {
    var fallback = hwRecognizeStrokes(HW.strokes, ctx.word,
      ctx.word.charAt(ctx.typedLen));
    HW.segments = 1;
    HW.cands = fallback.slice(0, 8).map(function (r) { return r.ch; });
    return;
  }
  var combos = [];
  function addCombo(picks) {
    var text = picks.map(function (r) { return r.ch; }).join("");
    var score = picks.reduce(function (n, r) { return n + r.score; }, 0);
    /* 拼出来正好是正在拼的词的下一段，额外优先一点 */
    if (ctx.word.slice(ctx.typedLen, ctx.typedLen + text.length) === text) {
      score -= 0.8;
    }
    if (!combos.some(function (c) { return c.text === text; })) {
      combos.push({ text: text, score: score });
    }
  }
  var base = perSeg.map(function (r) { return r[0]; });
  addCombo(base);
  perSeg.forEach(function (ranked, i) {
    ranked.slice(1).forEach(function (alt) {
      var picks = base.slice();
      picks[i] = alt;
      addCombo(picks);
    });
  });
  combos.sort(function (a, b) { return a.score - b.score; });
  HW.cands = combos.slice(0, 6).map(function (c) { return c.text; });
}
function hwCandsHTML() {
  if (!HW.cands.length) {
    return '<span class="hw-hint">在下面写一个音节或字母，停笔后点候选填入；' +
      '整词也可以一排写完，会按音节分段识别</span>';
  }
  var segNote = HW.segments > 1
    ? '<span class="hw-seg">已按 ' + HW.segments + ' 个音节分段，点候选整词填入</span>'
    : "";
  return segNote + HW.cands.map(function (c, i) {
    return '<button type="button" class="hw-cand' + (i === 0 ? " best" : "") +
      (c.length > 1 ? " multi" : "") +
      '" aria-label="填入 ' + esc(c) + '" data-action="hw-pick" data-ch="' + esc(c) + '">' + esc(c) + "</button>";
  }).join("");
}
function handwritingHTML() {
  return '<div class="hw-wrap' + studyPopClass() + '" role="group" aria-label="手写韩语输入">' +
    '<div class="hw-cands" id="hw-cands">' + hwCandsHTML() + "</div>" +
    '<div class="hw-pad-wrap"><canvas id="hw-pad" class="hw-pad" aria-label="手写板：在这里写韩语音节或字母"></canvas></div>' +
    '<div class="hw-tools">' +
    '<button type="button" data-action="hw-undo" aria-label="撤销上一笔">' + icon("undo", 16) + "撤销一笔</button>" +
    '<button type="button" data-action="hw-clear" aria-label="清空手写板">清空</button>' +
    '<button type="button" data-action="hw-back" aria-label="退格，删掉输入的最后一个字母">' + icon("del", 16) + "退格</button>" +
    "</div></div>";
}
function syncHWCands() {
  var el = document.getElementById("hw-cands");
  if (el) el.innerHTML = hwCandsHTML();
}
function drawHW() {
  var cv = document.getElementById("hw-pad");
  if (!cv || !cv.width || !HW.w) return;
  var ctx = cv.getContext("2d");
  var dpr = cv.width / HW.w;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, HW.w, HW.h);
  ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.lineWidth = 5;
  ctx.strokeStyle = HW.color || "#22302a";
  HW.strokes.forEach(function (st) {
    if (!st.length) return;
    ctx.beginPath();
    ctx.moveTo(st[0][0], st[0][1]);
    if (st.length === 1) ctx.lineTo(st[0][0] + 0.1, st[0][1] + 0.1);
    else for (var i = 1; i < st.length; i++) ctx.lineTo(st[i][0], st[i][1]);
    ctx.stroke();
  });
}
/* 每次 render 后画布都是新的：按当前尺寸重设并把已写笔画画回去、重新绑笔 */
function initHWPad() {
  var cv = document.getElementById("hw-pad");
  if (!cv) return;
  var rect = cv.getBoundingClientRect();
  if (rect.width < 10) return;
  if (HW.w && HW.strokes.length && Math.abs(rect.width - HW.w) > 1) {
    var rx = rect.width / HW.w, ry = rect.height / HW.h;
    HW.strokes = HW.strokes.map(function (st) {
      return st.map(function (pt) { return [pt[0] * rx, pt[1] * ry]; });
    });
  }
  HW.w = rect.width; HW.h = rect.height;
  var dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = Math.round(rect.width * dpr);
  cv.height = Math.round(rect.height * dpr);
  HW.color = (getComputedStyle(document.documentElement).getPropertyValue("--text") || "").trim() || "#22302a";
  drawHW();
  if (cv.dataset.bound) return;
  cv.dataset.bound = "1";
  function pos(e) {
    var r = cv.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  }
  cv.addEventListener("pointerdown", function (e) {
    e.preventDefault();
    try { cv.setPointerCapture(e.pointerId); } catch (err) { /* 忽略 */ }
    if (HW.timer) { clearTimeout(HW.timer); HW.timer = null; }
    HW.drawing = [pos(e)];
    HW.strokes.push(HW.drawing);
    drawHW();
  });
  cv.addEventListener("pointermove", function (e) {
    if (!HW.drawing) return;
    e.preventDefault();
    var pt = pos(e), last = HW.drawing[HW.drawing.length - 1];
    if (Math.hypot(pt[0] - last[0], pt[1] - last[1]) < 1.6) return;
    HW.drawing.push(pt);
    drawHW();
  });
  function endStroke() {
    if (!HW.drawing) return;
    HW.drawing = null;
    drawHW();
    if (HW.timer) clearTimeout(HW.timer);
    /* 停笔一小会儿再识别，给多笔画音节留出写下一笔的时间 */
    HW.timer = setTimeout(function () {
      HW.timer = null;
      recognizeHW();
      syncHWCands();
    }, 380);
  }
  cv.addEventListener("pointerup", endStroke);
  cv.addEventListener("pointercancel", endStroke);
  cv.addEventListener("contextmenu", function (e) { e.preventDefault(); });
}

/* ---------- quiz helpers ---------- */
function shuffle(arr) {
  var a = arr.slice();
  for (var i = a.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}
function jamoSet(ko) {
  var set = {};
  for (var i = 0; i < ko.length; i++) {
    var code = ko.charCodeAt(i) - 0xac00;
    if (code < 0 || code > 11171) continue;
    set["i" + Math.floor(code / 588)] = true;
    set["m" + Math.floor((code % 588) / 28)] = true;
    if (code % 28) set["f" + (code % 28)] = true;
    set[ko[i]] = true;
  }
  return set;
}
var jamoCache = {};
function jamoSetOf(word) {
  return jamoCache[word.id] || (jamoCache[word.id] = jamoSet(word.ko));
}
function optionWords(word, pool) {
  var target = jamoSetOf(word);
  var scored = pool.filter(function (w) {
    return w.id !== word.id && w.ko !== word.ko && w.meaning !== word.meaning;
  }).map(function (w) {
    var set = jamoSetOf(w), shared = 0;
    Object.keys(set).forEach(function (j) { if (target[j]) shared++; });
    var lenDiff = Math.abs(w.ko.length - word.ko.length);
    return { w: w, score: shared * 2 + (w.pos === word.pos ? 4 : 0) + (w.lesson === word.lesson ? 2 : 0) +
      (Math.abs(w.lesson - word.lesson) <= 2 ? 1 : 0) - lenDiff * 1.5 + Math.random() * 2 };
  }).sort(function (a, b) { return b.score - a.score; });
  var picked = [];
  for (var i = 0; i < scored.length && picked.length < 3; i++) {
    var w = scored[i].w;
    if (!picked.some(function (p) { return p.meaning === w.meaning; })) picked.push(w);
  }
  return shuffle([word].concat(picked));
}
/* 判题统一归一化：默写 / 听写 / 音节拼图 / 手写共用同一把尺子。
   以前只做裸字符串比较，군인、국적 明明拼对也会被判「拼写不对」：
   系统韩语键盘送进来的韩文可能是分解式（군인）或字母序列
   （ㄱㅜㄴㅇㅣㄴ），和词库里的组合式音节长得一样、编码不同。
   现在判题前先归一化：NFC 组合、兼容字母按组字规则拼成音节、
   零宽字符去掉，空格 / 标点 / 英文大小写（COEX몰）不算拼写差别。 */
function normalizeSpelling(s) {
  var t = String(s == null ? "" : s);
  if (t.normalize) t = t.normalize("NFC");
  t = t.replace(/[​-‍﻿]/g, "");
  var out = "";
  for (var i = 0; i < t.length; i++) {
    var ch = t[i], code = ch.charCodeAt(0);
    if (code >= 0x3131 && code <= 0x3163) out = hangulKeyInput(out, ch);
    else out += ch;
  }
  return out.replace(/[\s.。?？!！,，\-/()（）]/g, "").toLowerCase().trim();
}
/* 答错时把「你写的」和正确答案逐音节对照，写错的音节标红划线，
   免得只看到「拼写不对」不知道差在哪（如 구닌 和 군인） */
function spellMineHTML(mine, ko) {
  var a = normalizeSpelling(mine).split(""), b = normalizeSpelling(ko).split("");
  if (!a.length) return "";
  var spans = a.map(function (c, i) {
    return '<span' + (c === b[i] ? "" :
      ' style="color:var(--danger);text-decoration:underline;text-underline-offset:4px"') +
      ">" + esc(c) + "</span>";
  }).join("");
  return '<p class="small muted" style="margin:.625rem 0 0">你写的：' +
    '<span style="font-size:1.25rem;font-weight:600">' + spans + "</span></p>";
}

/* ---------- 洛币奖励 ----------
   每学满10个新词 +10（累计里程碑，已发档位落盘不重复发）；
   每天签到 +50（点签到卡，或完成当日 Learn/Review 自动签到，同日只发一次）。
   余额、明细、待提示奖励都随 DB 存 localStorage。
   兑换：18 个虚拟形象，首次免费任选只限最初 4 个基础形象（其余基础 300），新形象每个 1000 洛币。
   装备的形象同时是站在界面底部的桌面小宠物（巡逻蹦跳、摸头喂食、拎起掉落弹跳、答对庆祝、可隐藏）。 */
var COIN_PER_10_WORDS = 10, COIN_CHECKIN = 50, AVATAR_PRICE = 300, AVATAR_PRICE_NEW = 1000;
var MOVE_REWARD_AMOUNT = 500; /* 搬站补偿：每账号一次，服务端标记防重复（见 claimMoveReward） */
function freshCoins(learnedBaseline) {
  var base = Math.max(0, learnedBaseline | 0);
  return { balance: 0, learnedTotal: base, milestonesPaid: Math.floor(base / 10),
    checkinDates: {}, ledger: [], pending: [], moveRewardClaims: {} };
}
function sanitizeCoinGain(arr) {
  if (!Array.isArray(arr)) return [];
  return arr.filter(function (e) { return e && isFinite(e.delta) && e.delta > 0; })
    .map(function (e) {
      return { delta: Math.floor(e.delta),
        kind: e.kind === "checkin" || e.kind === "review" || e.kind === "move" ? e.kind : "learn",
        note: typeof e.note === "string" ? e.note.slice(0, 60) : "" };
    });
}
function sanitizeCoins(raw, progress) {
  /* 存量用户不补发过去的里程碑：以当前已学词数为基线，从下一个10词档位开始发 */
  var learned = 0;
  if (progress) Object.keys(progress).forEach(function (id) {
    var pr = progress[id]; if (pr && pr.nextReview) learned++;
  });
  var c = freshCoins(learned);
  if (!raw || typeof raw !== "object") return c;
  if (isFinite(raw.balance)) c.balance = Math.max(0, Math.floor(raw.balance));
  if (isFinite(raw.learnedTotal)) c.learnedTotal = Math.max(learned, Math.floor(raw.learnedTotal));
  if (isFinite(raw.milestonesPaid)) c.milestonesPaid = Math.max(0, Math.floor(raw.milestonesPaid));
  else c.milestonesPaid = Math.floor(c.learnedTotal / 10);
  /* 已发档位不能超过累计新词能达到的档位，防止坏数据吞掉之后的奖励 */
  c.milestonesPaid = Math.min(c.milestonesPaid, Math.floor(c.learnedTotal / 10));
  if (raw.checkinDates && typeof raw.checkinDates === "object") {
    Object.keys(raw.checkinDates).forEach(function (d) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(d) && raw.checkinDates[d]) c.checkinDates[d] = true;
    });
  }
  if (Array.isArray(raw.ledger)) {
    c.ledger = raw.ledger.filter(function (e) {
      return e && isFinite(e.delta) && typeof e.note === "string";
    }).map(function (e) {
      return { at: isFinite(e.at) ? e.at : 0, date: typeof e.date === "string" ? e.date : "",
        delta: Math.floor(e.delta),
        kind: e.kind === "checkin" || e.kind === "exchange" || e.kind === "review" ||
          e.kind === "move" ? e.kind : "learn",
        note: e.note.slice(0, 60), balance: isFinite(e.balance) ? Math.floor(e.balance) : null };
    }).slice(-300);
  }
  c.pending = sanitizeCoinGain(raw.pending);
  /* 本机已记过搬站补偿的账号 {小写ID: 领取时间}：服务端确认前
     重复 claim 靠它去重，同一台设备同一账号绝不记第二笔 */
  if (raw.moveRewardClaims && typeof raw.moveRewardClaims === "object" &&
      !Array.isArray(raw.moveRewardClaims)) {
    Object.keys(raw.moveRewardClaims).slice(0, 50).forEach(function (k) {
      var name = String(k).trim().toLowerCase();
      var at = Number(raw.moveRewardClaims[k]);
      if (/^[a-z][a-z0-9_-]{4,23}$/.test(name) && isFinite(at) && at > 0) {
        c.moveRewardClaims[name] = Math.floor(at);
      }
    });
  }
  return c;
}
function ensureCoins() {
  if (!DB.coins || typeof DB.coins !== "object") DB.coins = sanitizeCoins(null, DB.progress);
  return DB.coins;
}
function coinBalance() { return ensureCoins().balance; }
function coinClaimedToday() { return !!ensureCoins().checkinDates[todayStr()]; }
function coinNextIn() { return 10 - (ensureCoins().learnedTotal % 10); }
function coinIco(lg) {
  return '<span class="coin-ico' + (lg ? " lg" : "") + '" aria-hidden="true">洛</span>';
}
function grantCoins(delta, kind, note, immediate) {
  var c = ensureCoins();
  c.balance += delta;
  c.ledger.push({ at: Date.now(), date: todayStr(), delta: delta, kind: kind, note: note, balance: c.balance });
  if (c.ledger.length > 300) c.ledger = c.ledger.slice(-300);
  /* 学习中发的先记 pending，结算页统一提示；切后台被回收也不会丢提示 */
  if (!immediate) c.pending.push({ delta: delta, kind: kind, note: note });
  persist(); flushPersist();
}
function takeCoinPending() {
  var c = ensureCoins();
  var p = c.pending || [];
  if (p.length) { c.pending = []; persist(); flushPersist(); }
  return p;
}
function coinGainNotice(gain) {
  var total = gain.reduce(function (n, g) { return n + g.delta; }, 0);
  var why = gain.map(function (g) { return g.note + " +" + g.delta; }).join(" · ");
  return "获得 +" + total + " 洛币（" + why + "），余额 " + coinBalance() + "。";
}

/* ---------- 虚拟形象 ---------- */
function avatarById(id) {
  for (var i = 0; i < AVATARS.length; i++) if (AVATARS[i].id === id) return AVATARS[i];
  return null;
}
function freshAvatars() {
  return { owned: [], equipped: null, freeClaimed: false, pickDismissed: false,
    pet: { x: null, y: null, hidden: false, tucked: null } };
}
function sanitizeAvatars(raw) {
  var a = freshAvatars();
  if (!raw || typeof raw !== "object") return a;
  if (Array.isArray(raw.owned)) {
    raw.owned.forEach(function (id) {
      if (avatarById(id) && a.owned.indexOf(id) < 0) a.owned.push(id);
    });
  }
  /* 免费首选只认 freeClaimed：先兑换新形象，之后仍可在最初 4 个里免费选一个 */
  a.freeClaimed = !!raw.freeClaimed;
  a.pickDismissed = !!raw.pickDismissed;
  a.equipped = a.owned.indexOf(raw.equipped) >= 0 ? raw.equipped : (a.owned[0] || null);
  /* 小宠物：位置（视口比例）、隐藏开关、缩进边缘方向都记住 */
  if (raw.pet && typeof raw.pet === "object") {
    if (typeof raw.pet.x === "number" && isFinite(raw.pet.x)) a.pet.x = Math.min(1, Math.max(0, raw.pet.x));
    if (typeof raw.pet.y === "number" && isFinite(raw.pet.y)) a.pet.y = Math.min(1, Math.max(0, raw.pet.y));
    a.pet.hidden = !!raw.pet.hidden;
    if (["left", "right", "top", "bottom"].indexOf(raw.pet.tucked) >= 0) a.pet.tucked = raw.pet.tucked;
  }
  return a;
}
function ensurePet() {
  var a = ensureAvatars();
  if (!a.pet || typeof a.pet !== "object") a.pet = { x: null, y: null, hidden: false, tucked: null };
  return a.pet;
}
function ensureAvatars() {
  if (!DB.avatars || typeof DB.avatars !== "object") DB.avatars = sanitizeAvatars(null);
  return DB.avatars;
}
function equippedAvatar() { return avatarById(ensureAvatars().equipped); }
function avatarFreeAvailable() { return !ensureAvatars().freeClaimed; }
/* 免费任选只限最初 4 个基础形象；其余基础形象 300 洛币，新形象 1000 洛币 */
function avatarFreeEligible(av) { return !!av && !!av.free && avatarFreeAvailable(); }
function avatarPrice(av) { return av && av.free ? AVATAR_PRICE : AVATAR_PRICE_NEW; }
function recordCoinLedger(delta, kind, note) {
  var c = ensureCoins();
  c.ledger.push({ at: Date.now(), date: todayStr(), delta: delta, kind: kind, note: note, balance: c.balance });
  if (c.ledger.length > 300) c.ledger = c.ledger.slice(-300);
}
/* 领取/兑换一个形象并立即装备；返回结果文案，失败不扣币、不改状态 */
function claimOrBuyAvatar(id) {
  var av = avatarById(id);
  if (!av) return null;
  var a = ensureAvatars(), c = ensureCoins();
  if (a.owned.indexOf(id) >= 0) {
    a.equipped = id;
    ensurePet().hidden = false; ensurePet().tucked = null;
    persist(); flushPersist();
    return "已装备「" + av.name + "」，主页头像换好了。";
  }
  if (avatarFreeEligible(av)) {
    a.freeClaimed = true;
    a.owned.push(id);
    a.equipped = id;
    ensurePet().hidden = false; ensurePet().tucked = null;
    recordCoinLedger(0, "exchange", "免费领取形象 · " + av.name);
    persist(); flushPersist();
    return "免费领取了「" + av.name + "」并已装备，它已变成桌面小宠物在界面底部陪你。基础形象每个 " +
      AVATAR_PRICE + " 洛币，新形象每个 " + AVATAR_PRICE_NEW + " 洛币。";
  }
  var price = avatarPrice(av);
  if (c.balance < price) {
    return "洛币不够：兑换「" + av.name + "」要 " + price + " 洛币，还差 " +
      (price - c.balance) + "。签到和学新词都能赚。";
  }
  c.balance -= price;
  a.owned.push(id);
  a.equipped = id;
  ensurePet().hidden = false; ensurePet().tucked = null;
  recordCoinLedger(-price, "exchange", "兑换形象 · " + av.name);
  persist(); flushPersist();
  return "兑换成功：「" + av.name + "」已装备，花了 " + price + " 洛币，余额 " + c.balance + "。" +
    (avatarFreeAvailable() ? "最初 4 个基础形象里还能免费选一个。" : "");
}

/* ---------- persistent state (this device only) ---------- */
var STORE_KEY = "han-yu-dan-ci-offline-v1";
var DEFAULT_SETTINGS = { dailyNew: 20, dailyOrder: "normal", autoPlay: true, spellingEnabled: true, soundFx: true, vibrateOnWrong: true, rate: 1, wallpaper: "coast",
  /* 自选背景图：压缩后的 data URL 存在本机设置里，刷新/重开都在，可删除 */
  customWallpaper: "", customWallpaperTone: "", customWallpaperName: "",
  /* 背景音乐：开关 / 当前曲目（内置 id 或 imported:<本地id>）/ 响度 0-1 /
     播放模式 loop 单曲循环、natural 自然切换（播完自动下一首） */
  bgmOn: true, bgmTrack: "gymnopedie", bgmVolume: 0.22, bgmMode: "natural", bgmVolTuned: false };
function emptyState() { return { progress: {}, studyDays: {}, phraseFavs: [], coins: freshCoins(0), avatars: freshAvatars(), dictation: {}, writeStats: {}, tenPending: [], settings: Object.assign({}, DEFAULT_SETTINGS, { bgmVolTuned: true }) }; }
/* 听写统计：每课 {done 答题数, correct 答对数, rounds 完成轮数, bestPct 最好一轮正确率} */
function sanitizeDictation(raw) {
  var out = {};
  if (!raw || typeof raw !== "object") return out;
  Object.keys(raw).forEach(function (k) {
    var v = raw[k];
    if (!v || typeof v !== "object" || !/^(1[0-6]|[1-9])$/.test(k)) return;
    out[k] = {
      done: Math.max(0, v.done | 0), correct: Math.max(0, v.correct | 0),
      rounds: Math.max(0, v.rounds | 0),
      bestPct: Math.min(100, Math.max(0, v.bestPct | 0))
    };
  });
  return out;
}
/* 默写统计：每课每方向 {done 答题数, correct 答对数, rounds 默写次数,
   bestPct 最好正确率, lastPct 上次正确率}，键为 "课-方向" */
function sanitizeWriteStats(raw) {
  var out = {};
  if (!raw || typeof raw !== "object") return out;
  Object.keys(raw).forEach(function (k) {
    var v = raw[k];
    if (!v || typeof v !== "object" || !/^(1[0-6]|[1-9])-(zhko|kozh)$/.test(k)) return;
    out[k] = {
      done: Math.max(0, v.done | 0), correct: Math.max(0, v.correct | 0),
      rounds: Math.max(0, v.rounds | 0),
      bestPct: Math.min(100, Math.max(0, v.bestPct | 0)),
      lastPct: Math.min(100, Math.max(0, v.lastPct | 0))
    };
  });
  return out;
}
function sanitizeState(raw) {
  var s = emptyState();
  if (!raw || typeof raw !== "object") return s;
  if (raw.progress && typeof raw.progress === "object") s.progress = raw.progress;
  /* 词表迁移：换课/改写法的词把旧id进度迁到新id，保留学习记录。
     l4-큰 은행 是词库修正前的旧写法（搭配曾写「大银行」），
     进度和搭配收藏一并迁到 l4-은행，不丢记录。
     v1.19 按单词表调整1–8课、新增9–16课：被删掉但在别的课还有的词
     （주다、칠판、저기、너무、많다、백 等）和改了写法的词
     （반갑습니다→만나서 반갑습니다、아르바이트하다→아르바이트、
     농구→농구를 하다、여행하다→여행을 하다）进度一并迁过去；
     表里没有的旧词进度仍留在本机记录里，不清掉。 */
  var WORD_ID_MIGRATION = { "l4-큰 은행": "l4-은행", "l6-떡볶이": "l7-떡볶이", "l7-가깝다": "l8-가깝다", "l7-너무": "l11-너무", "l7-아주": "l6-아주", "l7-전화하다": "l6-전화하다", "l7-정말": "l8-정말", "l7-좋다": "l6-좋다", "l7-크다": "l8-크다", "l8-기다리다": "l6-기다리다", "l8-노래": "l6-노래", "l8-바다": "l7-바다", "l8-반": "l4-반", "l8-재미없다": "l7-재미없다", "l8-재미있다": "l7-재미있다", "l8-점심": "l6-점심", "l1-반갑습니다": "l1-만나서 반갑습니다", "l1-사람": "l9-사람/명-분", "l2-주다": "l6-주다", "l2-칠판": "l13-칠판", "l2-있다": "l9-있다-계시다", "l3-아르바이트하다": "l3-아르바이트", "l3-노래방": "l8-노래방에 가다", "l4-저기": "l8-저기", "l6-너무": "l11-너무", "l6-많다": "l8-많다", "l6-백": "l9-백", "l8-농구": "l8-농구를 하다", "l8-여행하다": "l8-여행을 하다" };
  Object.keys(WORD_ID_MIGRATION).forEach(function (oldId) {
    if (s.progress[oldId] && !s.progress[WORD_ID_MIGRATION[oldId]]) {
      s.progress[WORD_ID_MIGRATION[oldId]] = s.progress[oldId];
    }
    delete s.progress[oldId];
  });
  /* 绿点只认个数：存量数据统一成前缀掩码（0点=0，1点=1，2点=3，3点=7），
     下一关由点数决定，不会再出现亮着2点却排第一关 */
  Object.keys(s.progress).forEach(function (id) {
    var p = s.progress[id];
    if (p && typeof p === "object") p.dots = canonicalDots(p.dots || 0);
  });
  if (raw.studyDays && typeof raw.studyDays === "object") s.studyDays = raw.studyDays;
  s.coins = sanitizeCoins(raw.coins, s.progress);
  s.avatars = sanitizeAvatars(raw.avatars);
  s.dictation = sanitizeDictation(raw.dictation);
  s.writeStats = sanitizeWriteStats(raw.writeStats);
  /* 每学满十个新词弹窗默写：还没凑满十个的新词 id 攒在这里，
     凑满弹过一次就从队列里拿掉，刷新/重进不会重复弹同一批 */
  if (Array.isArray(raw.tenPending)) {
    var tenSeen = {};
    s.tenPending = raw.tenPending.filter(function (id) {
      if (typeof id !== "string" || tenSeen[id]) return false;
      tenSeen[id] = 1;
      return true;
    }).slice(-50);
  }
  if (Array.isArray(raw.phraseFavs)) {
    s.phraseFavs = raw.phraseFavs.filter(function (k) { return typeof k === "string"; });
    s.phraseFavs = s.phraseFavs.map(function (k) {
      var cut = k.lastIndexOf("|");
      var mig = cut > 0 && WORD_ID_MIGRATION[k.slice(0, cut)];
      return mig ? mig + k.slice(cut) : k;
    });
  }
  if (raw.settings && typeof raw.settings === "object") {
    Object.keys(DEFAULT_SETTINGS).forEach(function (k) {
      if (raw.settings[k] !== undefined) s.settings[k] = raw.settings[k];
    });
  }
  /* 日常学习顺序只认正常/打乱两种，旧备份没有这个字段时默认正常顺序 */
  if (s.settings.dailyOrder !== "shuffle") s.settings.dailyOrder = "normal";
  /* 发音速度只认慢速/正常/快速三档；旧版默认 0.9 会把录音音调压低，
     迁到正常速 1.0（录音本身已是自然语速） */
  if ([0.7, 1, 1.15].indexOf(Number(s.settings.rate)) < 0) s.settings.rate = 1;
  /* 自选背景只认图片 data URL；选中的背景不存在（图已删/旧备份）时回到默认图 */
  if (typeof s.settings.customWallpaper !== "string" ||
      s.settings.customWallpaper.indexOf("data:image/") !== 0) s.settings.customWallpaper = "";
  if (s.settings.customWallpaperTone !== "dark" && s.settings.customWallpaperTone !== "light") {
    s.settings.customWallpaperTone = "";
  }
  if (typeof s.settings.customWallpaperName !== "string") s.settings.customWallpaperName = "";
  else s.settings.customWallpaperName = s.settings.customWallpaperName.slice(0, 24);
  var wpOk = s.settings.wallpaper === "custom"
    ? !!s.settings.customWallpaper
    : WALLPAPERS.some(function (w) { return w.id === s.settings.wallpaper; });
  if (!wpOk) s.settings.wallpaper = "coast";
  /* 背景音乐设置清洗：响度夹在 0-1，模式只认单曲循环/自然切换，
     曲目只认内置 id 或 imported:<id>（导入曲目在 IndexedDB 里） */
  s.settings.bgmOn = s.settings.bgmOn !== false;
  /* 答错震动默认开：旧存档没有这个键，补成 true，开关显示才对得上 */
  s.settings.vibrateOnWrong = s.settings.vibrateOnWrong !== false;
  if (!isFinite(s.settings.bgmVolume)) s.settings.bgmVolume = 0.22;
  s.settings.bgmVolume = Math.min(1, Math.max(0, Number(s.settings.bgmVolume)));
  /* v1.19：背景音乐整体调轻——旧版存下的响度一次性减半（只动音乐，
     韩语发音不受影响），之后用户自己拖滑杆不再被改。 */
  if (s.settings.bgmVolTuned !== true) {
    s.settings.bgmVolume = Math.round(s.settings.bgmVolume * 50) / 100;
    s.settings.bgmVolTuned = true;
  }
  if (s.settings.bgmMode !== "loop") s.settings.bgmMode = "natural";
  if (typeof s.settings.bgmTrack !== "string" ||
      !/^[a-z0-9-]+$/.test(s.settings.bgmTrack) &&
      !/^imported:[A-Za-z0-9_-]+$/.test(s.settings.bgmTrack)) {
    s.settings.bgmTrack = "gymnopedie";
  }
  return s;
}
var storeOK = true;
function loadState() {
  try {
    var raw = window.localStorage.getItem(STORE_KEY);
    if (raw) return sanitizeState(JSON.parse(raw));
  } catch (e) { storeOK = false; }
  if (window.__SEED_STATE__) {
    var seeded = sanitizeState(window.__SEED_STATE__);
    saveState(seeded);
    return seeded;
  }
  return emptyState();
}
function saveState(s) {
  try { window.localStorage.setItem(STORE_KEY, JSON.stringify(s)); storeOK = true; }
  catch (e) { storeOK = false; }
}
var DB = loadState();
var dbVersion = 0, persistScheduled = false;
function flushPersist() {
  if (!persistScheduled) return;
  persistScheduled = false;
  saveState(DB);
}
function persist() {
  dbVersion++;
  if (persistScheduled) return;
  persistScheduled = true;
  if (window.queueMicrotask) window.queueMicrotask(flushPersist);
  else setTimeout(flushPersist, 0);
}
function prog(wordId) { return DB.progress[wordId] || null; }
function ensureProg(wordId) {
  if (!DB.progress[wordId]) {
    DB.progress[wordId] = { stage: 0, correct: 0, wrong: 0, favorite: false, dots: 0, nextReview: null, lastStudied: null };
  }
  return DB.progress[wordId];
}
function isFavorite(wordId) { var p = prog(wordId); return !!(p && p.favorite); }
function toggleFavorite(word) {
  var p = ensureProg(word.id);
  p.favorite = !p.favorite;
  persist();
  render();
}
/* 收藏的词组搭配：存 "wordId|搭配序号"，搭配文本本身是静态数据 */
function phraseKey(wordId, idx) { return wordId + "|" + idx; }
function isPhraseFav(wordId, idx) {
  return (DB.phraseFavs || []).indexOf(phraseKey(wordId, idx)) >= 0;
}
function togglePhraseFav(wordId, idx) {
  if (!Array.isArray(DB.phraseFavs)) DB.phraseFavs = [];
  var key = phraseKey(wordId, idx);
  var at = DB.phraseFavs.indexOf(key);
  if (at >= 0) DB.phraseFavs.splice(at, 1);
  else DB.phraseFavs.push(key);
  persist();
  render();
}
function phraseFavList() {
  return (DB.phraseFavs || []).map(function (key) {
    var cut = key.lastIndexOf("|");
    var word = WORD_BY_ID[key.slice(0, cut)];
    var idx = Number(key.slice(cut + 1));
    if (!word) return null;
    var ex = exampleOf(word);
    var c = ex && ex.collocations[idx];
    if (!c) return null;
    return { word: word, idx: idx, ko: c.ko, zh: c.zh };
  }).filter(Boolean);
}
/* 绿点是关卡记忆的唯一真相：每次变化同步落盘（不等微任务/切后台），
   切出、刷新、被系统回收后重开，点数都不会丢，下一关按点数推导 */
function saveDots(word, mask) {
  var p = ensureProg(word.id);
  p.dots = canonicalDots(mask);
  p.dotsAt = Date.now();
  persist();
  flushPersist();
}
function completeWord(word, mistakes, mastered, mode) {
  var today = todayStr();
  var p = ensureProg(word.id);
  var wasLearned = !!p.nextReview;
  var prevStage = Math.min(p.stage || 0, MAX_STAGE);
  var stage;
  if (mastered) stage = MAX_STAGE;
  else if (mistakes > 0) stage = 0;
  else if (mode === "learn") stage = 1;
  else stage = Math.min(MAX_STAGE, prevStage + 1);
  p.stage = stage;
  p.correct = (p.correct || 0) + (mistakes === 0 ? 1 : 0);
  p.wrong = (p.wrong || 0) + mistakes;
  if (mode === "learn") { p.dots = 7; p.dotsAt = Date.now(); }
  p.nextReview = addDays(today, INTERVALS[stage]);
  p.lastStudied = today;
  var day = DB.studyDays[today] || { newCount: 0, reviewCount: 0 };
  if (mode === "learn") day.newCount++; else day.reviewCount++;
  DB.studyDays[today] = day;
  /* 洛币：完成当日学习/复习即自动签到 +50（同日只发一次）；
     新词按「未学→已学」转变计数（生词本复习里先学掉的词也算），
     累计每满10个 +10，撤销/重进/复习已学词都不会重复计数 */
  var coins = ensureCoins();
  if (!coins.checkinDates[today]) {
    coins.checkinDates[today] = true;
    grantCoins(COIN_CHECKIN, "checkin", "每日签到");
  }
  if (!wasLearned) {
    if (!Array.isArray(DB.tenPending)) DB.tenPending = [];
    if (DB.tenPending.indexOf(word.id) < 0) DB.tenPending.push(word.id);
    coins.learnedTotal++;
    var milestone = Math.floor(coins.learnedTotal / 10);
    if (milestone > coins.milestonesPaid) {
      var times = milestone - coins.milestonesPaid;
      coins.milestonesPaid = milestone;
      grantCoins(COIN_PER_10_WORDS * times, "learn", "学满10个新词（累计 " + milestone * 10 + " 个）");
    }
  }
  persist();
  flushPersist();
  return p.nextReview;
}
function checkInToday() {
  var today = todayStr();
  if (!DB.studyDays[today]) DB.studyDays[today] = { newCount: 0, reviewCount: 0 };
  var coins = ensureCoins();
  var granted = 0;
  if (!coins.checkinDates[today]) {
    coins.checkinDates[today] = true;
    grantCoins(COIN_CHECKIN, "checkin", "每日签到", true);
    granted = COIN_CHECKIN;
  }
  persist();
  flushPersist();
  return granted;
}

/* ---------- UI state ---------- */
var UI = {
  view: "home",           // home | book | grammar | favorites | settings | wallpaper
  session: null,          // active StudySession object
  learnPlan: null,
  spellCheckpoint: null,
  settlement: null,
  doneResults: null,
  detailWord: null,
  showCalendar: false,
  showCoins: false,
  avatarConfirm: null,    // 形象商店里待二次确认的形象 id
  calendarCursor: null,
  bookLesson: null,
  grammarLesson: 1,       // 重点句型页当前看的课
  dict: null,             // 听写进行中 {lesson, items, idx, correct, wrong, phase, spellInput, ...}
  write: null,            // 默写进行中 {lesson, dir, order, items, answers, graded, results, ...}
  writeDir: "zhko",       // 默写选课页当前方向 zhko 中文→韩文 | kozh 韩文→中文
  writeOrder: "pdf",      // 默写顺序 pdf 按单词表 | shuffle 打乱
  admin: null,            // 站长后台 {state, error, users, tab, confirmUser, confirmComment, busy}
  search: "",
  notice: "",
  noticeTimer: null,
  noticeFadeTimer: null,
  confirmReset: false,
  confirmDeleteWallpaper: false,
  wallpaperUploading: false,
  scheduled: {},          // wordId -> nextReview, this session
  exporting: false,
  updateChecking: false,  // 设置「检查更新」进行中
  updateStatus: "",       // 设置「检查更新」的结果文案（留在页面上，不只靠 toast）
  webUpdateVersion: "",   // 静默检查发现的线上新版本号（无 v 前缀），空 = 没有新版
  webUpdateDismissed: "", // 用户关掉提示条的那个版本号，本次打开内不再弹它
  showIosInstall: false,  // 设置里手动打开的「添加到主屏幕」引导
  showUpdateNotice: false, // 设置「更新公告」手动打开历代更新列表（主页自动弹当前版靠已看版本判断）
  audioReviewLesson: 1,   // 新发音试听页当前课
  audioReviewPlaying: "", // 试听页正在播的词 id
  audioReviewSeq: false,  // 试听页是否在连播本课
  /* 账号 / 评论区 */
  authMode: "login",     // login | register
  authForm: { id: "", pw: "", pw2: "" },
  authError: "",
  authBusy: false,
  commentDraft: "",
  replyTo: null,         // { id, username }
  commentBusy: false,
  commentsState: "idle", // idle | loading | ready | error
  commentsError: "",
  comments: [],          // kind=comment 文档（已按时间倒序）
  commentLikes: [],      // kind=like 文档
  usersList: [],         // 评论过的同学（从评论列表汇总，不读 users 集合）
  usersState: "idle",
  deleteConfirmId: "",
  likeBusyId: "",
  avatarSync: "",        // "" | syncing | ok | local（头像云端同步状态）
  avatarUploading: false,
  nicknameDraft: "",     // 个人主页昵称输入框
  nicknameError: "",
  nicknameBusy: false,
  nicknameSync: "",      // "" | syncing | ok | local（昵称云端同步状态）
  /* 搬站补偿 500 洛币：idle | checking | granted | already | guest | error */
  moveReward: { state: "idle", username: "", amount: 500 }
};
/* entry-animation flags: render() turns these off when the same task /
   sheet is merely re-rendered (favorite toggle, tab switch, key press),
   so animations play once on arrival instead of replaying every render */
var studyPop = true, animDetail = true, animCalendar = true, animDone = true, animCoins = true;
var animUpdateNotice = true, lastUpdateNoticeOpen = false;
function studyPopClass() { return studyPop ? " animate-pop" : ""; }
function settings() { return DB.settings; }
/* ---------- 检查更新 ----------
   安卓壳 window.NativeUpdate（v1.24 起应用内更新）：check() 手动触发
   查新站 version.json，有新版弹原生更新窗，点「立即更新」就在 App
   里用 Range 分段下载 APK（进度条显示已下 MB/百分比，某段失败自动
   重试，下完校验 sha256 后调起系统安装），全程不跳浏览器、不去
   下载页；没新版不弹窗、也不回结果，versionName() 返回当前版本。
   所以安卓端只能如实说「没有弹窗就是已是最新」，不能假装已确认。
   注意：v1.23 及更旧的壳点更新还是跳浏览器下载页（旧壳改不了），
   升到 v1.24 后之后的更新才走应用内。
   网页版（iPhone 主屏幕 / Safari 等，没有 NativeUpdate）：
   - 打开页面（及从后台切回来）时静默 fetch 同源 version.json，
     线上版本比下面内嵌的 WEB_VERSION 高，就在页面顶部出现提示条
     「发现新版本 vX，点此刷新更新」，点它清缓存强制刷新拿到新版；
     已是最新或检查失败都不打扰用户。安卓壳内不显示提示条。
   - 设置里「检查更新」手动查（走线上绝对地址，任何打开方式都能查）。
   ★ 发版时同步改 WEB_VERSION ★：每次发新版，把这里、线上
   version.json 的 versionName、APK 版本号三处一起改成新版本号，
   再同步上传 APK + version.json + 网页多文件（index.html 和 assets/
   整个目录一起传，GitHub / EdgeOne / iPhone 都部署这一套多文件，
   单文件都小于 20MiB；APK 内 assets 同步同一套文件离线可用）。
   这样还停在旧页面（内嵌旧版本号）的用户会看到提示条，点刷新
   拿到内嵌新版本号的页面后提示条自动消失；若忘了改这里，
   刷新后还会再弹提示条。本版内嵌 1.32，
   发版时 version.json 与 APK 版本号同步改成 1.32（versionCode 33，
   上一版是 1.31 / versionCode 32，下载走国内静态分片
   download/v132/，云端代理地址不变）。
   ★ 发版时同步改 UPDATE_NOTICE_ITEMS ★：把本次更新说明写进下面
   的常量（和 WEB_VERSION 一起改），并在 UPDATE_HISTORY 最前面
   加一条新版记录；用户更新后第一次打开主页，会先弹出只讲
   当前版的「更新公告 vX」，点「知道了」后记住已看版本，
   同一版本不再弹；设置「更新公告」一栏点开可看历代更新。 */
var WEB_VERSION = "1.32";
/* 本次公告说明：随 WEB_VERSION 一起改。
   搬站奖励还没领的照常领：登录自动到账，弹窗下方奖励卡
   （见 moveRewardCardHTML）显示到账状态。
   v1.29（NAVER 核对版）：用户定以后每个读音全部去 NAVER
   词典核对，本轮 775 词全部重新跑一遍。644 词在 NAVER 有
   词条逐个核对（609 词词典直接标读音、按标注读音生成；
   35 词词条未标音标、按拼写加标准音变定读），其余短语、
   专名、成对词逐个成分核对 + 标准音变规则定读；220 词
   实际读音与拼写不同（약국[약꾹]、한국어[한구거]、
   읽다[익따]、같이[가치] 等），试听页每行标了读作。
   仍是自己生成的声音（不用 NAVER 录音），语调向下、
   k/t/g 尾音只收住不发出来。例句/搭配本轮未动。
   方式记在 ko-new-review.js 的 redo18.naver。
   v1.28：新增默写模式（整课默写纸，中文→韩文 / 韩文→中文，
   只用 PDF 单词表 775 词、按 PDF 顺序 WRITE_ORDER 或打乱，
   交卷判分 + 错题回顾 + 每课每方向成绩 DB.writeStats，写一半
   刷新靠会话快照恢复）；听写同样只用 PDF 单词。 */
var UPDATE_NOTICE_ITEMS = [
  "修复复习默写串答：默写到第二个词打字时，第一个词的答案不会再莫名其妙复制回来。每一题的输入框都隔离开了，交卷换题时会把上一题的输入彻底清掉，系统韩语键盘的残留也不会带进下一题。",
  "每学满十个新词，会弹出「恭喜您学习了十个单词，是否默写这十个单词」：点「默写这十个单词」就默刚学的这十个，点「稍后」继续学下一组。同一批十个只弹一次，不会反复弹。",
  "手写识别优化：整词多个音节可以一排写在手写板上，会自动按音节分段识别，候选直接给整词；ㅇ 重点修了——圆圈写得小、没闭合、写歪都能认，初声 ㅇ（아/어/오/우/이）和收音 ㅇ（영/왕/생）分开判断，候选会排在前面。",
  "默写界面新增手写输入：每课默写「中文 → 韩文」时，底部点「手写输入」打开手写板，点默写纸上任意一题就手写哪一题，候选点一下填进那一题；复习第三关默写同样可以手写。"
];
/* 历代更新（新到旧）：设置「更新公告」点开看这个列表；
   发版时在最前面加一条，当前版那条直接用上面的
   UPDATE_NOTICE_ITEMS，保证主页弹窗和列表里写的一致。 */
var UPDATE_HISTORY = [
  { version: "1.32", items: UPDATE_NOTICE_ITEMS },
  { version: "1.31", items: [
  "下载搬回国内了：安装包改放在我们自己的网站 hanyu.qcxz.cn 上下载，不用再跳国外网站，下载页点开就能下，进度条照常显示，下完自动保存。",
  "App 里点「应用内更新」也走国内下载了，在 App 里就能下好安装，不用跳浏览器。学习内容和上一版一样，主页保持干净。"
] },
  { version: "1.30", items: [
  "主页清理干净了：之前占在主页上的横幅和「下载离线版」按钮都拿掉了，主页只留签到、洛币、日常学习、每课学习和复习，打开就是干净的。",
  "App 里设置也清爽了：下载离线版、iPhone 添加到主屏幕这些网页版才用的栏，在 App 里不再显示；课卡上的字也不会再溢出来。"
] },
  { version: "1.29", items: [
  "单词发音全部去 NAVER 词典核对、重新跑了一遍：第1–16课全部 775 个词逐个查了 NAVER 词典的标准发音，再按核对到的读音用我们自己的声音重新生成。644 个词在 NAVER 里有词条（609 个词典直接标了读音），短语、专名这些没有整条词条的，就逐个词核对再按韩语标准音变定读音。",
  "有 220 个词的实际读音和拼写不一样，这次都按标准读音改了：比如 약국（药店）读作 [약꾹]、한국어（韩国语）读作 [한구거]、읽다（读）读作 [익따]、같이（一起）读作 [가치]、대학로（大学路）读作 [대항노]。这 220 个词在试听页都标了「读作」，可以对着听。",
  "语调和收音照旧：全部向下读，带 k/t/g 强收音的词尾音只收住口型、不发出来。以后每个新读音都会先去 NAVER 核对再生成。试听页可以逐个听全部 775 个词、标记有问题的词，还能下载新版第1–16课语音包（整课连读、逐词音频、带标准发音的单词清单）。例句和搭配的发音这一版没动，还是同一个声音。",
  "背景音乐导入加了「导入自检」：在设置「背景音乐」里点一下，就会真试导入一首歌、存进本机、进播放列表、试播，验完自动删掉，通过了会明确告诉你。这一版发之前已经自己试导入过、确认成功才发的；以后要是导入出问题，先点自检看卡在哪一步。"
] },
  { version: "1.28", items: [
  "新增默写模式：主页「每课学习」里点「默写」，整课一张默写纸。两种方向都能默——看中文默韩文、看韩文默中文意思；只用单词表里的词，默认按单词表的顺序，也可以打乱。写完交卷判分，错的标出正确答案，还能只看错题、再默一遍或换个方向。",
  "默写判题不较真标点：中文意思写任一义项都算对（比如「教；教授」写「教」就行），括号里的字可写可不写；韩文拼写和听写用同一套判题标准。每一课每个方向的成绩都会记下来，选课时能看到上次和最好的正确率。",
  "听写和默写都只用单词表里的单词，不混例句和搭配。"
  ] },
  { version: "1.27", items: [
  "单词发音全部换新：第1–16课全部 775 个单词都换成我们自己逐词生成的发音，不再用老师/教材原音，也不是之前解析卡顿的那套，学习里点单词听到的就是这一套。",
  "排查了全部单词的收音：带 k/t/g 强收音的 104 个词（比如 무엇 什么、국적 国籍、미국 美国、꽃 花、가족 家人）全部按规则重新生成，语调向下，尾音只收住口型、不发出来，后面不会再拖一个弱弱的「克/特」；其余词保留自己生成的原音频。",
  "例句也全部换新：775 条例句、1550 条搭配和语法区 91 条例句都逐条重新生成，和单词是同一个声音，不再用老师/教材原音，也不再用旧录音；学习、语法区里点例句听到的都是这一套。",
  "试听页可以逐个听全部 775 个词、标记有问题的词，还能下载第1–16课单词语音包：整课连读、每个词单独的音频和单词清单都在一个压缩包里，方便离线听和跟读；例句在学习里点开就能听。之前读音给大家添麻烦了，对不起。",
  "修复导入本地音乐还是导入不了的问题：安卓选回来的文件读不出来时会自动换一种方式再读，选完文件页面没反应、卡在导入中也都修了；导入后出现在播放列表里、能播、重开还在。",
  "官方曲库新增 10 个白噪音环境音：雨声、海浪、林间清风、山间溪流、粉红噪音、棕噪音、夜雨窗边、湖边微波、冬日炉火、清晨微风，都是平缓和谐的，学习时轻轻放着很静心，在设置「背景音乐」里选。",
  "听写改成只听每课的单词：选一课，听写的就是这一课的单词，不再混搭配短语。"
  ] },
  { version: "1.26", items: [
  "重要公告：现在软件里的韩语读音有问题——解析出错、发音卡顿、读得不对。暂时不要相信里面的读音，不要跟着它学发音，先以老师上课和教材为准。",
  "全部单词的发音正在重新生成一遍，不再用之前那套。新的发音先逐个试听确认，通过之后才会正式换上去；换好之前，学习功能照常能用，只是读音先别当真。",
  "对不起给大家添麻烦了，修好会再发公告通知大家。"
  ] },
  { version: "1.25", items: [
  "第1–8课教材音频全部整合：单词和例句发音按教材原声校对。",
  "单词和例句发音按教材原声纠正：第1–8课 239/421 个单词、109 条例句/搭配换成教材真人原声截取（App 和网页版同一套，完整打包，不会没声音）；没匹配到原声的保留原来的录音。",
  "语法区升级：底部导航新增「语法」入口，和词书、生词本同级；第1–8课每一课的语法点一一写明，公式、中文说明和例句发音都在语法区里。",
  "修复选择题 bug：选对之后再点错的选项，不会再翻红判错，答对后选项锁定，只保留发音。",
  "修复歌曲导入无法识别：mp3/m4a/flac/wav/ogg/aac/amr/webm/mp4 等按文件头识别，认不出的先试解码、解得开就收；QQ音乐/网易云的加密格式（.mgg/.ncm 等）会明确提示先转格式；电脑上还能把歌直接拖进页面导入，导入后进播放列表能播、存本机。",
  "搬站奖励 500 洛币还没领的同学，登录后会自动到账，每账号一次。"
  ] },
  { version: "1.24", items: [
  "安卓 App 新增应用内更新：有新版时可选「应用内更新」在 App 里分段下载（进度条显示已下多少，下完自动打开安装），或「浏览器下载」去下载页。这一版先在下载页装一次，之后更新可在 App 内完成。",
  "「明洞」명동 发音已按例句重新录制。",
  "搬站奖励 500 洛币还没领的，登录后自动到账，每账号一次。"
  ] },
  { version: "1.23", items: [
  "修复安卓 App 里背景音乐播不出来的问题：以前点播放会提示「背景音乐没能播放，先停下了」，现在内置 12 首纯音乐在 App 里能正常播放，离线也能听。",
  "背景音乐的响度、单曲循环、自然切换、上一首/下一首都照常，读单词发音时还是会自动压低。",
  "搬站奖励 500 洛币还没领的同学，登录后会自动到账，每账号一次。"
  ] },
  { version: "1.22", items: [
  "我们搬站了！新地址是 hanyu.qcxz.cn，下载页 hanyu.qcxz.cn/update.html，原账号原密码直接登录，不用重新注册。",
  "以后我们都会在这里生根发芽，陪大家一起学韩语。",
  "每人奖励 500 洛币，每账号一次，登录后自动到账。",
  "感谢大家一直以来的陪伴，祝大家韩语学习顺利！",
  "新增答错震动，设置里可关（安卓可用，iPhone 网页版不支持）。"
  ] },
  { version: "1.21", items: [
  "网站和账号评论搬到新服务器（EdgeOne，域名 hanyu.qcxz.cn），学习进度还在本机，不受影响。",
  "新增个人主页：点首页左上角自己的头像就能进去，换头像还在主页里；主页能看到今天学了多久、连续坚持多少天、最近 7 天每天的学习时长和词数，还有荣誉展板，显示加入本站多少天和已拿到的荣誉。",
  "新增昵称：以前的账号 ID 只用来登录，个人主页里可以另外起昵称，首页和评论区显示昵称。第一次设置昵称不算次数，之后最近 7 天最多改 2 次，主页里会显示还能改几次。",
  "修复默写、听写判题误判：군인（军人）、국적（国籍）这类明明拼对却被判「拼写不对」的问题排查了——判题以前只做裸字符串比较，系统韩语键盘送进来的分解式或字母式韩文、还没确认完的最后一个音节，都会被误判。现在默写和听写统一先把答案归一化再判：分解式自动组合成音节、字母序列按组字规则拼好，空格、标点和英文大小写（如 COEX몰）不算拼写差别；交卷时也以输入框里实际写的内容为准，不再少算最后一个音节。",
  "用系统韩语键盘时，按回车先确认正在拼的音节，不会直接交卷判错；确认完再按回车或点 ✓ 交卷。",
  "默写、听写答错时现在会显示「你写的：…」，写错的音节标红划线，和正确答案对照一眼能看出差在哪（比如 구닌 和 군인），不再只说一句拼写不对。",
  "全词库排查：775 个词用应用内韩语键盘逐词模拟敲了一遍，全部能拼对判对；默写、听写、音节拼图、手写四种输入现在共用同一套判题标准，不会一种判对、另一种判错。",
  "网站文件拆分：以前整个网站挤在一个 63MB 的大文件里，现在拆成多个小文件——发音、背景音乐、图片、样式和程序各自独立，每个文件都不到 2MB。打开页面更快、更新时只换变了的文件，安卓 App 和 iPhone 主屏幕版照常离线能用，功能和学习进度都不受影响。"
  ] },
  { version: "1.20", items: [
  "修复「明洞」명동 单词发音：原来单独读的那条和例句里的读法对不上，现在直接用例句录音里截出的 명동，点单词和听例句是同一个声音。",
  "顺带排查了全部单词发音和例句的对照：蒙古 몽고、澳大利亚 호주、大学路 대학로、法国 프랑스、俄罗斯 러시아、中国 중국、COEX购物中心这几个地名/国名单独读也和例句不一致，一并换成例句里截出的读法；其余单词逐个核对过，没有发现对不上的。",
  "修复导入音乐选了文件却没真导入：现在选完立刻把文件读进本机保存（安卓手机选回来的文件没类型、没扩展名也能认），导入后出现在播放列表里、能播、重开还在；实在存不进本机时也会先在本次打开里能播并如实标注，不再选完没下文。",
  "导入的歌在某些手机上播不开时，自动改走和内置曲目一样的解码播放，不再直接跳到下一首。",
  "头像同步修复：在本机换了头像但没同步上云时，重新登录不会再被云端旧头像盖回去，会把本机新头像补同步上去；上传头像和换背景图也改成先读进本机再处理，手机相册选图更稳。",
  "听写小修复：同一课里单词和搭配撞词（如银行）不再在一轮听写里重复出题。",
  "复习默写奖励更严格：默写组里用了提示就不算全对，十个不用提示全默对才奖励 30 洛币。"
  ] },
  { version: "1.19", items: [
  "词库按《首尔大学韩国语1》单词表重新调整：第1–8课逐词对齐单词表，补上表里有而以前没有的词，去掉表里没有的词，词义和词性按表（表里几个明显写错的韩语已改对）；第2课「차」按表改成「茶」。",
  "新增第9–16课整课词库：家人与敬语、时间与一天、身体与健康、打电话、交通出行、衣服与样子、旅行、计划与日常，全书共16课775个词，每词都有例句、搭配和发音，听写也能选这几课。",
  "换课或改了写法的词，学习进度和收藏会自动迁到新位置，不会丢；以前学过的词照常在复习里出现。",
  "「响度」改成「音乐响度」：这个滑杆只单独控制背景音乐，不是整个软件的音量，拖它不会影响韩语单词发音。",
  "背景音乐整体调轻了：默认响度更轻，以前存下的响度也自动减半；读单词发音时音乐会压到很轻，发音更清楚，读完再轻轻恢复。",
  "修复单词慢速朗读没声音：慢速改成和正常速一样的解码播放并保音高拉长，只变慢不变调，慢速、听写慢速和例句慢速都能真出声。",
  "手写识别再修复：像 적 这样初声在左上、短横悬空、终声写得大占下半截的音节也能认出来并排到候选第一，终声位置和大小的容错都放宽了，不会再被误认成 지、쭈 这类无终声字。",
  "词库修正：第 4 课「银行」搭配里原来的「큰 은행（大银行）」改成「은행（银行）」，例句、搭配和发音都同步，学习进度自动保留不丢失。",
  "修复导入音乐跳到照片相册：点「导入本地音乐」现在只打开音频文件选择（mp3、m4a、wav 等），不再打开相册，选好的歌照常加入播放列表。"
] },
  { version: "1.18", items: [
  "修复手机 App 里背景音乐播不出来的问题：内置 12 首纯音乐改成和单词发音一样的解码播放，不再依赖手机解不开的大文件直塞方式，离线也能播。",
  "背景音乐切歌、单曲循环、自然切换和响度调节都保留，暂停再播会从刚才的位置接着放；加载时显示「加载中」，真正在播才显示「播放中」。",
  "导入的本地音乐不受影响，照常加入播放列表一起播。"
  ] },
  { version: "1.17", items: [
  "修复站长后台入口看不到的问题：站长账号（UID 001 或 ID linluoshui527）登录后，设置最顶部和账号页都会显眼显示「站长后台」，点进去就能看全部注册用户和评论。",
  "修复站长账号出现两个 UID 的问题：主页、账号页、设置和评论区统一只显示云端最新的 UID 001；本机存着的旧 UID 004 打开 App 就清理掉，旧评论上盖着的 004 也统一显示为 001，不再一处一个号。",
  "站长入口只有站长账号登录后才显示，其他账号和未登录时看不到，学习和评论不受影响。"
  ] },
  { version: "1.16", items: [
  "新增账号头像：我们自己做了六个预设头像，登录后在账号页就能选，也支持上传自己的照片（自动裁成方形）；头像会显示在主页、评论区和同学列表里，尺寸和 QQ、微信头像一样。",
  "新增舒缓背景音乐：内置 12 首真人演奏的免费授权纯音乐（萨蒂《Gymnopedie》、冥想钢琴等，设置里逐首标注曲名和出处），学习时轻轻放着，读单词发音时自动压低。",
  "背景音乐可以调响度、上一首/下一首切换，能选单曲循环或自然切换（播完自动切下一首）；还能导入手机里的本地音乐（mp3/m4a/wav 等）加入播放列表一起播，不想要了可以删除。",
  "左上角头像上的复习红点去掉了，待复习数量并入主页 Review 复习按钮，右上角红点显示。",
  "手写识别修复：像 적 这样带终声、短横悬空随手写的音节也能认出来了，候选会优先正在拼的这个词。",
  "复习改成三关绿点：第一关认识/模糊/不认识，第二关听音频选意思，第三关默写统一到最后——每攒满十个过了前两关的词就自动整理这十个默写，默写全对奖励 30 洛币。",
  "韩语发音整体重做：单词、例句、搭配全部按真实韩国人说话的语流重新录制，连读和音变都带上，不再一字一顿；正常速度不再压低音调，慢速播放也只拉长不降调。",
  "新增听写模式：主页「每课学习」里点「听写」，选一课听音频写韩语单词和短语（暂不做句子），可重听、慢速，交卷判对错并显示正确答案，每课有进度统计。",
  "新增站长后台：只有 UID 001 的账号登录后，在设置和账号页能看到入口，里面看全部注册用户（ID、UID、注册时间、头像）和全部评论，可以删评论、删用户。"
  ] },
  { version: "1.15", items: [
    "修复安卓 App 注册、登录时提示「连不上云端」的问题：云端组件直接打包进 App，不再靠临时下载，连接失败还会自动重试。",
    "账号页底部「已经有账号了？直接登录」不再和底部导航重叠。",
    "云端连接再出问题时，提示里会带一个简短错误码，截图发过来就能定位。"
  ] },
  { version: "1.14", items: [
    "新增账号注册登录：不用邮箱，只填 ID 和密码就能注册、登录；每个账号带 UID 序号（001、002…按注册顺序），账号页和评论区都能看到。",
    "新增评论区：大家的评价都可见，登录后可以发表、回复和点赞。",
    "主页新增更新公告：以后每次更新完成，打开 App 会先说明这次更新了什么。"
  ] },
  { version: "1.13", items: [
    "主页「开始学习」按钮完整露出，不用再往下滑找。",
    "设置里新增醒目的「检查更新」按钮。",
    "iPhone 换上新图标，有新版时顶部会出现更新提示条，点一下就能刷新更新。"
  ] },
  { version: "1.12", items: [
    "换上新 logo。"
  ] },
  { version: "1.11", items: [
    "应用名改为「洛水韩语」。",
    "新增启动封面，打开 App 先看到封面再进主页。"
  ] },
  { version: "1.10", items: [
    "在线更新接通：有新版时 App 能自己检查到并提示更新。"
  ] },
  { version: "1.9", items: [
    "新增每课重点句型：公式、中文意思和例句发音都有，在「每课学习」和词书里能进。"
  ] },
  { version: "1.8", items: [
    "换背景上传图片时可以打开手机相册选图。"
  ] },
  { version: "1.7", items: [
    "手写韩语识别修复：整音节手写也能认出来。"
  ] },
  { version: "1.6", items: [
    "左滑可以回到上一页。",
    "拼写练习支持手写输入。"
  ] },
  { version: "1.5", items: [
    "《新版首尔大学韩国语1》1A 整本补齐：8 课共 416 个词。",
    "主页学习分成「日常学习」和「每课学习」两块。",
    "新增洛币和虚拟形象小宠物：签到、学新词赚洛币，兑换形象陪你学。",
    "背景可以自定义，上传自己的图片或选纯色。"
  ] }
];
var UPDATE_NOTICE_SEEN_KEY = "luoshui-update-notice-seen-version";
var updateNoticeDismissedVersion = ""; /* 本机存不了时本次打开内也不再弹 */
function updateNoticeSeenVersion() {
  try { return window.localStorage.getItem(UPDATE_NOTICE_SEEN_KEY) || ""; }
  catch (e) { return ""; }
}
function updateNoticeUnseen() {
  return updateNoticeDismissedVersion !== WEB_VERSION &&
    updateNoticeSeenVersion() !== WEB_VERSION;
}
/* 主页打开时：已看版本与当前版本不同（含首次安装没记录）就先弹公告；
   学习/结算/其它弹窗时不抢画面，回到主页再弹。设置里手动重看走
   UI.showUpdateNotice，不受已看版本限制。 */
function shouldShowUpdateNotice() {
  if (UI.session || UI.settlement || UI.spellCheckpoint || UI.doneResults ||
      UI.detailWord || UI.showCalendar || UI.showCoins) return false;
  if (UI.showUpdateNotice) return true;
  return UI.view === "home" && updateNoticeUnseen();
}
function closeUpdateNotice() {
  UI.showUpdateNotice = false;
  updateNoticeDismissedVersion = WEB_VERSION;
  try { window.localStorage.setItem(UPDATE_NOTICE_SEEN_KEY, WEB_VERSION); }
  catch (e) { /* 存不了就靠上面的本次打开内记录 */ }
  render();
}
/* v1.22 起检查更新只查新站，不再回退旧 CloudBase 地址。 */
var UPDATE_VERSION_URLS = [
  "https://hanyu.qcxz.cn/version.json"
];
var UPDATE_PAGE_URL = "https://hanyu.qcxz.cn/update.html";
function parseVersion(v) {
  var m = String(v == null ? "" : v).match(/\d+(?:\.\d+)*/);
  return m ? m[0].split(".").map(Number) : null;
}
/* a 比 b 新返回 1，相同 0，更旧 -1；解析不了按相同处理（不误报新版） */
function compareVersion(a, b) {
  var pa = parseVersion(a), pb = parseVersion(b);
  if (!pa || !pb) return 0;
  var n = Math.max(pa.length, pb.length);
  for (var i = 0; i < n; i++) {
    var x = pa[i] || 0, y = pb[i] || 0;
    if (x !== y) return x > y ? 1 : -1;
  }
  return 0;
}
function latestVersionFromData(data) {
  if (!data || typeof data !== "object") return "";
  return String(data.webVersion || data.versionName || data.version ||
    data.latestVersion || data.name || "").trim();
}
/* ---- 网页版新版本提示条（顶部固定，学习/结算/弹窗时先藏起来不挡操作） ---- */
var webUpdateEl = null, webUpdateRenderedFor = "", webUpdateShownFor = "";
var webUpdateRefreshing = false, lastWebUpdateCheckAt = 0;
function shouldShowWebUpdateBanner() {
  return !!UI.webUpdateVersion &&
    UI.webUpdateDismissed !== UI.webUpdateVersion &&
    !nativeUpdate() && !UI.session && !UI.settlement && !UI.spellCheckpoint &&
    !UI.detailWord && !UI.showCalendar && !UI.showCoins && !showFirstPick() &&
    !shouldShowUpdateNotice();
}
function syncWebUpdateBanner() {
  if (!shouldShowWebUpdateBanner()) {
    if (webUpdateEl && webUpdateEl.parentNode) webUpdateEl.parentNode.removeChild(webUpdateEl);
    return;
  }
  if (!appEl) return;
  if (!webUpdateEl) {
    webUpdateEl = document.createElement("div");
    webUpdateEl.className = "web-update-banner";
    webUpdateEl.setAttribute("role", "status");
  }
  if (webUpdateRenderedFor !== UI.webUpdateVersion) {
    webUpdateRenderedFor = UI.webUpdateVersion;
    webUpdateEl.innerHTML =
      '<button type="button" class="web-update-main" data-action="web-update-refresh" ' +
      'aria-label="发现新版本 v' + esc(UI.webUpdateVersion) + '，点此刷新更新">' +
      icon("refresh", 18) +
      "<span>发现新版本 v" + esc(UI.webUpdateVersion) + "，点此刷新更新</span></button>" +
      '<button type="button" class="web-update-x" data-action="web-update-dismiss" ' +
      'aria-label="关闭更新提示">' + icon("x", 18) + "</button>";
  }
  /* 同一版本只入场动画一次，render 反复挂载不再重播 */
  if (webUpdateShownFor === UI.webUpdateVersion) webUpdateEl.classList.add("settled");
  else { webUpdateEl.classList.remove("settled"); webUpdateShownFor = UI.webUpdateVersion; }
  if (webUpdateEl.parentNode !== appEl) appEl.appendChild(webUpdateEl);
}
/* 点提示条：先落盘进度，清掉 Cache API 里的旧页面/资源，
   再带防缓存参数重新加载，确保拿到的是新版 index.html */
function refreshForWebUpdate() {
  if (webUpdateRefreshing) return;
  webUpdateRefreshing = true;
  try { flushAllState(); } catch (e) { /* 落盘失败也照常刷新 */ }
  if (webUpdateEl) {
    var btn = webUpdateEl.querySelector('[data-action="web-update-refresh"]');
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = icon("refresh", 18) + "<span>正在刷新更新…</span>";
    }
  }
  var go = function () {
    try {
      var u = new URL(window.location.href);
      u.searchParams.set("v", UI.webUpdateVersion || WEB_VERSION);
      u.searchParams.set("t", String(Date.now()));
      window.location.replace(u.toString());
    } catch (e) { window.location.reload(); }
  };
  if ("caches" in window && window.caches && window.caches.keys) {
    var done = false;
    var finish = function () { if (!done) { done = true; go(); } };
    setTimeout(finish, 1500); /* 清缓存卡住也不能把用户晾在原地 */
    window.caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) { return window.caches.delete(k); }));
    }).then(finish).catch(finish);
  } else go();
}
/* 打开页面时静默查同源 version.json（与 index.html 同目录，带时间戳防缓存）；
   有新版才出提示条，已是最新/失败/离线一律不打扰。安卓壳、离线单文件不查。 */
function silentCheckWebUpdate() {
  if (nativeUpdate() || STANDALONE ||
      !/^https?:$/.test(window.location.protocol) ||
      typeof fetch !== "function") return;
  var now = Date.now();
  if (now - lastWebUpdateCheckAt < 60 * 1000) return; /* 切后台回来频繁触发时节流 */
  lastWebUpdateCheckAt = now;
  var ctrl = (typeof AbortController === "function") ? new AbortController() : null;
  var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 10000) : null;
  fetch("version.json?t=" + now,
    ctrl ? { cache: "no-store", signal: ctrl.signal } : { cache: "no-store" })
    .then(function (r) {
      if (!r.ok) throw new Error("http " + r.status);
      return r.json();
    })
    .then(function (data) {
      if (timer) clearTimeout(timer);
      var v = latestVersionFromData(data);
      if (v && compareVersion(v, WEB_VERSION) > 0) {
        UI.webUpdateVersion = v.replace(/^v/i, "");
        syncWebUpdateBanner();
      }
    })
    .catch(function () {
      if (timer) clearTimeout(timer);
      /* 静默失败：不弹任何提示，用户照常学习 */
    });
}
function nativeUpdate() {
  try {
    var n = window.NativeUpdate;
    return (n && typeof n.check === "function") ? n : null;
  } catch (e) { return null; }
}
/* 是不是安卓 App 端：壳注入的 NativeUpdate / NativeHttp 桥，
   或 APK 里本地 file:// 页面。App 端不显示网页版才有的东西
   （下载离线版、iPhone 添加到主屏幕等）。 */
function isNativeApp() {
  try {
    if (nativeUpdate()) return true;
    var h = window.NativeHttp;
    if (h && typeof h.request === "function") return true;
    return window.location.protocol === "file:";
  } catch (e) { return false; }
}
function currentVersionLabel() {
  var n = nativeUpdate();
  if (n && typeof n.versionName === "function") {
    try {
      var v = String(n.versionName() || "").trim();
      if (v) return "当前版本 " + (/^v/i.test(v) ? v : "v" + v);
    } catch (e) { /* 拿不到版本号就退回下面的说法 */ }
    return "当前版本：安卓 App";
  }
  return "当前版本：网页版 v" + WEB_VERSION;
}
/* 设置「软件版本」大字显示用：网页版直接亮出内嵌版本号，一眼确认新旧 */
function currentVersionBig() {
  var n = nativeUpdate();
  if (n) {
    if (typeof n.versionName === "function") {
      try {
        var v = String(n.versionName() || "").trim();
        if (v) return /^v/i.test(v) ? v : "v" + v;
      } catch (e) { /* 拿不到就退回下面的说法 */ }
    }
    return "安卓 App";
  }
  return "网页版 v" + WEB_VERSION;
}
function setUpdateStatus(msg, checking) {
  UI.updateStatus = msg;
  UI.updateChecking = !!checking;
  if (UI.view === "settings" && !UI.session) render();
}
function checkForUpdate() {
  if (UI.updateChecking) return;
  var n = nativeUpdate();
  if (n) {
    setUpdateStatus("正在检查更新…", true);
    notice("正在检查更新…");
    try {
      n.check();
    } catch (e) {
      setUpdateStatus("检查失败，请联网后点「检查更新」重试。", false);
      notice("检查失败，请联网后重试。");
      return;
    }
    /* 原生检查不回结果：等一会儿再把判断方法告诉用户 */
    setTimeout(function () {
      var msg = "已检查完成（当前 " + currentVersionBig() + "）：有新版本会弹出更新窗，可选「应用内更新」在 App 里下载安装，或「浏览器下载」去下载页；没有弹窗，就是已是最新版本。";
      setUpdateStatus(msg, false);
      notice(msg);
    }, 2500);
    return;
  }
  if (typeof fetch !== "function") {
    setUpdateStatus("检查失败：这个浏览器不支持联网检查，请联网后点「检查更新」重试。", false);
    notice("检查失败，请联网后重试。");
    return;
  }
  setUpdateStatus("正在检查更新…", true);
  notice("正在检查更新…");
  var ctrl = (typeof AbortController === "function") ? new AbortController() : null;
  var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 10000) : null;
  var fetchVersion = function (idx) {
    return fetch(UPDATE_VERSION_URLS[idx] + "?t=" + Date.now(),
      ctrl ? { cache: "no-store", signal: ctrl.signal } : { cache: "no-store" })
      .then(function (r) {
        if (!r.ok) throw new Error("http " + r.status);
        return r.json();
      })
      .catch(function (e) {
        if (idx + 1 < UPDATE_VERSION_URLS.length) return fetchVersion(idx + 1);
        throw e;
      });
  };
  fetchVersion(0)
    .then(function (data) {
      if (timer) clearTimeout(timer);
      var v = latestVersionFromData(data);
      if (!v) throw new Error("no version in version.json");
      var label = /^v/i.test(v) ? v : "v" + v;
      if (compareVersion(v, WEB_VERSION) > 0) {
        UI.webUpdateVersion = v.replace(/^v/i, "");
        UI.webUpdateDismissed = ""; /* 手动查到新版，之前关掉的提示条也重新出现 */
        syncWebUpdateBanner();
        setUpdateStatus("发现新版本 " + label + "（当前网页版 v" + WEB_VERSION +
          "），点下面「点此更新到 " + label + "」即可更新。", false);
        notice("发现新版本 " + label + "，点此更新。");
      } else {
        setUpdateStatus("已是最新版本 v" + WEB_VERSION + "（线上也是 " + label + "），不用更新。", false);
        notice("已是最新版本 " + label + "。");
      }
    })
    .catch(function () {
      if (timer) clearTimeout(timer);
      setUpdateStatus("检查失败，请联网后点「检查更新」重试。", false);
      notice("检查失败，请联网后重试。");
    });
}
/* 自选背景图拼成和内置背景一样的对象；图偏暗时 tone=dark，
   首页卡片与文字自动换浅色，偏亮时不强制（和内置图片背景一致） */
function customWallpaperObj() {
  var s = DB.settings;
  if (!s.customWallpaper) return null;
  return { id: "custom", name: s.customWallpaperName || "我的背景", src: s.customWallpaper,
    tone: s.customWallpaperTone === "dark" ? "dark" : "",
    fog: "linear-gradient(155deg,#dfe7e2 0%,#e6e9e2 50%,#ece7da 100%)",
    fogDark: "linear-gradient(155deg,#1d2422 0%,#222825 50%,#282620 100%)" };
}
function wallpaper() {
  if (DB.settings.wallpaper === "custom") {
    var custom = customWallpaperObj();
    if (custom) return custom;
  }
  return wallpaperById(DB.settings.wallpaper);
}
function isDark() { return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches; }
function fogBg() { var w = wallpaper(); return (isDark() || w.tone === "dark") ? w.fogDark : w.fog; }
/* 纯色（和偏暗的自选图）把整套深浅钉在背景上，系统深浅模式不再插手 */
function applyBgTone() {
  var tone = wallpaper().tone || "";
  var root = document.documentElement;
  if (tone) root.setAttribute("data-bg-tone", tone);
  else root.removeAttribute("data-bg-tone");
}
var noticeSeq = 0;
function notice(msg) {
  UI.notice = msg;
  var seq = ++noticeSeq;
  if (UI.noticeTimer) clearTimeout(UI.noticeTimer);
  if (UI.noticeFadeTimer) clearTimeout(UI.noticeFadeTimer);
  syncToast();
  /* 所有提示（已领取/已更换/签到等）停留约 2.5 秒后自动淡出，不用手动点掉 */
  UI.noticeTimer = setTimeout(function () {
    if (seq !== noticeSeq) return;
    if (toastEl) toastEl.classList.add("toast-out");
    UI.noticeFadeTimer = setTimeout(function () {
      if (seq !== noticeSeq) return;
      UI.notice = "";
      syncToast();
    }, 350);
  }, 2500);
}
var homeStatsCache = null, homeStatsKey = "";
function homeStats() {
  var today = todayStr();
  var key = dbVersion + "|" + today;
  if (homeStatsCache && homeStatsKey === key) return homeStatsCache;
  var learned = 0, learn = 0, review = 0;
  for (var i = 0; i < WORDS.length; i++) {
    var p = prog(WORDS[i].id);
    if (p && p.nextReview) {
      learned++;
      if (p.nextReview <= today) review++;
    } else learn++;
  }
  var day = DB.studyDays[today];
  homeStatsCache = { learned: learned, learn: learn, review: review,
    checked: !!day, done: day ? day.newCount : 0, streak: streakDays(DB.studyDays) };
  homeStatsKey = key;
  return homeStatsCache;
}
function learnedCount() { return WORDS.filter(function (w) { var p = prog(w.id); return p && p.nextReview; }).length; }
/* 已有绿点但还没学完的词排最前面：退出本组再重进 Learn，先接着做没做完的，
   而不是被新词挤到后面的组里（组内仍按绿点数定关，2点直接第三关） */
function partialFirst(words) {
  return words.map(function (w, i) { return { w: w, i: i }; }).sort(function (a, b) {
    var pa = prog(a.w.id), pb = prog(b.w.id);
    var da = dotCount(pa ? pa.dots : 0) > 0 ? 0 : 1;
    var db = dotCount(pb ? pb.dots : 0) > 0 ? 0 : 1;
    return da - db || a.i - b.i;
  }).map(function (x) { return x.w; });
}
function dailyOrder() {
  return settings().dailyOrder === "shuffle" ? "shuffle" : "normal";
}
/* 日常学习队列：已有绿点没学完的词永远排前面接着做；
   正常顺序其余未学词按第1–16课词表顺序，打乱顺序则从全部未学词随机抽 */
function newQueue(orderMode) {
  var unlearned = WORDS.filter(function (w) { var p = prog(w.id); return !(p && p.nextReview); });
  var partial = unlearned.filter(function (w) { var p = prog(w.id); return p && dotCount(p.dots) > 0; });
  var fresh = unlearned.filter(function (w) { var p = prog(w.id); return !(p && dotCount(p.dots) > 0); });
  return partial.concat(orderMode === "shuffle" ? shuffle(fresh) : fresh);
}
function startDailyLearn() {
  var orderMode = dailyOrder();
  startLearn(newQueue(orderMode), orderMode);
}
function dueWords() {
  var today = todayStr();
  return WORDS.filter(function (w) { var p = prog(w.id); return p && p.nextReview && p.nextReview <= today; })
    .sort(function (a, b) { return prog(a.id).nextReview < prog(b.id).nextReview ? -1 : 1; });
}
function todayNewDone() {
  var d = DB.studyDays[todayStr()];
  return d ? d.newCount : 0;
}
/* 今日真实统计：词数 = 今日新学 + 今日复习；时长 = 学习界面前台停留秒数，
   学习中每 5 秒落盘一次，切后台/关页面先结算再存，不把后台时间算进去 */
function todayStats() {
  var d = DB.studyDays[todayStr()] || {};
  var seconds = d.seconds || 0;
  return {
    words: (d.newCount || 0) + (d.reviewCount || 0),
    minutes: seconds > 0 ? Math.max(1, Math.floor(seconds / 60)) : 0
  };
}
/* 时长按"最后一次点按"计：学习中点按后 2 分钟内的时间算学习时长，
   切后台没点按就自动停（不依赖 visibility，WebView 报后台也不误停） */
var studyLastTick = null, studyLastInteract = 0;
function studyForeground() { studyLastInteract = Date.now(); }
function tickStudyClock() {
  var now = Date.now();
  /* 学习 / 复习 / 听写 / 默写都算学习时长；个人主页、设置等页面停留不计 */
  if (!UI.session && !UI.dict && !UI.write) { studyLastTick = null; return; }
  if (studyLastTick === null) {
    studyLastTick = now;
    if (now - studyLastInteract > 120000) studyLastInteract = now;
    return;
  }
  var end = Math.min(now, studyLastInteract + 120000);
  if (end <= studyLastTick) { studyLastTick = null; return; }
  var credited = Math.floor((end - studyLastTick) / 1000);
  if (credited >= 1) {
    var today = todayStr();
    var day = DB.studyDays[today] || { newCount: 0, reviewCount: 0 };
    day.seconds = (day.seconds || 0) + credited;
    DB.studyDays[today] = day;
    persist();
    studyLastTick += credited * 1000;
  }
  if (end < now) studyLastTick = null;
}

/* ---------- shared bits ---------- */
function speakerBtn(text, label, slow) {
  return '<button type="button" class="speaker" aria-label="' + esc(label) + '" data-action="speak" data-text="' +
    esc(text) + '"' + (slow ? ' data-slow="1"' : "") + ">" + icon("volume", 14) + (slow ? "慢速" : "发音") + "</button>";
}
function passDots(mask) {
  var n = [1, 2, 4].filter(function (b) { return mask & b; }).length;
  return '<span class="dots-col" aria-label="过关进度 ' + n + '/3">' +
    [1, 2, 4].map(function (b) { return '<i class="' + (mask & b ? "on" : "") + '"></i>'; }).join("") + "</span>";
}
function dotsRow(mask) {
  var n = [1, 2, 4].filter(function (b) { return mask & b; }).length;
  return '<span class="dots" aria-label="过关进度 ' + n + '/3">' +
    [1, 2, 4].map(function (b) { return '<i class="' + (mask & b ? "on" : "") + '"></i>'; }).join("") + "</span>";
}
function boldTarget(text, word) {
  var stem = word.ko.endsWith("다") ? word.ko.slice(0, -1) : word.ko;
  var head = stem.slice(0, Math.min(2, stem.length));
  var idx = text.indexOf(head);
  if (idx < 0) return esc(text);
  var end = idx;
  while (end < text.length && !/[\s.,!?]/.test(text[end])) end++;
  return esc(text.slice(0, idx)) + "<strong>" + esc(text.slice(idx, end)) + "</strong>" + esc(text.slice(end));
}
function exampleBlock(word) {
  var ex = exampleOf(word);
  if (!ex) return '<p class="small muted">例句暂不可用</p>';
  return '<div><div style="display:flex;align-items:flex-start;gap:.5rem">' +
    '<p style="margin:0;font-size:1rem;line-height:1.7">' + esc(ex.ko) + "</p>" +
    '<button type="button" aria-label="朗读例句" data-action="speak" data-text="' + esc(ex.ko) +
    '" style="margin-top:2px;border-radius:999px;background:rgba(0,0,0,.08);padding:6px;min-height:32px">' +
    icon("volume", 14) + "</button></div>" +
    '<p class="small muted" style="margin:.25rem 0 0">' + esc(ex.zh) + "</p></div>";
}
function phraseStarBtn(word, idx, ko) {
  var fav = isPhraseFav(word.id, idx);
  return '<button type="button" class="phrase-star ' + (fav ? "star-on" : "muted") +
    '" aria-pressed="' + fav + '" aria-label="' +
    (fav ? "取消收藏词组 " : "收藏词组 ") + esc(ko) +
    '" data-action="phrase-fav" data-id="' + esc(word.id) + '" data-idx="' + idx + '">' +
    icon("star", 19, fav) + "</button>";
}
function collocationRowsHTML(word, fontSize) {
  var ex = exampleOf(word);
  if (!ex || !ex.collocations.length) return '<p class="muted" style="margin:0">暂无搭配数据</p>';
  return ex.collocations.map(function (c, i) {
    return '<p class="phrase-row" style="font-size:' + fontSize + '">' +
      '<button type="button" class="dashed" aria-label="朗读搭配 ' + esc(c.ko) + '" data-action="speak" data-text="' +
      esc(c.ko) + '" style="text-align:left;font-size:' + fontSize + '">' + esc(c.ko) + "</button>" +
      '<span style="opacity:.85">' + esc(c.zh) + "</span>" +
      phraseStarBtn(word, i, c.ko) + "</p>";
  }).join("");
}
function wordDetailHTML(word) {
  var lesson = LESSONS.filter(function (l) { return l.lesson === word.lesson; })[0];
  var fav = isFavorite(word.id);
  return '<div class="' + (animDetail ? "animate-pop" : "") + '">' +
    '<div style="display:flex;align-items:flex-start;justify-content:space-between;gap:.75rem"><div>' +
    '<p style="margin:0;font-size:2.25rem;font-weight:700;line-height:1.2">' + esc(word.ko) + "</p>" +
    '<div style="margin-top:.5rem;display:flex;flex-wrap:wrap;align-items:center;gap:.5rem">' +
    speakerBtn(word.ko, "播放 " + word.ko + " 发音") + speakerBtn(word.ko, "慢速播放 " + word.ko, true) +
    '<span class="small muted">/' + esc(romanize(word.ko)) + "/</span></div></div>" +
    '<button type="button" aria-label="' + (fav ? "移出生词本" : "收藏到生词本") + '" data-action="fav" data-id="' + esc(word.id) +
    '" style="border-radius:999px;padding:.5rem" class="' + (fav ? "star-on" : "muted") + '">' + icon("star", 24, fav) + "</button></div>" +
    '<p style="margin:1rem 0 0;font-size:1.125rem"><span class="small muted" style="margin-right:.5rem">' +
    esc(POS_ABBR[word.pos] || word.pos) + "</span>" + esc(word.meaning) + "</p>" +
    '<p class="small muted" style="margin:.25rem 0 0">第' + word.lesson + "课" + (lesson ? " · " + esc(lesson.zhTitle) : "") + "</p>" +
    '<div style="margin-top:1.25rem;border-top:1px solid var(--border);padding-top:1rem">' + exampleBlock(word) + "</div>" +
    '<div style="margin-top:1.25rem;border-top:1px solid var(--border);padding-top:1rem">' +
    '<p class="small muted" style="margin:0 0 .75rem;font-weight:500">词组搭配</p>' +
    collocationRowsHTML(word, "1.0625rem") + "</div></div>";
}

/* ---------- home ---------- */
function homeHTML() {
  var w = wallpaper();
  var now = new Date();
  var weekAbbr = ["Sun.", "Mon.", "Tue.", "Wed.", "Thu.", "Fri.", "Sat."][now.getDay()];
  var dateLabel = (now.getMonth() + 1) + "/" + now.getDate() + " " + weekAbbr;
  var stats = homeStats();
  var checked = stats.checked;
  var streak = stats.streak;
  var learn = stats.learn;
  var review = stats.review;
  var done = stats.done;
  var goal = settings().dailyNew;
  var claimed = coinClaimedToday();
  var orderMode = dailyOrder();
  var lessonCards = LESSONS.map(function (l) {
    var words = lessonWordsOf(l.lesson);
    var learnedInLesson = words.filter(function (w) { var p = prog(w.id); return p && p.nextReview; }).length;
    var unlearnedInLesson = words.length - learnedInLesson;
    var complete = unlearnedInLesson === 0;
    var pct = words.length ? Math.round(learnedInLesson / words.length * 100) : 0;
    return '<button type="button" class="lesson-chip' + (complete ? " complete" : "") +
      '" aria-label="' + (complete ? "复习" : "学习") + "第" + l.lesson + "课 " + esc(l.zhTitle) +
      "，已学 " + learnedInLesson + "/" + words.length +
      (complete ? "，已学完，点击复习这一课" : "，未学 " + unlearnedInLesson + " 个") +
      '" data-action="' + (complete ? "review-lesson" : "learn-lesson") + '" data-lesson="' + l.lesson + '">' +
      '<span class="lesson-chip-top"><b>第' + l.lesson + '课</b><span>' + learnedInLesson + "/" + words.length + "</span></span>" +
      '<span class="lesson-chip-title">' + esc(l.zhTitle) + (complete ? " · 已学完，点按复习" : "") + "</span>" +
      '<span class="lesson-progress" aria-hidden="true"><i style="width:' + pct + '%"></i></span></button>';
  }).join("");
  var bg = w.src
    ? '<img class="home-bg" src="' + esc(w.src) + '" alt="" decoding="async" fetchpriority="high" />'
    : '<div class="home-bg" style="background:' + esc(w.solid || w.gradient) + '"></div>';
  var myAvatar = equippedAvatar();
  var myId = accountDisplayId();
  var myName = accountDisplayName();
  var myUid = accountDisplayUid();
  var myProfileSrc = myId ? profileAvatarSrc(accountAvatarValue(myId)) : "";
  return '<div class="home">' + bg + '<div class="home-fade"></div>' +
    '<button type="button" class="avatar-btn' + (myProfileSrc || myAvatar ? " has-img" : "") +
    '" aria-label="个人主页' + (myId ? "，" + esc(myName) : "，未登录，点此登录或注册") +
    (myProfileSrc ? "，已设置账号头像" : myAvatar ? "，当前形象 " + esc(myAvatar.name) : "，还没选虚拟形象") +
    (avatarFreeAvailable() ? "，可免费选一个形象" : "") +
    '" data-action="nav" data-view="account">' +
    (myProfileSrc
      ? '<img src="' + esc(myProfileSrc) + '" alt="" decoding="async" />'
      : myAvatar
        ? '<img src="' + esc(myAvatar.src) + '" alt="" decoding="async" />'
        : "한") +
    (avatarFreeAvailable() ? '<span class="avatar-free-dot">免费选</span>' : "") +
    "</button>" +
    '<button type="button" class="account-chip" aria-label="' +
    (myId ? esc(myName) + (myUid ? "，UID " + esc(myUid) : "") + "，查看个人主页" : "未登录，登录或注册账号") +
    '" data-action="nav" data-view="account">' +
    (myId
      ? (myProfileSrc
          ? '<img class="chip-ava" src="' + esc(myProfileSrc) + '" alt="" decoding="async" />'
          : '<i class="dot"></i>') +
        "<span>" + esc(myName) + (myUid ? " · UID " + esc(myUid) : "") + "</span>"
      : icon("user", 16) + "<span>登录 / 注册</span>") +
    "</button>" +
    /* 主页不挂「下载离线版」（2026-12-16 用户定：没说要出现的东西
       不要出现在主页，App端更不该有；网页版要下离线版去设置
       「下载与数据」）。发音公告横幅同理已撤，见下面 study-zone 前。 */
    '<div class="checkin-zone">' +
    '<button type="button" class="checkin-card" aria-label="' +
    (!checked ? "签到，奖励50洛币" : !claimed ? "已签到，领取50洛币签到奖励" : "已签到，查看签到日历") +
    '" data-action="checkin">' +
    icon("calendar", 26) +
    '<span style="font-weight:500">' + (checked ? "已签到" : "签到") + "</span>" +
    '<span class="small" style="opacity:.8">' + dateLabel + "</span>" +
    (!claimed
      ? '<span style="display:flex;align-items:center;gap:4px;font-size:.75rem;font-weight:600;color:#d97706">' +
        coinIco() + (checked ? "+50 待领取" : "签到 +50") + "</span>"
      : "") +
    (streak > 0 ? '<span style="display:flex;align-items:center;gap:4px;font-size:.75rem;font-weight:500;color:#e86a17">' +
      icon("flame", 13) + "连续 " + streak + " 天</span>" : "") +
    "</button>" +
    '<p class="book-line">《' + BOOK_NAME + "》 · 已学 " + stats.learned + "/" + WORDS.length +
    " · " + (orderMode === "shuffle" ? "打乱" : "正常") + "顺序</p>" +
    '<button type="button" class="coin-pill" aria-label="洛币余额 ' + coinBalance() + '，查看洛币明细" data-action="open-coins">' +
    coinIco() + "<span>洛币 <b>" + coinBalance() + '</b></span>' +
    '<span class="dim">再学 ' + coinNextIn() + ' 个新词 +10</span>' +
    '<span class="dim">' + (avatarFreeAvailable() ? "免费选形象 ›" : "形象 · 明细 ›") + "</span></button>" +
    "</div>" +
    /* 主页不再挂发音公告横幅（2026-12-16 用户反馈主页出现莫名其妙
       的东西、点进去跳转也莫名其妙；且横幅在 flex 列里会被压扁、
       文字溢出盖住学习卡）。新发音试听入口只留在设置「新发音试听」
       一栏，更新公告里照常说明。 */
    '<div class="study-zone">' +
    '<div class="study-left">' +
    '<section class="learn-card daily-card" aria-label="日常学习">' +
    '<div class="study-card-head"><span class="t">日常学习</span>' + keyChip("L") +
    '<span class="study-en">Learn</span></div>' +
    '<div class="daily-count"><span class="n">' + learn + '</span><span class="s">待学新词</span></div>' +
    '<span class="s daily-goal">' + (done >= goal ? "目标已达成 · 可继续学" : "今日已学 " + done + " · 目标 " + goal) + "</span>" +
    '<div class="order-setting"><span class="order-label">学习顺序</span>' +
    '<div class="order-switch" role="group" aria-label="日常学习顺序">' +
    '<button type="button" class="' + (orderMode === "normal" ? "on" : "") +
    '" aria-label="日常学习正常顺序" aria-pressed="' + (orderMode === "normal") +
    '" data-action="set-daily-order" data-order="normal">正常顺序</button>' +
    '<button type="button" class="' + (orderMode === "shuffle" ? "on" : "") +
    '" aria-label="日常学习打乱顺序" aria-pressed="' + (orderMode === "shuffle") +
    '" data-action="set-daily-order" data-order="shuffle">打乱顺序</button>' +
    "</div>" +
    '<p class="order-note">' + (orderMode === "shuffle"
      ? "从全部未学词里随机抽词。"
      : "按第1–16课顺序从前往后学。") + "</p></div>" +
    '<button type="button" class="daily-start" aria-label="开始日常学习，待学新词 ' + learn +
    " 个，今日已学 " + done + " 个，" + (orderMode === "shuffle" ? "打乱顺序" : "正常顺序") +
    '" data-action="learn">开始学习</button>' +
    "</section>" +
    '<button type="button" class="learn-card review-card" aria-label="Review 复习，待复习 ' + review + ' 个" data-action="review">' +
    (review > 0 ? '<span class="review-badge" aria-hidden="true">' + (review > 99 ? "99+" : review) + "</span>" : "") +
    '<span class="study-card-head"><span class="t">Review</span>' + keyChip("R") +
    '<span class="study-en">复习</span></span>' +
    '<span class="review-meta"><span class="n">' + review + "</span>" +
    '<span class="s">' + (review > 0 ? "今日到期，点此复习" : "今日暂无到期") + "</span></span></button>" +
    "</div>" +
    '<section class="learn-card lesson-card" aria-label="每课学习">' +
    '<div class="study-card-head"><span class="t">每课学习</span>' +
    '<span class="study-en">选课</span></div>' +
    '<div class="grammar-entry"><span class="s">上下滑动看全部16课</span>' +
    '<button type="button" class="grammar-entry-btn" aria-label="听写：选一课，听音频写这一课的韩语单词" data-action="nav" data-view="dictation">' +
    icon("pen", 13) + "听写" + icon("chevR", 13) + "</button>" +
    '<button type="button" class="grammar-entry-btn" aria-label="默写：整课一张默写纸，中文默韩文或韩文默中文" data-action="nav" data-view="write">' +
    icon("pen", 13) + "默写" + icon("chevR", 13) + "</button>" +
    '<button type="button" class="grammar-entry-btn" aria-label="看每一课的重点句型" data-action="nav" data-view="grammar">重点句型' +
    icon("chevR", 13) + "</button></div>" +
    '<div class="lesson-grid">' + lessonCards + "</div>" +
    "</section>" +
    "</div>" +
    '<div class="home-icons">' +
    '<button type="button" aria-label="词书" data-action="nav" data-view="book">' + icon("book", 24) + "</button>" +
    '<button type="button" aria-label="语法区，每一课语法点" data-action="nav" data-view="grammar">' + icon("layers", 24) + "</button>" +
    '<button type="button" aria-label="生词本" data-action="nav" data-view="favorites">' + icon("archive", 24) + "</button>" +
    '<button type="button" aria-label="评论区，大家的评价" data-action="nav" data-view="comments">' + icon("message", 24) + "</button>" +
    '<button type="button" aria-label="背景" data-action="nav" data-view="wallpaper">' + icon("image", 24) + "</button>" +
    "</div>" +
    '<p class="credit font-credit">制作by洛水似凡尘</p>' +
    "</div>";
}

/* ---------- sub-page shell ---------- */
function pageHTML(title, body) {
  var nav = [["home", "首页", "home"], ["book", "词书", "book"], ["grammar", "语法", "layers"], ["favorites", "生词本", "star"], ["comments", "评论", "message"], ["settings", "设置", "gear"]];
  return '<div class="screen" style="background:' + fogBg() + '">' +
    '<div class="page-head">' +
    '<button type="button" class="back-btn" aria-label="返回首页" data-action="nav" data-view="home">' +
    icon("chevL", 22) + '<span class="small">首页</span></button>' +
    "<h1>" + esc(title) + '</h1><span style="width:56px"></span></div>' +
    '<div class="scroll page-scroll-pad"><div class="wrap">' + body + "</div></div>" +
    '<nav class="bottom-nav">' + nav.map(function (it) {
      return '<button type="button" aria-label="' + it[1] + '" data-action="nav" data-view="' + it[0] +
        '" class="' + (UI.view === it[0] ? "on" : "") + '">' + icon(it[2], 21) + it[1] + "</button>";
    }).join("") + "</nav></div>";
}
/* ---------- 新发音试听 ----------
   单词逐词单独生成、按课打包（assets/ko-new-review.js 的每词
   时间点）。第1–8课用 zip 语音包那套、第9–16课用今早自己
   生成的，k/t/g 强收音 104 词全部按规则改好，其余保留原
   片段；例句/搭配/语法例句全部逐条重新生成（ko-ex-<课>-<包>.mp3），
   学习里的单词和例句发音都是这一套，这里逐个试听单词、标记
   和下载第1–16课单词语音包。
   k/t 尾音修正（2026-12-16）：带 k/t 收尾的 50 词重新生成，
   尾音只收住口型不发出来（生成后去掉放出来的弱尾音），
   redo18.ktFix.ids 是这批词，行内标「尾音已改」；国籍单独
   一条 assets/ko-trial-gukjeok.mp3 放试听页最上面先听。
   语调方式（用户定）：向下、不要上扬。国籍流畅版（2026-12-16，
   用户反馈上一版音没问题但太奇怪很卡顿）：整词一次生成、不逐
   音节拼接、不截断元音，只把中间闭口空白收到约70毫秒；两音节
   都向下、ㄱ舌根抵软腭收住不送气、k尾音不发。用户确认后，
   其余 49 词已于 2026-12-16 按此方式全部改完（整词一次生成、
   去尾音释放、中间空白收到约85毫秒、响度对齐），同步进第1–8课
   连读包与语音包，个别词时长变长、后面时间点顺延。发音规则（用户定）：ㄱ舌根抵软腭
   不送气，ㄴ舌尖抵上齿龈鼻腔，ㄷ舌尖抵上齿龈阻塞松开不送气，
   ㄹ舌尖轻弹，ㅁ双唇紧闭鼻腔，ㅂ双唇紧闭阻塞松开不送气，
   ㅇ不发音。
   完整记录在 ko-new-review.js 的 redo18.ktFix.method。
   药店单独改版（2026-12-16，用户反馈 약국 发音有问题）：旧版
   第4课包里只剩前半截、后半个 국 被切掉；已整词重新生成
   （assets/ko-trial-yakguk.mp3，试听页最上面单独一条），
   同步替换进第4课连读包原时间点与语音包，记录在
   redo18.ktFix.yakgukFix。
   药局 NAVER 校准版（2026-12-16，用户定以后每个读音去 NAVER
   词典校准，他指出这条是向下发音）：NAVER 标准音标 [약꾹]，
   第二音节首音紧音化成 ㄲ、不送气；按音标拼写 약꾹 整词
   重新生成、语调向下、尾音只收住，同步进第4课连读包与
   语音包，试听卡片在最上面。
   v1.29 全重跑（2026-12-16，用户定以后全部去 NAVER 核对、
   现在重新全跑一遍 775 词）：644 词 NAVER 有词条逐个核对
   （609 词按词典标注读音生成，35 词词条未标音标按拼写加
   标准音变），短语/专名/成对词逐个成分核对 + 音变规则；
   220 词读音与拼写不同，行内标「读作 [..]」
   （redo18.naver.prons）。仍是自己生成的声音，不用 NAVER
   录音；语调向下、k/t/g 尾音只收住、中间闭口不断气。
   例句/搭配音频本轮未动。 */
var AUDIO_REVIEW_BAD_KEY = "luoshui-audio-review-bad";
var audioReviewSource = null, audioReviewTimer = null, audioReviewToken = 0;
function audioReviewBad() {
  try { return JSON.parse(window.localStorage.getItem(AUDIO_REVIEW_BAD_KEY) || "[]"); }
  catch (e) { return []; }
}
function audioReviewToggleBad(id) {
  var bad = audioReviewBad(), i = bad.indexOf(id);
  if (i >= 0) bad.splice(i, 1); else bad.push(id);
  try { window.localStorage.setItem(AUDIO_REVIEW_BAD_KEY, JSON.stringify(bad)); } catch (e) {}
  render();
}
function audioReviewClip(lesson, id) {
  var L = (typeof KO_NEW_REVIEW !== "undefined") && KO_NEW_REVIEW.lessons[String(lesson)];
  return L ? (L.clips[id] || null) : null;
}
function audioReviewBuffer(lesson) {
  var L = KO_NEW_REVIEW.lessons[String(lesson)];
  return packBuffer(L.src);
}
function stopAudioReview() {
  audioReviewToken++;
  UI.audioReviewSeq = false;
  UI.audioReviewPlaying = "";
  if (audioReviewTimer) { clearTimeout(audioReviewTimer); audioReviewTimer = null; }
  if (audioReviewSource) {
    try { audioReviewSource.onended = null; audioReviewSource.stop(); } catch (e) {}
    audioReviewSource = null;
  }
}
function playAudioReviewWord(word, done) {
  var clip = audioReviewClip(word.lesson, word.id);
  if (!clip) { if (done) done(); return; }
  var token = ++audioReviewToken;
  UI.audioReviewPlaying = word.id;
  render();
  var row = document.getElementById("ar-" + word.id);
  if (row && UI.audioReviewSeq) row.scrollIntoView({ block: "center", behavior: "smooth" });
  audioReviewBuffer(word.lesson).then(function (buffer) {
    if (token !== audioReviewToken) return;
    var ctx = ensureAudioCtx();
    if (ctx.state === "suspended") ctx.resume();
    var src = ctx.createBufferSource();
    src.buffer = buffer;
    src.connect(ctx.destination);
    audioReviewSource = src;
    src.onended = function () {
      if (token !== audioReviewToken) return;
      audioReviewSource = null;
      if (done) done();
      else { UI.audioReviewPlaying = ""; render(); }
    };
    src.start(0, Math.max(0, clip[0] - 0.02), clip[1] + 0.06);
  }).catch(function () {
    if (token !== audioReviewToken) return;
    UI.audioReviewPlaying = "";
    UI.audioReviewSeq = false;
    render();
    notice("新发音没能加载，联网后再试。");
  });
}
function playAudioReviewLesson(lesson) {
  var words = lessonWordsOf(lesson).filter(function (w) { return audioReviewClip(lesson, w.id); });
  UI.audioReviewSeq = true;
  var i = 0;
  var next = function () {
    if (!UI.audioReviewSeq || UI.view !== "audioreview") { stopAudioReview(); render(); return; }
    if (i >= words.length) {
      stopAudioReview(); render();
      notice("第" + lesson + "课试听完了。");
      return;
    }
    var w = words[i++];
    playAudioReviewWord(w, function () {
      audioReviewTimer = setTimeout(next, 550);
    });
  };
  next();
}
function audioReviewHTML() {
  var lesson = UI.audioReviewLesson || 1;
  var words = lessonWordsOf(lesson);
  var bad = audioReviewBad();
  var redo = (typeof KO_NEW_REVIEW !== "undefined" && KO_NEW_REVIEW.redo18) || null;
  var packMB = redo && redo.voicepackBytes
    ? "（约 " + (redo.voicepackBytes / 1048576).toFixed(1) + " MB）" : "";
  var tabs = LESSONS.map(function (l) {
    return '<button type="button" class="ar-tab' + (l.lesson === lesson ? " on" : "") +
      '" aria-label="试听第' + l.lesson + "课" +
      '" aria-pressed="' + (l.lesson === lesson) +
      '" data-action="audio-review-lesson" data-lesson="' + l.lesson + '">第' + l.lesson + "课</button>";
  }).join("");
  var ktIds = (redo && redo.ktFix && redo.ktFix.ids) || [];
  var naverProns = (redo && redo.naver && redo.naver.prons) || {};
  var rows = words.map(function (w, i) {
    var clip = audioReviewClip(lesson, w.id);
    var ktBadge = ktIds.indexOf(w.id) >= 0
      ? '<span class="ar-kt">尾音已改</span>' : "";
    var pron = naverProns[w.id] || "";
    var pronBadge = pron && pron.replace(/, /g, "/") !== w.ko.replace(/\?$/, "")
      ? '<span class="ar-kt">读作 <span lang="ko">[' +
        esc(pron.replace(/, /g, "] [")) + "]</span></span>" : "";
    var isBad = bad.indexOf(w.id) >= 0;
    var playing = UI.audioReviewPlaying === w.id;
    return '<div class="ar-row' + (playing ? " playing" : "") + (isBad ? " bad" : "") +
      '" id="ar-' + esc(w.id) + '">' +
      '<span class="ar-idx">' + (i + 1) + "</span>" +
      '<span class="ar-word"><b lang="ko">' + esc(w.ko) + "</b>" +
      '<span class="small muted">' + esc(w.meaning) + (w.pos ? " · " + esc(w.pos) : "") + pronBadge + ktBadge + "</span></span>" +
      (clip
        ? '<button type="button" class="ar-play" aria-label="试听 ' + esc(w.ko) +
          '" data-action="audio-review-play" data-id="' + esc(w.id) + '">' +
          icon(playing ? "volume" : "play", 18) + (playing ? "播放中" : "试听") + "</button>"
        : '<span class="ar-missing">待重新生成</span>') +
      '<button type="button" class="ar-mark' + (isBad ? " on" : "") +
      '" aria-label="' + (isBad ? "取消标记 " : "标记有问题 ") + esc(w.ko) +
      '" aria-pressed="' + isBad + '" data-action="audio-review-mark" data-id="' + esc(w.id) + '">' +
      (isBad ? "已标记" : "有问题") + "</button></div>";
  }).join("");
  return '<section class="ar-head">' +
    '<h2 class="set-h">新发音试听</h2>' +
    '<p class="small muted" style="margin:.375rem 0 0;line-height:1.7">' +
    "<b>第1–16课全部 775 个词</b>这一版全部去 <b>NAVER 词典</b>核对了标准发音再重新生成：644 个词在 NAVER 里有词条、逐个核对（609 个词典直接标了读音），短语、专名逐个成分核对后按标准音变定读。有 <b>220 个词实际读音和拼写不一样</b>，行里标了「读作」（比如 약국 读作 [약꾹]、한국어 读作 [한구거]、읽다 读作 [익따]）。声音还是我们自己生成的，不用 NAVER 录音、不用老师原音；学习里点单词听到的就是这一套，例句和搭配没动。逐个听，读得不对的点「有问题」标记，听完把问题清单发回来。" +
    "<br>语调和收音照旧：全部向下读，带 <b>k/t/g 强收音</b>的 104 个词（무엇、국적、미국、꽃、가족 等，标「尾音已改」）尾音只收住口型、<b>不发出来</b>，整词一次读完、中间不断气不卡顿。" +
    "</p>" +
    (redo && redo.ktFix && redo.ktFix.yakgukFix
      ? '<div class="ar-trial"><div class="ar-trial-main">' +
        '<b>药店 NAVER 校准版 · <span lang="ko">약국</span>（药店）· 读作 <span lang="ko">[약꾹]</span></b>' +
        '<span class="small muted">按 NAVER 词典标准发音校准：약국 实际读作 [약꾹]，第二个音节开头是紧音 ㄲ（不送气），不是松的 ㄱ。这一版全部 775 个词都这样去 NAVER 核对重跑了，약국 按 [약꾹] 整词重新生成：中间闭口不断气，语调向下，最后的 k 尾音只收住口型、不发出来。学习里点 약국 听到的就是这一版，先点右边听听对不对。</span></div>' +
        '<div class="ar-trial-btns">' +
        '<button type="button" class="ar-play" data-action="audio-review-play" data-id="l4-약국" ' +
        'aria-label="试听药店 약국，NAVER 校准读作 약꾹，紧音，语调向下，k 尾音已收住">' + icon("play", 18) + "试听药店</button>" +
        '<a class="pill pill-glass ar-download" href="' + esc(redo.ktFix.yakgukFix.trial) +
        '" download="약국-药店-试听.mp3" aria-label="下载药店 약국 这一条音频">' +
        icon("download", 16) + "下载这条</a></div></div>"
      : "") +
    (redo && redo.ktFix && redo.ktFix.trial
      ? '<div class="ar-trial"><div class="ar-trial-main">' +
        '<b>国籍 · <span lang="ko">국적</span>（国籍）· 读作 <span lang="ko">[국쩍]</span></b>' +
        '<span class="small muted">NAVER 词典标的读音是 [국쩍]，第二个音节开头紧音化。这版按 [국쩍] 整词重新生成：中间不断气，语调向下，ㄱ 舌根抵软腭收住、不送气，k 尾音不发出来。全部 775 个词都按这个方式核对重跑了，在下面逐个试听。</span></div>' +
        '<div class="ar-trial-btns">' +
        '<button type="button" class="ar-play" data-action="audio-review-play" data-id="l1-국적" ' +
        'aria-label="试听国籍 국적，向下语调，k 尾音已收住">' + icon("play", 18) + "试听国籍</button>" +
        '<a class="pill pill-glass ar-download" href="' + esc(redo.ktFix.trial) +
        '" download="국적-国籍-试听.mp3" aria-label="下载国籍 국적 这一条音频">' +
        icon("download", 16) + "下载这条</a></div></div>"
      : "") +
    '<div class="ar-actions">' +
    '<button type="button" class="pill pill-accent" data-action="audio-review-seq" aria-label="' +
    (UI.audioReviewSeq ? "停止连播" : "连播第" + lesson + "课全部单词") + '">' +
    icon(UI.audioReviewSeq ? "x" : "play", 16) +
    (UI.audioReviewSeq ? "停止连播" : "连播本课 " + words.length + " 词") + "</button>" +
    (redo && redo.voicepack
      ? '<a class="pill pill-glass ar-download" href="' + esc(redo.voicepack) +
        '" download="洛水韩语-第1-16课新发音语音包.zip" aria-label="下载第1到16课新发音语音包，整课连读加逐词音频加单词清单">' +
        icon("download", 16) + "下载第1–16课语音包" + packMB + "</a>"
      : "") +
    '<button type="button" class="pill pill-glass" data-action="audio-review-copy" aria-label="复制已标记有问题的单词清单">' +
    "复制问题清单（" + bad.length + "）</button></div>" +
    '<p class="small muted" style="margin:.625rem 0 0;line-height:1.6">' +
    "语音包里有：第1–16课单词整课连读（16 个 mp3）、每个词单独的音频（775 个）、单词清单表格（带每个词的标准发音），解压就能离线听；例句和搭配的发音在学习和语法区里点开听。</p>" +
    '<div class="ar-tabs" role="group" aria-label="选择课">' + tabs + "</div></section>" +
    '<div class="ar-list">' + rows + "</div>";
}
function wordRowsHTML(words) {
  if (words.length === 0) return '<p class="small muted" style="padding:2.5rem 0;text-align:center">这里还没有单词</p>';
  var today = todayStr(), tomorrow = todayStr(1);
  return '<div style="margin-top:.5rem">' + words.map(function (w) {
    var p = prog(w.id);
    var status, statusStyle = "";
    if (!p || !p.nextReview) status = "未学";
    else if (p.nextReview <= today) { status = "今日待复习"; statusStyle = ' style="font-weight:500;color:#e86a17"'; }
    else if (p.nextReview === tomorrow) status = "明天复习";
    else status = "下次 " + p.nextReview.slice(5);
    return '<button type="button" class="word-row" data-action="open-word" data-id="' + esc(w.id) + '">' +
      '<span style="min-width:0"><span style="font-size:1.125rem;font-weight:600">' + esc(w.ko) + "</span>" +
      '<span class="small muted" style="margin-left:.5rem">' + esc(POS_ABBR[w.pos] || w.pos) + " " + esc(w.meaning) + "</span></span>" +
      '<span style="display:flex;flex-shrink:0;align-items:center;gap:.5rem;font-size:.75rem" class="muted">' +
      (isFavorite(w.id) ? '<span class="star-on">' + icon("star", 14, true) + "</span>" : "") +
      (p && p.dots > 0 ? dotsRow(p.dots) : "") +
      "<span>第" + w.lesson + "课</span><span" + statusStyle + ">" + status + "</span></span></button>";
  }).join("") + "</div>";
}
var wordsByLesson = null;
function lessonWordsOf(lesson) {
  if (!wordsByLesson) {
    wordsByLesson = {};
    WORDS.forEach(function (w) {
      (wordsByLesson[w.lesson] = wordsByLesson[w.lesson] || []).push(w);
    });
  }
  return wordsByLesson[lesson] || [];
}
/* ---------- 听写：选一课，只听写这一课的单词 ----------
   每轮从本课单词里打乱抽 20 题，不混搭配短语和例句；可重听、
   慢速，判对错并显示正确答案；每课统计答题数/答对数/完成轮数/
   最好正确率，存在本机。 */
var DICT_ROUND = 20;
function dictItemsFor(lesson) {
  var items = [], seen = {};
  WORDS.filter(function (w) { return w.lesson === lesson; }).forEach(function (w) {
    /* 本课里同一个词只出一道，不在一轮里重复考 */
    if (!w.ko || seen[w.ko]) return;
    seen[w.ko] = 1;
    items.push({ ko: w.ko, zh: w.meaning });
  });
  return items;
}
function dictStats(lesson) {
  if (!DB.dictation) DB.dictation = {};
  if (!DB.dictation[lesson]) {
    DB.dictation[lesson] = { done: 0, correct: 0, rounds: 0, bestPct: 0 };
  }
  return DB.dictation[lesson];
}
function startDictation(lesson) {
  var items = shuffle(dictItemsFor(lesson)).slice(0, DICT_ROUND);
  if (!items.length) { notice("这一课还没有可听写的词。"); return; }
  UI.dict = {
    lesson: lesson, items: items, idx: 0, correct: 0, wrong: [],
    phase: "answer", lastOk: null, gaveUp: false, finished: false,
    spellInput: "", koShift: false, hwMode: false, showKoKeyboard: true,
    spellKey: 1, prevSpellAnswer: "", spellFresh: true
  };
  UI.view = "dictation";
  render();
  speakKorean(items[0].ko, settings().rate);
}
function dictCurrent() {
  return UI.dict ? UI.dict.items[UI.dict.idx] : null;
}
function submitDictation(gaveUp) {
  var d = UI.dict, item = dictCurrent();
  if (!d || !item || d.phase !== "answer") return;
  /* 与默写同一标准：交卷读输入框实值，判题走同一套归一化 */
  syncSpellInputFromDOM(d);
  if (!gaveUp && !d.spellInput.trim()) { notice("先把听到的韩语写下来，再交卷。"); return; }
  var ok = !gaveUp &&
    normalizeSpelling(d.spellInput) === normalizeSpelling(item.ko);
  d.prevSpellAnswer = d.spellInput || "";
  releaseSpellInput(d);
  d.lastOk = ok;
  d.gaveUp = !!gaveUp;
  d.phase = "reveal";
  if (ok) d.correct++;
  else d.wrong.push({ ko: item.ko, zh: item.zh, mine: d.spellInput.trim() });
  var st = dictStats(d.lesson);
  st.done++;
  if (ok) st.correct++;
  persist();
  playFx(ok);
  speakKorean(item.ko, settings().rate);
  render();
}
function nextDictation() {
  var d = UI.dict;
  if (!d || d.phase !== "reveal") return;
  if (d.idx + 1 >= d.items.length) {
    d.finished = true;
    var pct = Math.round(d.correct / d.items.length * 100);
    var st = dictStats(d.lesson);
    st.rounds++;
    if (pct > st.bestPct) st.bestPct = pct;
    persist();
    render();
    return;
  }
  d.idx++;
  d.phase = "answer";
  d.lastOk = null;
  d.gaveUp = false;
  d.spellInput = "";
  d.spellKey = (d.spellKey || 0) + 1;
  d.spellFresh = true;
  clearHW();
  render();
  speakKorean(dictCurrent().ko, settings().rate);
}
function dictationHTML() {
  var d = UI.dict;
  if (!d) {
    var totalDone = 0, totalCorrect = 0;
    var cards = LESSONS.map(function (l) {
      var st = (DB.dictation && DB.dictation[l.lesson]) || null;
      var count = dictItemsFor(l.lesson).length;
      if (st) { totalDone += st.done; totalCorrect += st.correct; }
      return '<button type="button" class="glass dict-lesson" aria-label="开始第' + l.lesson +
        '课听写，' + esc(l.zhTitle) + '" data-action="dict-lesson" data-lesson="' + l.lesson + '">' +
        '<span style="display:flex;align-items:baseline;gap:.5rem;flex-wrap:wrap">' +
        '<span style="font-size:1.125rem;font-weight:700">第' + l.lesson + "课</span>" +
        '<span class="muted">' + esc(l.koTitle) + " · " + esc(l.zhTitle) + "</span></span>" +
        '<span class="small muted" style="display:block;margin-top:.375rem;line-height:1.6">' +
        "本课单词 " + count + " 个 · 每轮 " + DICT_ROUND + " 题" +
        (st && st.done
          ? " · 已听写 " + st.done + " 题，答对 " + st.correct + "（" +
            Math.round(st.correct / st.done * 100) + "%）" +
            (st.rounds ? " · 完成 " + st.rounds + " 轮，最好 " + st.bestPct + "%" : "")
          : " · 还没听写过") +
        "</span></button>";
    }).join("");
    return '<p class="small muted" style="margin:.25rem 0 0;line-height:1.7">' +
      "选一课开始：听音频，把这一课的单词写下来。可以重听、慢速播放，交卷立刻判对错。" +
      (totalDone
        ? "你一共听写了 " + totalDone + " 题，答对 " + totalCorrect +
          " 题（" + Math.round(totalCorrect / totalDone * 100) + "%）。"
        : "") +
      "</p>" + cards;
  }
  if (d.finished) {
    var pct = Math.round(d.correct / d.items.length * 100);
    var st2 = dictStats(d.lesson);
    return '<section class="glass" style="border-radius:1.25rem;padding:1.5rem;text-align:center;margin-top:1rem">' +
      '<p style="margin:0;font-size:1.375rem;font-weight:800">第' + d.lesson + "课听写完成</p>" +
      '<p style="margin:.75rem 0 0;font-size:2.5rem;font-weight:800;color:var(--accent)">' +
      d.correct + " / " + d.items.length + "</p>" +
      '<p class="muted" style="margin:.25rem 0 0">正确率 ' + pct + "% · 本课累计答对 " +
      st2.correct + "/" + st2.done + " · 最好一轮 " + st2.bestPct + "%</p>" +
      '<div style="margin-top:1.25rem;display:flex;gap:.625rem;justify-content:center;flex-wrap:wrap">' +
      '<button type="button" class="pill pill-accent" data-action="dict-lesson" data-lesson="' +
      d.lesson + '">再来一轮</button>' +
      '<button type="button" class="pill pill-glass" data-action="dict-exit">选其他课</button></div></section>' +
      (d.wrong.length
        ? '<section style="margin-top:1.5rem"><h2 class="set-h">错题回顾 · ' + d.wrong.length + " 个</h2>" +
          d.wrong.map(function (w) {
            return '<div class="glass dict-wrong">' +
              '<button type="button" class="grow" style="text-align:left;min-width:0" aria-label="播放 ' +
              esc(w.ko) + ' 发音" data-action="speak" data-text="' + esc(w.ko) + '">' +
              '<span style="font-weight:700">' + esc(w.ko) + "</span>" +
              '<span class="muted" style="margin-left:.5rem">' + esc(w.zh) + "</span>" +
              '<span class="small" style="display:block;margin-top:.25rem;color:var(--danger)">' +
              (w.mine ? "你写的：" + esc(w.mine) : "没写出来") + "</span></button>" +
              icon("volume", 18) + "</div>";
          }).join("") + "</section>"
        : '<p style="margin-top:1.5rem;text-align:center;font-weight:700;color:var(--accent)">全部听对了，耳朵很灵！</p>');
  }
  var item = dictCurrent();
  var answered = d.idx + (d.phase === "reveal" ? 1 : 0);
  var html = '<div style="display:flex;align-items:center;gap:.75rem;flex-wrap:wrap;margin-top:.5rem">' +
    '<span class="round-chip">第' + d.lesson + "课听写 · 单词</span>" +
    '<span class="small muted" style="font-weight:600">' + (d.idx + 1) + " / " + d.items.length +
    " · 已答对 " + d.correct + (answered ? "（" + Math.round(d.correct / answered * 100) + "%）" : "") +
    "</span>" +
    '<button type="button" class="small muted" style="margin-left:auto;text-decoration:underline;text-underline-offset:4px" data-action="dict-exit">结束本轮</button></div>' +
    '<div class="dict-progress" aria-hidden="true"><i style="width:' +
    Math.round(answered / d.items.length * 100) + '%"></i></div>' +
    '<section class="glass" style="border-radius:1.25rem;padding:1.5rem 1.25rem;margin-top:1rem;text-align:center">' +
    '<button type="button" class="listen-btn" style="margin:0 auto" aria-label="播放听写音频" data-action="dict-listen">' +
    icon("volume", 30) + "</button>" +
    '<div style="margin-top:1rem;display:flex;gap:.625rem;justify-content:center;flex-wrap:wrap">' +
    '<button type="button" class="pill pill-glass" data-action="dict-listen">' + icon("volume", 16) + "重听</button>" +
    '<button type="button" class="pill pill-glass" data-action="dict-slow">慢速播放</button></div>';
  if (d.phase === "answer") {
    html += '<form id="dict-form" style="margin-top:1.25rem">' +
      '<input id="spell-input" class="spell-input" name="spell-q' + (d.spellKey || 0) +
      '" data-spell-key="' + (d.spellKey || 0) + '" aria-label="写下听到的韩语" value="' +
      esc(d.spellInput) + '" placeholder="写下听到的韩语" lang="ko" enterkeyhint="done" ' +
      'autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false"' +
      (d.hwMode ? ' inputmode="none"' : "") + " /></form>" +
      '<div style="margin-top:1rem;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:.5rem 1.5rem">' +
      '<button type="button" aria-pressed="' + (!d.hwMode && d.showKoKeyboard) +
      '" data-action="toggle-kb" class="small muted" style="display:flex;align-items:center;gap:.375rem;text-decoration:underline;text-underline-offset:4px">' +
      icon("keyboard", 16) + (!d.hwMode && d.showKoKeyboard ? "收起韩语键盘" : "打开韩语键盘") + "</button>" +
      '<button type="button" aria-pressed="' + !!d.hwMode +
      '" data-action="toggle-hw" class="small muted" style="display:flex;align-items:center;gap:.375rem;text-decoration:underline;text-underline-offset:4px">' +
      icon("pen", 16) + (d.hwMode ? "收起手写板" : "手写输入") + "</button></div>" +
      '<div style="margin-top:1.25rem;display:flex;gap:.625rem;justify-content:center;flex-wrap:wrap">' +
      '<button type="button" class="pill pill-accent" data-action="dict-submit">交卷</button>' +
      '<button type="button" class="pill pill-glass" data-action="dict-giveup">听不出来，看答案</button></div>';
    if (d.hwMode) html += handwritingHTML();
    else if (d.showKoKeyboard) html += koreanKeyboardHTML();
  } else {
    html += '<div class="animate-pop" style="margin-top:1.25rem">' +
      '<p style="margin:0;font-size:1.25rem;font-weight:800;color:' +
      (d.lastOk ? "var(--accent)" : "var(--danger)") + '">' +
      (d.lastOk ? "听对了！" : d.gaveUp ? "答案是这个，记住它" : "差一点，正确答案是") + "</p>" +
      '<p style="margin:.5rem 0 0;font-size:2.25rem;font-weight:800">' + esc(item.ko) + "</p>" +
      '<p class="muted" style="margin:.375rem 0 0">/' + esc(romanize(item.ko)) + "/ · " +
      esc(item.zh) + "</p>" +
      (!d.lastOk ? spellMineHTML(d.spellInput, item.ko) : "") +
      '<div style="margin-top:1.25rem"><button type="button" class="pill pill-accent" data-action="dict-next">' +
      (d.idx + 1 >= d.items.length ? "看本轮成绩" : "下一题") + "</button></div></div>";
  }
  html += "</section>";
  return html;
}

/* ---------- 默写：整课一张默写纸，只用 PDF 单词表 ----------
   像老师发的默写纸一样：一课全部单词一页列完，两种方向——
   中文→韩文（看中文写韩文）、韩文→中文（看韩文写意思）。
   词只从 PDF 单词表（WORDS，第1–16课共 775 词）里出，不混
   例句、搭配；默认按 PDF 里的顺序（WRITE_ORDER 是从 PDF 逐课
   提取对齐的顺序：第六课 PDF 占两页已合并，第十课 저녁 在
   PDF 里重复出现只留一个，第十四课 PDF 的「하다=戴」按词库
   修正为 귀걸이를 하다），也可以打乱顺序默。交卷判分、标对错、
   错题给正确答案，每课每方向记成绩（DB.writeStats）。 */
var WRITE_ORDER = {
  1: ["l1-중국", "l1-일본", "l1-미국", "l1-한국", "l1-프랑스", "l1-독일", "l1-호주", "l1-영국", "l1-선생님", "l1-학생", "l1-의사", 
    "l1-회사원", "l1-요리사", "l1-기자", "l1-가수", "l1-군인", "l1-안녕하세요", "l1-만나서 반가워요", "l1-안녕히 계세요", "l1-안녕히 가세요", 
    "l1-저", "l1-씨", "l1-네", "l1-주부", "l1-어느", "l1-나라", "l1-캐나다", "l1-만나서 반갑습니다", "l1-인도", "l1-아니요", "l1-여러분", 
    "l1-직업", "l1-무엇", "l1-러시아", "l1-파키스탄", "l1-명함", "l1-이름", "l1-전화번호", "l1-영어", "l1-국적", "l1-안녕하십니까"],
  2: ["l2-책상", "l2-의자", "l2-공책", "l2-볼펜", "l2-연필", "l2-가방", "l2-지우개", "l2-시계", "l2-모자", "l2-우산", "l2-신문", 
    "l2-카메라", "l2-사전", "l2-안경", "l2-휴대폰", "l2-남자 친구", "l2-동전", "l2-차", "l2-한국어", "l2-친구", "l2-여자 친구", "l2-뭐", 
    "l2-창문", "l2-지도", "l2-전자사전", "l2-한국어로", "l2-자", "l2-필통", "l2-잡지", "l2-지갑", "l2-여기 있어요", "l2-커피", "l2-좀", 
    "l2-콜라", "l2-주스", "l2-교통카드", "l2-휴지", "l2-물", "l2-어서 오세요", "l2-사과", "l2-오렌지", "l2-영화", "l2-컴퓨터", "l2-우유", 
    "l2-바나나", "l2-딸기", "l2-텔레비전", "l2-서울대학교", "l2-제", "l2-침대", "l2-룸메이트", "l2-냉장고", "l2-에어컨", "l2-우리"],
  3: ["l3-자다", "l3-공부하다", "l3-일하다", "l3-운동하다", "l3-숙제를 하다", "l3-옷을 사다", "l3-영화를 보다", "l3-친구를 만나다", 
    "l3-태권도를 배우다", "l3-밥을 먹다", "l3-커피를 마시다", "l3-책을 읽다", "l3-도서관", "l3-집", "l3-백화점", "l3-시장", "l3-공원", 
    "l3-커피숍", "l3-극장", "l3-학교", "l3-식당", "l3-회사", "l3-지금", "l3-하다", "l3-쉬다", "l3-한국어", "l3-마시다", "l3-먹다", 
    "l3-보다", "l3-피자", "l3-사다", "l3-읽다", "l3-배우다", "l3-일본어", "l3-아르바이트", "l3-요리", "l3-만나다", "l3-오늘", "l3-그리고", 
    "l3-어디", "l3-고기", "l3-프랑스어", "l3-드라마", "l3-그럼", "l3-스포츠 센터", "l3-차", "l3-가르치다", "l3-언어교육원", "l3-불고기"],
  4: ["l4-공항", "l4-우체국", "l4-대사관", "l4-은행", "l4-가게", "l4-약국", "l4-병원", "l4-미용실", "l4-앞", "l4-뒤", "l4-옆", 
    "l4-안", "l4-아래", "l4-밑", "l4-위", "l4-인사동", "l4-N서울 타워", "l4-명동", "l4-남산", "l4-대학로", "l4-청계천", "l4-찻집", 
    "l4-서울", "l4-시내", "l4-구경하다", "l4-쇼핑하다", "l4-연극", "l4-알다", "l4-어머니", "l4-아버지", "l4-잘 지내다", "l4-기숙사", 
    "l4-사진", "l4-매일", "l4-그", "l4-반", "l4-사랑하다", "l4-서점", "l4-빵집", "l4-화장실"],
  5: ["l5-일", "l5-이", "l5-삼", "l5-사", "l5-오", "l5-육", "l5-칠", "l5-팔", "l5-구", "l5-십", "l5-월요일", "l5-화요일", 
    "l5-수요일", "l5-목요일", "l5-금요일", "l5-토요일", "l5-일요일", "l5-주말", "l5-며칠", "l5-시험", "l5-언제", "l5-무슨", "l5-생일", 
    "l5-하고", "l5-크리스마스", "l5-파티", "l5-시간", "l5-미안하다", "l5-약속", "l5-같이", "l5-어제", "l5-COEX몰", "l5-카드", "l5-선물", 
    "l5-세수하다", "l5-이를 닦다", "l5-거기", "l5-산책하다", "l5-사진을 찍다", "l5-누구", "l5-혼자", "l5-끝나다", "l5-그래서", "l5-내일", 
    "l5-스케줄", "l5-지난주"],
  6: ["l6-갈비탕", "l6-김밥", "l6-김치", "l6-김치찌개", "l6-냉면", "l6-라면", "l6-불고기", "l6-비빔밥", "l6-샌드위치", "l6-스파게티", 
    "l6-피자", "l6-햄버거", "l6-귤", "l6-딸기", "l6-사과", "l6-수박", "l6-하나", "l6-둘", "l6-셋", "l6-넷", "l6-다섯", "l6-여섯", 
    "l6-일곱", "l6-여덟", "l6-아홉", "l6-열", "l6-얼마", "l6-십원", "l6-오십원", "l6-백원", "l6-아이스크림", "l6-메뉴", "l6-좋아하다", 
    "l6-우동", "l6-그래요?", "l6-여기요", "l6-맛있다", "l6-싸다", "l6-좋다", "l6-길", "l6-복잡하다", "l6-노래", "l6-아리랑", "l6-바지", 
    "l6-운동화", "l6-아저씨", "l6-모두", "l6-또", "l6-배", "l6-키위", "l6-파인애플", "l6-박스", "l6-멜론", "l6-달걀", "l6-과자", 
    "l6-케이크", "l6-아이스커피", "l6-에스프레소", "l6-돈가스", "l6-점심", "l6-오백원", "l6-천원", "l6-오천원", "l6-만원", "l6-오만원", 
    "l6-앉다", "l6-주다", "l6-잠깐만", "l6-기다리다", "l6-빵", "l6-몇", "l6-맥주", "l6-급", "l6-물건", "l6-팔다", "l6-인치", "l6-아주", 
    "l6-리모컨", "l6-깨끗하다", "l6-많이", "l6-권", "l6-전화하다", "l6-비싸다", "l6-깎아 주다"],
  7: ["l7-흐리다", "l7-맑다", "l7-덥다", "l7-춥다", "l7-따뜻하다", "l7-시원하다", "l7-비가 오다", "l7-눈이 오다", "l7-계절", "l7-봄", 
    "l7-여름", "l7-가을", "l7-겨울", "l7-쉽다", "l7-어렵다", "l7-맵다", "l7-가볍다", "l7-무겁다", "l7-날씨", "l7-어때요?", "l7-재미있다", 
    "l7-동생", "l7-떡볶이", "l7-재미없다", "l7-도쿄", "l7-조심해서 오세요", "l7-런던", "l7-싱가포르", "l7-모스크바", "l7-어떻다", "l7-파리", 
    "l7-요즘", "l7-쉬는 시간", "l7-이야기하다", "l7-고향", "l7-스키장", "l7-뉴욕", "l7-단풍", "l7-베이징", "l7-수영장", "l7-꽃", "l7-바다", 
    "l7-생선", "l7-부산", "l7-작년", "l7-브라질", "l7-에서", "l7-브라질리아", "l7-항상", "l7-처음", "l7-하늘", "l7-눈사람", "l7-만들다", 
    "l7-태국", "l7-수영하다", "l7-망고", "l7-선글라스", "l7-부채", "l7-슬리퍼"],
  8: ["l8-골프를 치다", "l8-자전거를 타다", "l8-게임을 하다", "l8-테니스를 치다", "l8-농구를 하다", "l8-피아노를 치다", "l8-당구를 치다", 
    "l8-스키를 타다", "l8-기타를 치다", "l8-스케이트를 타다", "l8-축구를 하다", "l8-낮잠을 자다", "l8-등산을 하다", "l8-산책을 하다", "l8-여행을 하다", 
    "l8-노래방에 가다", "l8-찜질방에 가다", "l8-걷다", "l8-버스", "l8-타다", "l8-걸어서 가다", "l8-음악", "l8-듣다", "l8-뉴스", "l8-방송", 
    "l8-잘", "l8-생활", "l8-조금", "l8-심심하다", "l8-한강", "l8-그런데", "l8-어떻게", "l8-가깝다", "l8-관악산", "l8-시청", "l8-정말", 
    "l8-많다", "l8-자주", "l8-그래요", "l8-다음", "l8-피곤하다", "l8-크다", "l8-식혜", "l8-저기", "l8-수업", "l8-오후", "l8-운동장", 
    "l8-번"],
  9: ["l9-가족", "l9-할머니", "l9-할아버지", "l9-어머니", "l9-아버지", "l9-누나", "l9-형", "l9-언니", "l9-오빠", "l9-여동생", "l9-남동생", 
    "l9-아내", "l9-남편", "l9-딸", "l9-아들", "l9-살", "l9-열", "l9-스물", "l9-서른", "l9-마흔", "l9-쉰", "l9-예순", "l9-일흔", 
    "l9-여든", "l9-아흔", "l9-백", "l9-나이-연세", "l9-먹다/마시다-드시다", "l9-사람/명-분", "l9-이름-성함", "l9-있다-계시다", "l9-자다-주무시다", 
    "l9-집-댁", "l9-운전", "l9-수학", "l9-인사하다", "l9-이쪽", "l9-한테서", "l9-뭘요", "l9-동아리", "l9-같은 과", "l9-역사", "l9-이분", 
    "l9-우리", "l9-다니다", "l9-친절하다", "l9-사장님", "l9-전에", "l9-멋있다", "l9-부모님", "l9-미인", "l9-대학교", "l9-신문사", "l9-중학교", 
    "l9-강아지", "l9-가족사진", "l9-웃다", "l9-취미"],
  10: ["l10-새벽", "l10-아침", "l10-낮", "l10-저녁", "l10-밤", "l10-오전", "l10-오후", "l10-버스를 기다리다", "l10-버스를 타다", 
    "l10-빨래하다", "l10-샤워하다", "l10-세수하다", "l10-요리하다", "l10-운전하다", "l10-일어나다", "l10-전화하다", "l10-청소하다", 
    "l10-컴퓨터를 하다", "l10-회의하다", "l10-시", "l10-분", "l10-반", "l10-쯤", "l10-수업을 하다", "l10-시험을 보다", "l10-그리다", 
    "l10-조금 후", "l10-이번", "l10-방학", "l10-주말 잘 보내다", "l10-데이트하다", "l10-강남", "l10-여의도", "l10-박물관", "l10-연습", 
    "l10-인천", "l10-전주", "l10-전통", "l10-이메일"],
  11: ["l11-머리", "l11-목", "l11-어깨", "l11-팔", "l11-손", "l11-가슴", "l11-배", "l11-허리", "l11-다리", "l11-무릎", "l11-발", 
    "l11-몸", "l11-얼굴", "l11-눈", "l11-코", "l11-입", "l11-귀", "l11-기침을 하다", "l11-목이 아프다", "l11-열이 나다", 
    "l11-콧물이 나다", "l11-아프다", "l11-바쁘다", "l11-배고프다", "l11-예쁘다", "l11-편지", "l11-쓰다", "l11-나쁘다", "l11-담배를 피우다", 
    "l11-알겠다", "l11-늦다", "l11-감기에 걸리다", "l11-유행이다", "l11-약", "l11-푹 쉬다", "l11-말을 하다", "l11-오래", "l11-목욕하다", 
    "l11-술", "l11-씻다", "l11-따뜻한 물", "l11-얼음물", "l11-손님", "l11-리포트", "l11-내년", "l11-결혼하다", "l11-괜찮다", 
    "l11-다행이다", "l11-너무", "l11-무리하다", "l11-생신", "l11-내다", "l11-알람", "l11-끄다", "l11-걱정", "l11-발음", "l11-피시방", 
    "l11-싸우다", "l11-이렇게"],
  12: ["l12-공", "l12-실례지만 누구세요?", "l12-여보세요", "l12-전화번호", "l12-휴대폰 번호", "l12-문자를 받다", "l12-문자를 보내다", 
    "l12-전화를 받다", "l12-전화를 하다", "l12-그렇습니다", "l12-오랜만이에요", "l12-일", "l12-사무실", "l12-뭘요", "l12-맛없다", "l12-왜", 
    "l12-조금 전", "l12-늦잠", "l12-여행사", "l12-아까", "l12-그럼요", "l12-이따", "l12-다른", "l12-다", "l12-장소", "l12-몰라서"],
  13: ["l13-버스", "l13-기차", "l13-비행기", "l13-배", "l13-택시", "l13-자전거", "l13-지하철", "l13-오토바이", "l13-타다", 
    "l13-갈아타다", "l13-내리다", "l13-고속버스 터미널", "l13-기차역", "l13-버스 정류장", "l13-지하철역", "l13-멀다", "l13-얼마나", "l13-걸리다", 
    "l13-시간", "l13-알아보다", "l13-몽고", "l13-닫다", "l13-돕다", "l13-칠판", "l13-울다", "l13-가위바위보", "l13-쭉", "l13-서울역", 
    "l13-한국말", "l13-아직", "l13-세우다", "l13-경주", "l13-인천 터미널", "l13-김포공항", "l13-신호등", "l13-정문", "l13-호선", 
    "l13-얼마 전", "l13-구급차", "l13-다음 날"],
  14: ["l14-구두", "l14-모자", "l14-바지", "l14-셔츠", "l14-양복", "l14-운동화", "l14-원피스", "l14-치마", "l14-코트", "l14-신다", 
    "l14-쓰다", "l14-입다", "l14-크다", "l14-작다", "l14-길다", "l14-짧다", "l14-높다", "l14-낮다", "l14-비싸다", "l14-싸다", 
    "l14-불편하다", "l14-편하다", "l14-두껍다", "l14-얇다", "l14-귀엽다", "l14-똑똑하다", "l14-멋있다", "l14-예쁘다", "l14-친절하다", 
    "l14-살다", "l14-열다", "l14-놀다", "l14-어떤", "l14-유행이다", "l14-무섭다", "l14-슬프다", "l14-키", "l14-청바지", "l14-체격이 좋다", 
    "l14-마음", "l14-미니스커트", "l14-선물하다", "l14-보내다", "l14-드리다", "l14-한번", "l14-막걸리", "l14-도시", "l14-한복", 
    "l14-티셔츠", "l14-스타일", "l14-단순하다", "l14-사탕", "l14-수료식", "l14-목도리", "l14-귀걸이", "l14-기쁘다", "l14-귀걸이를 하다", 
    "l14-가지다", "l14-모르겠어요"],
  15: ["l15-돈을 바꾸다", "l15-비행기 표를 예매하다", "l15-여권을 만들다", "l15-호텔을 예약하다", "l15-도착하다", "l15-돌아오다", "l15-여행하다", 
    "l15-출발하다", "l15-경치가 아름답다", "l15-구경거리가 많다", "l15-맛있는 음식이 많다", "l15-물건 값이 싸다", "l15-사람도 없고 조용하다", "l15-반지", 
    "l15-프러포즈", "l15-날", "l15-해운대", "l15-떠나다", "l15-안동", "l15-찜닭", "l15-평창", "l15-즐겁다", "l15-휴가", "l15-야구 경기", 
    "l15-야구장", "l15-말", "l15-닭갈비", "l15-춘천", "l15-곳", "l15-신혼여행", "l15-미술관", "l15-남이섬", "l15-섬", "l15-삼악산", 
    "l15-올라가다", "l15-보이다", "l15-막국수", "l15-질문"],
  16: ["l16-계획하다", "l16-선물하다", "l16-식사하다", "l16-연락하다", "l16-준비하다", "l16-초대하다", "l16-축하하다", "l16-늦게", "l16-많이", 
    "l16-빨리", "l16-열심히", "l16-일찍", "l16-잘", "l16-조금", "l16-천천히", "l16-모임", "l16-점수", "l16-음료수", "l16-별일", 
    "l16-사 가다", "l16-이사를 하다", "l16-휴일", "l16-돈을 찾다", "l16-팝콘", "l16-춤을 추다", "l16-들어오다", "l16-아니에요", "l16-곧", 
    "l16-시간을 보내다", "l16-참", "l16-이메일 주소", "l16-몰라요", "l16-답장", "l16-놀이", "l16-세계"]
};
var WRITE_POS_SHORT = { "名词": "名", "动词": "动", "形容词": "形", "副词": "副",
  "代词": "代", "数词": "数", "短语": "词组", "句子": "句", "冠形词": "冠",
  "依存名词": "依名", "感叹词": "感", "助词": "助", "后缀": "后缀", "量词": "量" };
function writeWordsFor(lesson) {
  var ids = WRITE_ORDER[lesson] || [];
  var words = ids.map(function (id) { return WORD_BY_ID[id]; })
    .filter(function (w) { return !!w; });
  return words.length ? words : lessonWordsOf(lesson).slice();
}
function writeStats(lesson, dir) {
  if (!DB.writeStats) DB.writeStats = {};
  var key = lesson + "-" + dir;
  if (!DB.writeStats[key]) {
    DB.writeStats[key] = { done: 0, correct: 0, rounds: 0, bestPct: 0, lastPct: 0 };
  }
  return DB.writeStats[key];
}
function startWrite(lesson, dir, order) {
  var words = writeWordsFor(lesson);
  if (!words.length) { notice("这一课还没有可默写的词。"); return; }
  if (order === "shuffle") words = shuffle(words);
  UI.write = {
    lesson: lesson, dir: dir === "kozh" ? "kozh" : "zhko",
    order: order === "shuffle" ? "shuffle" : "pdf",
    items: words, answers: words.map(function () { return ""; }),
    graded: false, results: null, correct: 0,
    confirmBlank: false, showWrongOnly: false,
    koShift: false, showKb: false, hwMode: false, focusIdx: 0
  };
  UI.writeDir = UI.write.dir;
  UI.writeOrder = UI.write.order;
  UI.view = "write";
  render();
  var sc = appEl.querySelector(".scroll");
  if (sc) sc.scrollTop = 0;
}
/* 中文答案归一化：空格标点括号不算差别（和韩语判题同一把尺子） */
function normalizeZh(s) {
  var t = String(s == null ? "" : s);
  if (t.normalize) t = t.normalize("NFC");
  return t.replace(/[\s，。；;、：:？?！!·…—\-/()（）「」“”‘’"']/g, "").toLowerCase().trim();
}
/* 一个词的中文意思可接受写法：分号/斜杠分开的任一义项、全写、
   括号可省可留（打（小时）工→打工/打小时工）、开头的拉丁字母
   可省（N首尔塔→首尔塔、COEX购物中心→购物中心） */
function zhVariants(meaning) {
  var out = {}, parts = String(meaning).split(/[；;、，,/]/);
  function add(v) {
    var n = normalizeZh(v);
    if (n) out[n] = 1;
    var noParen = String(v).replace(/（[^）]*）|\([^)]*\)/g, "");
    var n2 = normalizeZh(noParen);
    if (n2) out[n2] = 1;
    var noLatin = noParen.replace(/^[A-Za-z]+/, "");
    var n3 = normalizeZh(noLatin);
    if (n3) out[n3] = 1;
  }
  add(meaning);
  parts.forEach(add);
  return out;
}
/* 一个词的韩文可接受写法：斜杠/连字符分开的任一写法或全写
   （사람/명-분→사람/명/分…、먹다/마시다-드시다→먹다/마시다/드시다） */
function koVariants(ko) {
  var out = {};
  function add(v) {
    var n = normalizeSpelling(v);
    if (n) out[n] = 1;
  }
  add(ko);
  String(ko).split(/[/\-]/).forEach(add);
  return out;
}
function writeAnswerOk(word, input, dir, lessonWords) {
  var mine = dir === "zhko" ? normalizeSpelling(input) : normalizeZh(input);
  if (!mine) return false;
  if (dir === "kozh") return !!zhVariants(word.meaning)[mine];
  if (koVariants(word.ko)[mine]) return true;
  /* 同一课里中文意思完全相同的词（学习=공부하다/배우다、您好=
     안녕하세요/안녕하십니까），看中文默韩文时写哪个都算对，
     不让同学在两个一样的问题上猜老师想要哪个 */
  var myZh = normalizeZh(word.meaning);
  for (var i = 0; i < lessonWords.length; i++) {
    var w = lessonWords[i];
    if (w.id !== word.id && normalizeZh(w.meaning) === myZh &&
        koVariants(w.ko)[mine]) return true;
  }
  return false;
}
function syncWriteAnswersFromDOM() {
  var wr = UI.write;
  if (!wr) return;
  var inputs = appEl.querySelectorAll(".write-input");
  for (var i = 0; i < inputs.length; i++) {
    var idx = Number(inputs[i].dataset.idx);
    if (idx >= 0 && idx < wr.answers.length) wr.answers[idx] = inputs[i].value;
  }
}
function writeFilledCount() {
  var wr = UI.write;
  if (!wr) return 0;
  return wr.answers.filter(function (a) { return a.trim(); }).length;
}
function gradeWrite() {
  var wr = UI.write;
  if (!wr || wr.graded) return;
  syncWriteAnswersFromDOM();
  var blanks = wr.items.length - writeFilledCount();
  if (blanks > 0 && !wr.confirmBlank) {
    wr.confirmBlank = true;
    notice("还有 " + blanks + " 个没写，空着的算错。再点一次「交卷」就判分。");
    render();
    return;
  }
  var lessonWords = writeWordsFor(wr.lesson);
  wr.results = wr.items.map(function (w, i) {
    return writeAnswerOk(w, wr.answers[i], wr.dir, lessonWords);
  });
  wr.correct = wr.results.filter(Boolean).length;
  wr.graded = true;
  wr.showKb = false;
  wr.hwMode = false;
  clearHW();
  var pct = Math.round(wr.correct / wr.items.length * 100);
  var st = writeStats(wr.lesson, wr.dir);
  st.done += wr.items.length;
  st.correct += wr.correct;
  st.rounds++;
  st.lastPct = pct;
  if (pct > st.bestPct) st.bestPct = pct;
  persist();
  playFx(pct >= 60);
  render();
  var sc = appEl.querySelector(".scroll");
  if (sc) sc.scrollTop = 0;
}
function writeDirLabel(dir) {
  return dir === "kozh" ? "韩文 → 中文" : "中文 → 韩文";
}
function writeHTML() {
  var wr = UI.write;
  if (!wr) {
    var dir = UI.writeDir === "kozh" ? "kozh" : "zhko";
    var order = UI.writeOrder === "shuffle" ? "shuffle" : "pdf";
    var dirCard = function (d, title, sub) {
      return '<button type="button" class="glass write-dir' + (dir === d ? " on" : "") +
        '" aria-label="默写方向 ' + title + '，' + sub + '" aria-pressed="' + (dir === d) +
        '" data-action="write-dir" data-dir="' + d + '">' +
        '<span class="write-dir-t">' + title + "</span>" +
        '<span class="small muted">' + sub + "</span></button>";
    };
    var cards = LESSONS.map(function (l) {
      var st = (DB.writeStats && DB.writeStats[l.lesson + "-" + dir]) || null;
      var count = writeWordsFor(l.lesson).length;
      return '<button type="button" class="glass dict-lesson" aria-label="开始第' + l.lesson +
        '课默写，' + writeDirLabel(dir) + '，' + esc(l.zhTitle) +
        '" data-action="write-lesson" data-lesson="' + l.lesson + '">' +
        '<span style="display:flex;align-items:baseline;gap:.5rem;flex-wrap:wrap">' +
        '<span style="font-size:1.125rem;font-weight:700">第' + l.lesson + "课</span>" +
        '<span class="muted">' + esc(l.koTitle) + " · " + esc(l.zhTitle) + "</span></span>" +
        '<span class="small muted" style="display:block;margin-top:.375rem;line-height:1.6">' +
        "整课 " + count + " 个词一张默写纸" +
        (st && st.rounds
          ? " · 这个方向默过 " + st.rounds + " 次，上次 " + st.lastPct +
            "%，最好 " + st.bestPct + "%"
          : " · 这个方向还没默过") +
        "</span></button>";
    }).join("");
    return '<p class="small muted" style="margin:.25rem 0 0;line-height:1.7">' +
      "像默写纸一样整课默：只用单词表里的词。先选方向，再点一课开始，写完交卷判分。" +
      "</p>" +
      '<div class="write-dirs" role="group" aria-label="选择默写方向">' +
      dirCard("zhko", "中文 → 韩文", "看中文，默写韩文") +
      dirCard("kozh", "韩文 → 中文", "看韩文，默写中文意思") +
      "</div>" +
      '<div style="display:flex;align-items:center;gap:.5rem;flex-wrap:wrap;margin-top:1rem">' +
      '<span class="small muted" style="font-weight:600">顺序</span>' +
      '<button type="button" class="chip' + (order === "pdf" ? " on" : "") +
      '" aria-label="按单词表顺序默写" aria-pressed="' + (order === "pdf") +
      '" data-action="write-order" data-order="pdf">按单词表顺序</button>' +
      '<button type="button" class="chip' + (order === "shuffle" ? " on" : "") +
      '" aria-label="打乱顺序默写" aria-pressed="' + (order === "shuffle") +
      '" data-action="write-order" data-order="shuffle">打乱顺序</button></div>' +
      cards;
  }
  var total = wr.items.length;
  var pct = wr.graded ? Math.round(wr.correct / total * 100) : 0;
  var wrongCount = wr.graded ? total - wr.correct : 0;
  var rowList = wr.items.map(function (w, i) {
    if (wr.graded && wr.showWrongOnly && wr.results[i]) return "";
    var prompt = wr.dir === "kozh" ? w.ko : w.meaning;
    var answer = wr.dir === "kozh" ? w.meaning : w.ko;
    var promptHTML = wr.dir === "kozh"
      ? '<button type="button" class="write-prompt write-prompt-ko" lang="ko" aria-label="播放 ' +
        esc(w.ko) + ' 发音" data-action="speak" data-text="' + esc(w.ko) + '">' +
        esc(prompt) + "</button>"
      : '<span class="write-prompt">' + esc(prompt) + "</span>";
    var mark = "";
    if (wr.graded) {
      mark = wr.results[i]
        ? '<span class="write-mark ok" aria-label="答对">✓</span>'
        : '<span class="write-mark bad" aria-label="答错">✗</span>';
    }
    var correctHTML = "";
    if (wr.graded && !wr.results[i]) {
      correctHTML = '<span class="write-correct">正确答案：' +
        (wr.dir === "zhko"
          ? '<button type="button" class="write-correct-ko" lang="ko" aria-label="播放 ' +
            esc(w.ko) + ' 发音" data-action="speak" data-text="' + esc(w.ko) + '">' +
            esc(answer) + " " + icon("volume", 14) + "</button>"
          : esc(answer)) +
        (wr.answers[i].trim() ? "" : "（没写）") + "</span>";
    }
    return '<div class="write-row' +
      (wr.graded ? (wr.results[i] ? " is-ok" : " is-bad") : "") +
      (!wr.graded && wr.hwMode && wr.focusIdx === i ? " hw-target" : "") +
      '" data-row-idx="' + i + '">' +
      '<span class="write-idx">' + (i + 1) + "</span>" +
      promptHTML +
      '<span class="write-pos">' + esc(WRITE_POS_SHORT[w.pos] || w.pos) + "</span>" +
      '<span class="write-cell">' +
      '<input class="write-input" name="write-q' + i + '" data-idx="' + i + '" value="' + esc(wr.answers[i]) +
      '" aria-label="第' + (i + 1) + "题，" + esc(prompt) + "，" +
      (wr.dir === "kozh" ? "写中文意思" : "写韩文") + '"' +
      (wr.dir === "zhko" ? ' lang="ko"' : "") +
      ' enterkeyhint="next" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false"' +
      (wr.dir === "zhko" && (wr.showKb || wr.hwMode) && !wr.graded ? ' inputmode="none"' : "") +
      (wr.graded ? " disabled" : "") + " />" +
      mark + correctHTML + "</span></div>";
  });
  var headCols = '<div class="write-head" aria-hidden="true"><span>#</span>' +
    "<span>" + (wr.dir === "kozh" ? "韩文" : "中文") + "</span><span>词性</span>" +
    "<span>" + (wr.dir === "kozh" ? "中文（默写）" : "韩文（默写）") + "</span></div>";
  var html = '<div style="display:flex;align-items:center;gap:.75rem;flex-wrap:wrap;margin-top:.5rem">' +
    '<span class="round-chip">第' + wr.lesson + "课默写 · " + writeDirLabel(wr.dir) + "</span>" +
    '<span class="small muted" style="font-weight:600" id="write-filled">' +
    (wr.graded
      ? "答对 " + wr.correct + " / " + total + "（" + pct + "%）"
      : "已填 " + writeFilledCount() + " / " + total) +
    "</span>" +
    '<button type="button" class="small muted" style="margin-left:auto;text-decoration:underline;text-underline-offset:4px" data-action="write-exit">选其他课</button></div>' +
    '<section class="write-paper" aria-label="第' + wr.lesson + '课单词默写纸">' +
    '<h2 class="write-title">第' + wr.lesson + "课&nbsp;单词默写</h2>" +
    '<p class="write-sub">' + writeDirLabel(wr.dir) +
    (wr.dir === "kozh" ? "（看韩文写意思）" : "（看中文写韩文）") + "</p>" +
    '<div class="write-meta"><span>日期：' + todayStr() + "</span>" +
    "<span>共 " + total + " 个词</span>" +
    "<span>得分：" + (wr.graded ? wr.correct + " / " + total + " · " + pct + "%" : "＿＿＿") +
    "</span></div>" +
    (wr.graded
      ? '<p class="write-score ' + (pct >= 60 ? "ok" : "bad") + '">' +
        (wrongCount === 0
          ? "全对！这一课默得干干净净。"
          : "答对 " + wr.correct + " 个，错 " + wrongCount +
            " 个，错的下面标了正确答案，订正完再默一遍。") + "</p>"
      : "") +
    '<div class="write-grid' + (wr.showWrongOnly ? " one-col" : "") + '">' +
    '<div class="write-col">' + headCols +
    rowList.slice(0, Math.ceil(total / 2)).join("") + "</div>" +
    '<div class="write-col">' +
    headCols.replace('class="write-head"', 'class="write-head write-head-2"') +
    rowList.slice(Math.ceil(total / 2)).join("") + "</div></div></section>";
  /* 底部操作条：交卷/成绩按钮一直够得着，韩语键盘也挂在这里 */
  html += '<div class="write-bar">';
  if (!wr.graded) {
    html += '<div class="write-bar-row">' +
      (wr.dir === "zhko"
        ? '<button type="button" class="pill pill-glass" aria-pressed="' + !!wr.showKb +
          '" data-action="write-kb">' + icon("keyboard", 16) +
          (wr.showKb ? "收起韩语键盘" : "韩语键盘") + "</button>" +
          '<button type="button" class="pill pill-glass" aria-pressed="' + !!wr.hwMode +
          '" data-action="write-hw">' + icon("pen", 16) +
          (wr.hwMode ? "收起手写板" : "手写输入") + "</button>"
        : "") +
      '<button type="button" class="pill pill-accent write-submit" data-action="write-submit">' +
      (wr.confirmBlank ? "空着的算错，交卷判分" : "交卷") + "</button></div>";
    if (wr.dir === "zhko" && wr.hwMode) {
      var hwWord = wr.items[wr.focusIdx];
      html += '<p class="write-hw-label" id="write-hw-label">手写第 ' +
        (wr.focusIdx + 1) + " 题「" + esc(hwWord ? hwWord.meaning : "") +
        "」" + (wr.answers[wr.focusIdx]
          ? "，已写：" + esc(wr.answers[wr.focusIdx]) : "") +
        "（点默写纸上任意一题可换题）</p>" + handwritingHTML();
    } else if (wr.dir === "zhko" && wr.showKb) html += koreanKeyboardHTML();
  } else {
    html += '<div class="write-bar-row">' +
      (wrongCount > 0
        ? '<button type="button" class="pill pill-glass" aria-pressed="' + !!wr.showWrongOnly +
          '" data-action="write-wrong-only">' +
          (wr.showWrongOnly ? "看全部" : "只看错题（" + wrongCount + "）") + "</button>"
        : "") +
      '<button type="button" class="pill pill-accent" data-action="write-again">再默一遍</button>' +
      '<button type="button" class="pill pill-glass" data-action="write-shuffle">打乱重默</button>' +
      '<button type="button" class="pill pill-glass" data-action="write-flip">' +
      (wr.dir === "zhko" ? "换韩文→中文" : "换中文→韩文") + "</button>" +
"</div>";
  }
  html += "</div>";
  return html;
}

/* ---------- 重点句型 ---------- */
function grammarCardsHTML(lesson) {
  var list = GRAMMAR[lesson] || [];
  return list.map(function (g) {
    return '<section class="grammar-card"><p class="grammar-formula">' + esc(g[0]) + "</p>" +
      '<p class="grammar-zh">' + esc(g[1]) + "</p>" +
      '<div class="grammar-ex">' + g[2].map(function (ex) {
        return '<div class="grammar-ex-row">' +
          '<button type="button" class="grammar-ex-ko" aria-label="朗读例句 ' + esc(ex[0]) +
          '" data-action="speak" data-text="' + esc(ex[0]) + '">' +
          '<span class="dashed">' + esc(ex[0]) + "</span>" +
          '<span class="grammar-ex-zh">' + esc(ex[1]) + "</span></button>" +
          '<button type="button" class="grammar-speak" aria-label="播放例句 ' + esc(ex[0]) +
          '" data-action="speak" data-text="' + esc(ex[0]) + '">' + icon("volume", 16) + "</button></div>";
      }).join("") + "</div></section>";
  }).join("");
}
function grammarSectionHTML(lesson) {
  var list = GRAMMAR[lesson] || [];
  if (!list.length) return "";
  return '<section style="margin-top:1.5rem"><h2 class="set-h">重点句型 · ' + list.length + " 条</h2>" +
    '<p class="small muted" style="margin:.375rem 0 0">点例句就能听发音。</p>' +
    grammarCardsHTML(lesson) + "</section>";
}
function grammarHTML() {
  var lesson = UI.grammarLesson || 1;
  var info = LESSONS.filter(function (l) { return l.lesson === lesson; })[0];
  return '<p class="small muted" style="margin-top:.75rem;line-height:1.6">《' + BOOK_NAME +
    '》第1–8课语法区：每一课的语法点一一写明，公式、中文说明和例句都在下面，点例句听发音。第9–16课先学生词，句型之后再补。</p>' +
    '<div class="grammar-lesson-chips" role="group" aria-label="选择课次">' +
    LESSONS.filter(function (l) { return (GRAMMAR[l.lesson] || []).length; }).map(function (l) {
      return '<button type="button" class="chip' + (l.lesson === lesson ? " on" : "") +
        '" aria-label="看第' + l.lesson + "课重点句型 " + esc(l.zhTitle) + '" aria-pressed="' +
        (l.lesson === lesson) + '" data-action="grammar-lesson" data-lesson="' + l.lesson +
        '">第' + l.lesson + "课</button>";
    }).join("") + "</div>" +
    '<h2 style="margin:1.25rem 0 0;font-size:1.25rem;font-weight:600">第' + lesson + "课 " +
    esc(info.zhTitle) + "</h2>" +
    '<p class="small muted" style="margin:.125rem 0 0">' + esc(info.koTitle) + " · 重点句型 " +
    (GRAMMAR[lesson] || []).length + " 条</p>" +
    grammarCardsHTML(lesson);
}

function bookResultsHTML() {
  var query = UI.search.trim();
  if (query) {
    var results = WORDS.filter(function (w) { return w.q.indexOf(query) >= 0; }).slice(0, 60);
    return '<div style="margin-top:1rem"><p class="small muted" style="margin:0">找到 ' + results.length + " 个词</p>" +
      wordRowsHTML(results) + "</div>";
  }
  if (UI.bookLesson === null) {
    return '<p class="small muted" style="margin-top:1.25rem;line-height:1.6">《' + BOOK_NAME +
      "》全 16 课生词，共 " + WORDS.length + " 个，第1–8课另有重点句型（点开任意一课，句型在生词前面）。</p>" +
      '<p class="small glass" style="margin-top:1rem;border-radius:1rem;padding:.75rem 1rem">首页左侧日常学习可设正常顺序或打乱顺序，右侧可直接选一课学习；在这里点开任意一课，也可以只学或只复习这一课。</p>' +
      '<div style="margin-top:.5rem">' + LESSONS.map(function (l) {
        var words = lessonWordsOf(l.lesson);
        var learned = words.filter(function (w) { var p = prog(w.id); return p && p.nextReview; }).length;
        return '<button type="button" class="lesson-row" data-action="book-lesson" data-lesson="' + l.lesson + '">' +
          '<span><span style="font-weight:500">第' + l.lesson + '课</span>' +
          '<span class="small muted" style="margin-left:.5rem">' + esc(l.koTitle) + " " + esc(l.zhTitle) + "</span></span>" +
          '<span class="small muted" style="flex-shrink:0;text-align:right">' + learned + "/" + words.length +
          ((GRAMMAR[l.lesson] || []).length ? '<span style="display:block;margin-top:2px">重点句型 ' + GRAMMAR[l.lesson].length + " 条</span>" : "") + "</span></button>";
      }).join("") + "</div>";
  }
  var lesson = UI.bookLesson;
  var info = LESSONS.filter(function (l) { return l.lesson === lesson; })[0];
  var lessonWords = lessonWordsOf(lesson);
  var unlearned = lessonWords.filter(function (w) { var p = prog(w.id); return !(p && p.nextReview); }).length;
  var learned2 = lessonWords.length - unlearned;
  var today = todayStr();
  var due = lessonWords.filter(function (w) { var p = prog(w.id); return p && p.nextReview && p.nextReview <= today; }).length;
  return '<button type="button" data-action="book-lesson" data-lesson="" class="small muted" style="margin-top:1rem;display:flex;align-items:center;gap:4px">' +
    icon("chevL", 18) + "全部课次</button>" +
    '<h2 style="margin:.5rem 0 0;font-size:1.25rem;font-weight:600">第' + lesson + "课 " + esc(info.zhTitle) + "</h2>" +
    '<p class="small muted" style="margin:.125rem 0 0">' + esc(info.koTitle) + " · " + lessonWords.length + " 个生词</p>" +
    '<div style="margin-top:1rem;display:flex;flex-wrap:wrap;gap:.625rem">' +
    '<button type="button" class="pill pill-accent" aria-label="学这一课，未学 ' + unlearned + ' 个" data-action="learn-lesson" data-lesson="' + lesson +
    '">学这一课<span class="small" style="opacity:.85">' + (unlearned > 0 ? "未学 " + unlearned : "已学完") + "</span></button>" +
    '<button type="button" class="pill pill-glass" aria-label="复习这一课，已学 ' + learned2 + " 个，到期 " + due +
    ' 个" data-action="review-lesson" data-lesson="' + lesson + '">复习这一课<span class="small muted">' +
    (learned2 > 0 ? "已学 " + learned2 + (due > 0 ? " · 到期 " + due : "") : "还没学") + "</span></button></div>" +
    grammarSectionHTML(lesson) +
    '<h2 class="set-h" style="margin-top:1.75rem">本课生词 · ' + lessonWords.length + " 个</h2>" +
    wordRowsHTML(lessonWords);
}
function bookHTML() {
  return '<div class="search-box">' + icon("search", 18) +
    '<input id="book-search" aria-label="搜索单词" placeholder="搜索韩语或中文释义" value="' + esc(UI.search) + '" autocomplete="off" /></div>' +
    '<div id="book-results">' + bookResultsHTML() + "</div>";
}
function favoritesHTML() {
  var words = WORDS.filter(function (w) { return isFavorite(w.id); });
  var phrases = phraseFavList();
  var phraseSection = '<section style="margin-top:2rem"><h2 class="set-h">收藏的词组 · ' + phrases.length + " 条</h2>" +
    (phrases.length
      ? '<div style="margin-top:.25rem">' + phrases.map(function (p) {
          return '<div class="fav-phrase-row">' +
            '<span style="min-width:0;flex:1">' +
            '<button type="button" class="dashed" aria-label="朗读词组 ' + esc(p.ko) + '" data-action="speak" data-text="' +
            esc(p.ko) + '" style="text-align:left;font-size:1.0625rem;font-weight:500">' + esc(p.ko) + "</button>" +
            '<span class="small muted" style="margin-left:.625rem">' + esc(p.zh) + "</span>" +
            '<span class="small muted" style="display:block;margin-top:.25rem">来自 ' +
            '<button type="button" aria-label="查看单词 ' + esc(p.word.ko) + ' 详情" data-action="open-word" data-id="' +
            esc(p.word.id) + '" style="text-decoration:underline;text-underline-offset:3px">' + esc(p.word.ko) +
            "</button> " + esc(p.word.meaning) + "</span></span>" +
            phraseStarBtn(p.word, p.idx, p.ko) + "</div>";
        }).join("") + "</div>"
      : '<p class="small muted" style="margin:.75rem 0 0;line-height:1.6">还没有收藏的词组。在单词详情的「词组搭配」旁点星标，就能把词组收进来，点词组本身可听发音。</p>') +
    "</section>";
  return '<p class="small muted" style="margin-top:.75rem">共 ' + words.length + " 个生词。学习时点星标（C）即可收藏。</p>" +
    (words.length > 0
      ? '<button type="button" class="pill pill-glass" style="margin-top:1rem" data-action="review-favorites">复习生词本</button>'
      : "") +
    wordRowsHTML(words) + phraseSection;
}
function wpCardHTML(w, curId) {
  var sel = w.id === curId;
  var img = w.src
    ? '<img src="' + esc(w.thumb || w.src) + '" alt="" loading="lazy" decoding="async" fetchpriority="low" />'
    : '<div style="width:100%;height:100%;background:' + esc(w.solid || w.gradient) + '"></div>';
  return '<button type="button" class="wp-card' + (w.solid ? " solid" : "") + (sel ? " sel" : "") +
    '" aria-label="背景 ' + esc(w.name) + (sel ? "（使用中）" : "") + '" aria-pressed="' + sel +
    '" data-action="pick-wallpaper" data-id="' + w.id + '">' +
    img + '<span class="wp-name">' + esc(w.name) + "</span>" +
    (sel ? '<span class="wp-using">' + icon("check", 13) + "使用中</span>" : "") + "</button>";
}
function wallpaperHTML() {
  var cur = wallpaper();
  var custom = customWallpaperObj();
  var preview = cur.src
    ? '<img src="' + esc(cur.src) + '" alt="" decoding="async" />'
    : '<div style="width:100%;height:100%;background:' + esc(cur.solid || cur.gradient) + '"></div>';
  var uploading = UI.wallpaperUploading;
  /* 上传卡片是 label 直连文件框：手指点下去就由系统唤起相册，
     不经 JS 程序化 click，手机 WebView / 内嵌浏览器里最不容易被拦。 */
  var uploadBtn = function (wide) {
    return '<label class="wp-card wp-upload' + (wide ? " wide" : "") +
      '" for="wallpaper-file" role="button" tabindex="0" aria-label="' +
      (custom ? "换一张自己的图片作背景" : "上传自己的图片作背景") + '"' +
      (uploading ? ' aria-disabled="true"' : "") + ">" +
      icon("upload", 28) +
      "<span>" + (uploading ? "处理中…" : custom ? "换一张" : "上传图片") + "</span>" +
      '<span class="sub">从相册或文件里选一张，保存在这台设备上</span></label>';
  };
  var mySection = '<section class="wp-section"><h2 class="set-h">我的背景</h2>' +
    '<p class="small muted" style="margin:.375rem 0 0;line-height:1.6">用自己的照片或截图当背景，刷新、重开都还在；不想要了可以删掉，换回内置背景。图片偏暗时，文字会自动换成浅色。</p>' +
    (custom
      ? '<div class="wp-grid"><div class="wp-custom-wrap">' + wpCardHTML(custom, cur.id) +
        '<div class="wp-del-row">' +
        (UI.confirmDeleteWallpaper
          ? '<button type="button" class="wp-del confirm" aria-label="确定删除我的背景图" data-action="delete-wallpaper">' +
            icon("trash", 14) + "确定删除？</button>" +
            '<button type="button" class="wp-del" aria-label="取消删除" data-action="delete-wallpaper-cancel">取消</button>'
          : '<button type="button" class="wp-del" aria-label="删除我的背景图" data-action="delete-wallpaper">' +
            icon("trash", 14) + "删除</button>") +
        "</div></div>" + uploadBtn(false) + "</div>"
      : uploadBtn(true)) +
    "</section>";
  var solids = WALLPAPERS.filter(function (w) { return w.solid; });
  var pics = WALLPAPERS.filter(function (w) { return !w.solid; });
  return '<div class="wp-current' + (cur.solid ? " solid" : "") + '">' + preview +
    '<span class="wp-label">当前背景 · ' + esc(cur.name) + "</span></div>" +
    '<p class="small muted" style="margin-top:1rem;line-height:1.6">点一张就换上，刷新或重开都会记住。纯色会铺满首页和学习页，文字深浅自动配好，不用管系统深色模式。</p>' +
    mySection +
    '<section class="wp-section"><h2 class="set-h">纯色背景</h2>' +
    '<div class="wp-grid">' + solids.map(function (w) { return wpCardHTML(w, cur.id); }).join("") + "</div></section>" +
    '<section class="wp-section"><h2 class="set-h">图片背景</h2>' +
    '<div class="wp-grid">' + pics.map(function (w) { return wpCardHTML(w, cur.id); }).join("") + "</div></section>" +
    '<input type="file" id="wallpaper-file" class="wp-file-input" accept="image/*" aria-label="选择背景图片" />';
}
function toggleRow(label, desc, key) {
  var v = settings()[key];
  return '<div class="toggle-row"><div><p style="margin:0;font-weight:500">' + label + '</p>' +
    '<p class="small muted" style="margin:.125rem 0 0">' + desc + "</p></div>" +
    '<button type="button" role="switch" aria-checked="' + v + '" aria-label="' + label +
    '" class="switch' + (v ? " on" : "") + '" data-action="toggle-setting" data-key="' + key + '"><i></i></button></div>';
}
function bgmSettingsHTML() {
  var s = settings();
  var curId = bgmCurrentId();
  var cur = bgmTrackInfo(curId);
  var playing = bgmIsPlaying();
  var loading = !!BGM.loading;
  var pct = Math.round(s.bgmVolume * 100);
  var rows = bgmPlaylist().map(function (id) {
    var info = bgmTrackInfo(id);
    if (!info) return "";
    var on = id === curId;
    return '<div class="bgm-track' + (on ? " on" : "") + '">' +
      '<button type="button" class="grow" style="text-align:left;min-width:0" aria-label="播放《' +
      esc(info.title) + '》" aria-pressed="' + on + '" data-action="bgm-track" data-id="' + esc(id) + '">' +
      '<span style="display:flex;align-items:center;gap:.5rem;font-weight:600">' +
      (on && playing ? icon("music", 16) : icon("play", 14)) +
      '<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(info.title) + "</span>" +
      (on ? '<span class="uid-badge">' + (playing ? "播放中" : loading ? "加载中" : "当前") + "</span>" : "") + "</span>" +
      '<span class="sub">' + esc(info.sub) + "</span></button>" +
      (info.imported
        ? '<button type="button" class="bgm-del" aria-label="删除导入的音乐《' + esc(info.title) +
          '》" data-action="bgm-delete" data-id="' + esc(id.slice(9)) + '">' + icon("trash", 18) + "</button>"
        : "") +
      "</div>";
  }).join("");
  return '<section style="margin-top:2rem"><h2 class="set-h">背景音乐</h2>' +
    '<div class="toggle-row"><div><p style="margin:0;font-weight:500">舒缓纯音乐与环境音</p>' +
    '<p class="small muted" style="margin:.125rem 0 0;line-height:1.6">' +
    "学习时轻轻放着，读单词发音时会自动压到很轻。除了纯音乐，还有雨声、海浪、溪流等白噪音环境音，选一个最静心的。下面的响度只调背景音乐，不影响韩语发音。第一次点按页面后开始播放。</p></div>" +
    '<button type="button" role="switch" aria-checked="' + s.bgmOn + '" aria-label="背景音乐开关" ' +
    'class="switch' + (s.bgmOn ? " on" : "") + '" data-action="bgm-toggle"><i></i></button></div>' +
    '<div class="bgm-now"><span class="bgm-ico">' + icon("music", 22) + "</span>" +
    '<span style="flex:1;min-width:0"><span style="display:block;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' +
    esc(cur ? cur.title : "") + "</span>" +
    '<span class="small muted" style="display:block;margin-top:.125rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' +
    esc(cur ? cur.sub : "") + "</span></span>" +
    '<button type="button" class="bgm-ctrl" aria-label="上一首" data-action="bgm-prev">' + icon("prev", 20) + "</button>" +
    '<button type="button" class="bgm-ctrl" aria-label="' + (playing || loading ? "暂停背景音乐" : "播放背景音乐") +
    '" data-action="bgm-playpause">' + icon(playing || loading ? "pause" : "play", 20) + "</button>" +
    '<button type="button" class="bgm-ctrl" aria-label="下一首" data-action="bgm-next">' + icon("next", 20) + "</button></div>" +
    '<div class="bgm-vol"><span class="small muted" style="flex-shrink:0">音乐响度</span>' +
    '<input type="range" id="bgm-volume" min="0" max="100" step="1" value="' + pct +
    '" aria-label="背景音乐响度（只调音乐，不影响韩语发音）" />' +
    '<span class="small muted" id="bgm-vol-label" style="flex-shrink:0;min-width:3em;text-align:right">' + pct + "%</span></div>" +
    '<div class="chip-row" role="group" aria-label="背景音乐播放模式">' +
    [["loop", "单曲循环"], ["natural", "自然切换"]].map(function (o) {
      return '<button type="button" class="chip' + (s.bgmMode === o[0] ? " on" : "") +
        '" aria-label="播放模式' + o[1] + '" aria-pressed="' + (s.bgmMode === o[0]) +
        '" data-action="bgm-mode" data-mode="' + o[0] + '">' + o[1] + "</button>";
    }).join("") +
    '<span class="small muted" style="align-self:center">' +
    (s.bgmMode === "loop" ? "同一首反复播" : "播完自动切下一首") + "</span></div>" +
    rows +
    '<button type="button" class="glass" aria-label="导入本地音乐" data-action="bgm-import" ' +
    'style="margin-top:.75rem;display:flex;width:100%;align-items:center;gap:.875rem;border-radius:1rem;padding:.875rem 1rem;text-align:left">' +
    '<span style="display:flex;align-items:center;gap:.625rem;font-weight:600;flex:1">' + icon("upload", 19) +
    (BGM.importing ? "导入中…" : "导入本地音乐") + "</span>" +
    '<span class="small muted">mp3 / m4a / flac / wav 等，也可把歌拖进来</span></button>' +
    /* accept 只写干净的 audio/*（不混 .mp3 等扩展名）：浏览器/iOS 据此只开音频
       选择、不开相册；安卓 APK 原生 onShowFileChooser 也靠读这个 accept 分流，
       见 bgm-import 处理处注释。扩展名校验在 bgmImportFiles 里照常做。 */
    '<input type="file" id="bgm-file" accept="audio/*" multiple ' +
    'style="position:absolute;width:1px;height:1px;opacity:0;overflow:hidden" aria-label="选择要导入的音乐文件" />' +
    '<p class="small muted" style="margin:.5rem 0 0;line-height:1.6">' +
    "导入的歌存在这台设备里（不上传），加入上面的播放列表，和内置曲目一起切歌、循环、调响度；不想要了点垃圾桶删除。</p>" +
    /* 导入自检：真走一遍导入流程再自动删掉，发版前/手机上都能验 */
    '<button type="button" class="glass" aria-label="导入自检，试导入一首歌验证导入是否正常" data-action="bgm-selftest" ' +
    'style="margin-top:.625rem;display:flex;width:100%;align-items:center;gap:.875rem;border-radius:1rem;padding:.75rem 1rem;text-align:left">' +
    '<span style="display:flex;align-items:center;gap:.625rem;font-weight:600;flex:1">' + icon("check", 18) +
    (BGM.selfTesting ? "自检中…" : "导入自检") + "</span>" +
    '<span class="small muted">试导入一首歌，验完自动删掉</span></button>' +
    (BGM.selfTest
      ? '<p class="small" role="status" style="margin:.5rem 0 0;line-height:1.6">' + esc(BGM.selfTest) + "</p>"
      : "") +
    /* 授权长文默认折叠隐藏（2026-12-16 用户定：没必要公示的信息
       不露在设置页）；CC BY 4.0 需署名，完整出处留在这里点开看。 */
    '<details class="bgm-credit"><summary>音乐授权</summary><p>' +
    "内置纯音乐为真人演奏的免费授权曲目：" +
    BGM_TRACKS.filter(function (t) { return t.kind !== "ambient"; }).map(function (t) {
      return "《" + esc(t.title) + "》" + esc(t.credit);
    }).join("；") +
    '。出处 <a href="https://incompetech.com/music/royalty-free/" target="_blank" rel="noopener">incompetech.com</a>，' +
    '授权 <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>' +
    "（可免费使用，需署名；内嵌时仅降低码率）。雨声、海浪等 10 个白噪音环境音为系统合成，平缓和谐、循环播放不突兀。</p></details></section>";
}
function settingsHTML() {
  var s = settings();
  var myAvatar = equippedAvatar();
  var ownedCount = ensureAvatars().owned.length;
  var myId = accountDisplayId();
  var myName = accountDisplayName();
  var myUid = accountDisplayUid();
  var html = adminEntryHTML() +
    '<section style="margin-top:1rem"><h2 class="set-h">个人主页</h2>' +
    '<button type="button" class="glass" aria-label="' +
    (myId ? esc(myName) + (myUid ? "，UID " + esc(myUid) : "") + "，查看个人主页" : "未登录，登录或注册账号") +
    '" data-action="nav" data-view="account" style="margin-top:.75rem;display:flex;width:100%;align-items:center;gap:.875rem;border-radius:1rem;padding:.875rem 1rem;text-align:left">' +
    (myId ? profileAvatarHTML(myId, AUTH.avatar, true)
          : '<span class="cmt-ava">' + icon("user", 20) + "</span>") +
    '<span style="min-width:0;flex:1"><span style="display:block;font-weight:600">' +
    (myId ? esc(myName) + (myUid ? ' <span class="uid-badge">UID ' + esc(myUid) + "</span>" : "") : "未登录") + "</span>" +
    '<span class="small muted" style="display:block;margin-top:.125rem;line-height:1.55">' +
    (myId ? "点头像或点这里进个人主页：换头像、改昵称、看每天学习时长和连续坚持天数。"
          : "注册一个 ID（只用来登录）就能起昵称、换头像、在评论区发言。学习不用登录。") +
    "</span></span>" +
    '<span class="small muted" style="display:flex;align-items:center;gap:4px;flex-shrink:0">' +
    (myId ? "个人主页" : "登录 / 注册") + icon("chevR", 16) + "</span></button>" +
    '<button type="button" class="glass" aria-label="去评论区看大家的评价" data-action="nav" data-view="comments" ' +
    'style="margin-top:.75rem;display:flex;width:100%;align-items:center;gap:.875rem;border-radius:1rem;padding:.875rem 1rem;text-align:left">' +
    '<span style="display:flex;align-items:center;gap:.625rem;font-weight:600;flex:1">' + icon("message", 19) + "评论区</span>" +
    '<span class="small muted" style="display:flex;align-items:center;gap:4px">大家的评价' + icon("chevR", 16) + "</span></button>" +
    "</section>";
  html += '<section style="margin-top:2rem"><h2 class="set-h">我的形象</h2>' +
    '<button type="button" class="glass" aria-label="虚拟形象商店，' +
    (myAvatar ? "当前形象 " + esc(myAvatar.name) + "，已拥有 " + ownedCount + " 个" : "还没选形象，前 4 个基础形象首次免费任选一个") +
    '" data-action="open-avatar-shop" style="margin-top:.75rem;display:flex;width:100%;align-items:center;gap:.875rem;border-radius:1rem;padding:.875rem 1rem;text-align:left">' +
    (myAvatar
      ? '<img src="' + esc(myAvatar.src) + '" alt="" decoding="async" style="width:52px;height:52px;border-radius:999px;object-fit:cover;flex-shrink:0" />'
      : '<span style="display:flex;align-items:center;justify-content:center;width:52px;height:52px;border-radius:999px;background:rgba(255,255,255,.85);font-size:1.125rem;font-weight:700;color:#22302a;flex-shrink:0">한</span>') +
    '<span style="min-width:0;flex:1"><span style="display:block;font-weight:600">' +
    (myAvatar ? esc(myAvatar.name) : "还没选形象") + "</span>" +
    '<span class="small muted" style="display:block;margin-top:.125rem">' +
    (avatarFreeAvailable()
      ? "前 4 个基础形象首次免费任选一个，其余基础 " + AVATAR_PRICE + "、新形象 " + AVATAR_PRICE_NEW + " 洛币"
      : "已拥有 " + ownedCount + "/" + AVATARS.length + " 个 · 洛币余额 " + coinBalance()) +
    "</span></span>" +
    '<span class="small muted" style="display:flex;align-items:center;gap:4px;flex-shrink:0">' +
    (avatarFreeAvailable() ? "免费选" : "换形象") + icon("chevR", 16) + "</span></button>" +
    '<div class="toggle-row"><div><p style="margin:0;font-weight:500">小宠物</p>' +
    '<p class="small muted" style="margin:.125rem 0 0">' +
    (myAvatar
      ? "装备的形象会变成桌面小宠物在底部巡逻，每个都有自己的小动作：点它摸摸头、双击转圈、长按喂饼干，拎起来松手会掉下来弹跳，拖到边缘缩进去，久不理它会打瞌睡"
      : "选好形象后，它会变成桌面小宠物在底部巡逻陪你学：能摸头、喂饼干、拎起来玩，答对庆祝、答错摇头") +
    '</p></div><button type="button" role="switch" aria-checked="' + !ensurePet().hidden +
    '" aria-label="小宠物开关" class="switch' + (ensurePet().hidden ? "" : " on") +
    '" data-action="pet-toggle"><i></i></button></div></section>';
  html += '<section style="margin-top:2rem"><h2 class="set-h">每日学习目标</h2>' +
    '<p class="small muted" style="margin:.25rem 0 0">只是参考，不设上限：学完目标可以继续学下一组，直到词库学完。</p>' +
    '<div class="chip-row">' + [5, 10, 15, 20, 30, 50].map(function (n) {
      return '<button type="button" class="chip' + (s.dailyNew === n ? " on" : "") + '" aria-label="每日学习目标 ' + n +
        ' 个" data-action="set-daily" data-n="' + n + '">' + n + "</button>";
    }).join("") + "</div></section>";
  html += '<section style="margin-top:2rem"><h2 class="set-h">日常学习顺序</h2>' +
    '<p class="small muted" style="margin:.25rem 0 0;line-height:1.6">只影响首页左侧日常学习：正常顺序按第1–16课词表从前往后学，打乱顺序从全部未学词里随机抽。右侧选课学习不受影响。</p>' +
    '<div class="chip-row">' +
    [["normal", "正常顺序"], ["shuffle", "打乱顺序"]].map(function (o) {
      return '<button type="button" class="chip' + (dailyOrder() === o[0] ? " on" : "") +
        '" aria-label="日常学习' + o[1] + '" aria-pressed="' + (dailyOrder() === o[0]) +
        '" data-action="set-daily-order" data-order="' + o[0] + '">' + o[1] + "</button>";
    }).join("") + "</div></section>";
  html += '<section style="margin-top:2rem">' +
    toggleRow("自动发音", "每个词出现时自动播放韩语发音", "autoPlay") +
    toggleRow("答题音效", "答对风铃声、答错低音提示", "soundFx") +
    toggleRow("答错震动", "答错、拼错、听写错时手机震一下提醒（安卓可用，iPhone 网页版不支持震动）", "vibrateOnWrong") +
    toggleRow("拼写练习", "每学满十个新词弹出「恭喜您学习了十个单词，是否默写这十个单词」；复习第三关默写（十个一组，全对奖励30洛币）", "spellingEnabled") +
    "</section>";
  html += bgmSettingsHTML();
  html += '<section style="margin-top:2rem"><h2 class="set-h">复习节奏（遗忘曲线）</h2><div style="margin-top:.5rem">' +
    [["答错", "当场加入复习库，今天就能复习"], ["新词答对", "明天出现在复习库"],
     ["复习答对", "3天后 → 7天后 → 一个月后"], ["复习答错", "回到今天，重新开始这条曲线"]]
    .map(function (r) {
      return '<div class="kv-row"><span style="flex-shrink:0;font-weight:500">' + r[0] +
        '</span><span class="small muted" style="text-align:right">' + r[1] + "</span></div>";
    }).join("") + "</div></section>";
  html += '<section style="margin-top:2rem"><h2 class="set-h">背景</h2>' +
    '<button type="button" class="glass" aria-label="更换背景，当前 ' + esc(wallpaper().name) +
    '" data-action="nav" data-view="wallpaper" style="margin-top:.75rem;display:flex;width:100%;align-items:center;justify-content:space-between;border-radius:1rem;padding:1rem 1.25rem;text-align:left">' +
    '<span style="display:flex;align-items:center;gap:.625rem;font-weight:500">' + icon("image", 19) + "首页背景</span>" +
    '<span class="small muted" style="display:flex;align-items:center;gap:4px">' + esc(wallpaper().name) + icon("chevR", 16) + "</span></button>" +
    '<p class="small muted" style="margin:.5rem 0 0;line-height:1.6">可以上传自己的图片，也能选纯黑、纯白、护眼绿、米黄、深灰、雾蓝纯色，文字深浅会自动配好。</p></section>';
  html += '<section style="margin-top:2rem"><h2 class="set-h">发音速度</h2><div class="chip-row">' +
    [["慢速", 0.7], ["正常", 1], ["快速", 1.15]].map(function (o) {
      return '<button type="button" class="chip' + (Math.abs(s.rate - o[1]) < 0.01 ? " on" : "") +
        '" aria-label="发音速度' + o[0] + '" data-action="set-rate" data-rate="' + o[1] + '">' + o[0] + "</button>";
    }).join("") + "</div>" +
    '<button type="button" class="pill pill-accent" data-action="test-speak" aria-label="测试发音，播放 안녕하세요" style="margin-top:1rem">' +
    icon("volume", 16) + "测试发音</button>" +
    '<p class="small muted" style="margin:.75rem 0 0;line-height:1.6">点「测试发音」应能听到 안녕하세요（你好）。单词、例句和搭配的发音都是我们自己生成的内置音频，不依赖系统语音包，离线和夸克里都能播。若测试也没声音，先确认手机媒体音量已打开、没连着静音的耳机，再点一次。</p></section>';
  html += (isNativeApp() ? "" : '<section style="margin-top:2rem"><h2 class="set-h">iPhone / 主屏幕</h2>' +
    '<button type="button" class="glass" data-action="ios-install-open" aria-label="' +
    (isStandaloneApp() ? "已从主屏幕全屏打开" : "查看添加到 iPhone 主屏幕的方法") +
    '" style="margin-top:.75rem;display:flex;width:100%;align-items:center;gap:.875rem;border-radius:1rem;padding:.875rem 1rem;text-align:left">' +
    '<img src="assets/apple-touch-icon.png" alt="" decoding="async" style="width:44px;height:44px;border-radius:11px;flex-shrink:0" />' +
    '<span style="min-width:0;flex:1"><span style="display:block;font-weight:600">' +
    (isStandaloneApp() ? "已在主屏幕全屏打开" : "添加到 iPhone 主屏幕") + "</span>" +
    '<span class="small muted" style="display:block;margin-top:.125rem;line-height:1.55">' +
    (isStandaloneApp()
      ? "现在就是全屏 App 模式，没有浏览器地址栏，刘海和底部横条都已避开。"
      : "桌面上会有新版「洛水韩语」图标，点开全屏学、没有地址栏。先联网打开一次，词库、背景和发音会缓存到手机里。") +
    "</span></span>" +
    (isStandaloneApp() ? "" :
      '<span class="small muted" style="display:flex;align-items:center;gap:4px;flex-shrink:0">怎么加' +
      icon("chevR", 16) + "</span>") +
    "</button>" +
    '<p class="small muted" style="margin:.5rem 0 0;line-height:1.6">' +
    "已经添加到主屏幕的旧图标不会自动变：长按删掉旧图标，再重新「添加到主屏幕」，桌面上就是新图标了。重新添加前，建议先在下面「下载与数据」导出一份进度备份。" +
    "</p></section>");
  html += '<section style="margin-top:2rem"><h2 class="set-h">下载与数据</h2>' +
    '<p class="small muted" style="margin:.25rem 0 0;line-height:1.6">' +
    (isNativeApp()
      ? "进度、签到、洛币和设置都存在这台手机里；换设备时可用下面的备份把进度带过去。"
      : STANDALONE
        ? "这是离线版文件，不用联网就能学。进度、签到、洛币和设置都存在这台设备的浏览器里；换设备时可用下面的备份把进度带过去。"
        : "把整个软件打包成一个文件，下载到电脑或手机后用浏览器打开就能学，不用联网。打包时会把当前进度一并带进去；之后两边的进度各记各的，换设备可用下面的备份同步。") +
    "</p>" +
    '<div style="margin-top:.75rem;display:flex;flex-wrap:wrap;gap:.625rem">' +
    (STANDALONE || isNativeApp() ? "" :
      '<button type="button" class="pill pill-accent" data-action="export">' + icon("download", 16) +
      (UI.exporting ? "打包中…" : "下载离线版文件") + "</button>") +
    '<button type="button" class="pill pill-glass" data-action="export-backup">导出进度备份</button>' +
    '<button type="button" class="pill pill-glass" data-action="import-backup">导入进度备份</button>' +
    '<input type="file" id="backup-file" accept="application/json,.json" style="display:none" aria-label="选择进度备份文件" />' +
    "</div>" +
    (storeOK ? "" : '<p class="small" style="margin-top:.5rem;color:var(--danger)">这个浏览器不让保存本地数据，关掉页面后进度会丢，建议换浏览器打开。</p>') +
    "</section>";
  html += '<section style="margin-top:2rem"><h2 class="set-h">软件版本</h2>' +
    '<div class="glass" style="margin-top:.75rem;display:flex;align-items:center;gap:.875rem;border-radius:1rem;padding:.875rem 1rem">' +
    '<img src="assets/apple-touch-icon.png" alt="" decoding="async" style="width:52px;height:52px;border-radius:13px;flex-shrink:0" />' +
    '<span style="min-width:0;flex:1"><span class="small muted" style="display:block">当前版本</span>' +
    '<span style="display:block;font-size:1.375rem;font-weight:800;line-height:1.3;color:#e86a17">' +
    esc(currentVersionBig()) + "</span>" +
    '<span class="small muted" style="display:block;line-height:1.55">' +
    (nativeUpdate()
      ? "看这里就能确认是不是新版；有新版时可选在 App 里下载安装，或去浏览器下载页。"
      : "看这里就能确认是不是新版；点下面「检查更新」可查线上最新版。") +
    "</span></span></div>" +
    '<button type="button" data-action="check-update"' +
    (UI.updateChecking ? " disabled" : "") +
    ' aria-label="检查更新，' + esc(currentVersionLabel()) +
    '" style="margin-top:.75rem;display:flex;width:100%;min-height:56px;align-items:center;justify-content:center;gap:.5rem;' +
    'border-radius:999px;background:#e86a17;color:#fff;font-size:1.125rem;font-weight:800;' +
    'box-shadow:0 5px 14px rgba(232,106,23,.28)' + (UI.updateChecking ? ";opacity:.65" : "") + '">' +
    icon("refresh", 21) + (UI.updateChecking ? "正在检查更新…" : "检查更新") + "</button>" +
    '<p role="status" aria-live="polite" style="margin:.625rem 0 0;border-radius:1rem;background:var(--accent-soft);' +
    'padding:.75rem 1rem;font-size:.9375rem;font-weight:600;line-height:1.6">' +
    esc(UI.updateStatus || "点上面的「检查更新」，马上查有没有新版本。") + "</p>" +
    (!nativeUpdate() && UI.webUpdateVersion && compareVersion(UI.webUpdateVersion, WEB_VERSION) > 0
      ? '<button type="button" data-action="web-update-refresh" aria-label="点此更新到 v' +
        esc(UI.webUpdateVersion) + '" style="margin-top:.625rem;display:flex;width:100%;min-height:52px;' +
        'align-items:center;justify-content:center;gap:.5rem;border-radius:999px;background:var(--accent);' +
        'color:var(--on-accent);font-size:1rem;font-weight:800">' +
        icon("download", 19) + "点此更新到 v" + esc(UI.webUpdateVersion) + "</button>"
      : "") +
    (nativeUpdate() ? "" :
      '<a href="' + UPDATE_PAGE_URL + '" target="_blank" rel="noopener" ' +
      'aria-label="去更新页下载最新版安卓 App" ' +
      'style="margin-top:.75rem;display:inline-flex;align-items:center;gap:.375rem;min-height:44px;' +
      'border-radius:999px;background:var(--accent-soft);color:var(--accent);padding:.55rem 1.1rem;' +
      'font-size:.875rem;font-weight:600;text-decoration:none">' +
      icon("download", 16) + "去更新页下载最新版 App</a>") +
    "</section>";
  /* 更新公告单独一栏：点开是历代更新列表（新到旧），不和软件版本混在一起 */
  html += '<section style="margin-top:2rem"><h2 class="set-h">新发音试听</h2>' +
    '<button type="button" class="glass" data-action="nav" data-view="audioreview" ' +
    'aria-label="新发音试听：第1到16课全部775个词，逐个试听并可下载语音包" ' +
    'style="margin-top:.75rem;display:flex;width:100%;align-items:center;gap:.875rem;border-radius:1rem;padding:.875rem 1rem;text-align:left">' +
    '<span style="min-width:0;flex:1">' +
    '<span style="display:flex;align-items:center;gap:.625rem;font-weight:600">' + icon("volume", 19) + "第1–16课新发音 · 逐个试听</span>" +
    '<span class="small muted" style="display:block;margin-top:.25rem;line-height:1.55">' +
    "775 个词全部去 NAVER 词典核对标准发音后重新生成，220 个词读法和拼写不一样都改对了并标了读作；带 k/t/g 强收音的词尾音收住不发出来。还能下载第1–16课语音包离线听。</span></span>" +
    '<span class="small muted" style="display:flex;align-items:center;gap:4px;flex-shrink:0">试听' + icon("chevR", 16) + "</span></button></section>";
  html += '<section style="margin-top:2rem"><h2 class="set-h">更新公告</h2>' +
    '<button type="button" class="glass" data-action="open-update-notice" ' +
    'aria-label="查看更新公告，历代每个版本更新了什么，最新 v' + esc(UPDATE_HISTORY[0].version) + '" ' +
    'style="margin-top:.75rem;display:flex;width:100%;align-items:center;gap:.875rem;border-radius:1rem;padding:.875rem 1rem;text-align:left">' +
    '<span style="min-width:0;flex:1">' +
    '<span style="display:flex;align-items:center;gap:.625rem;font-weight:600">' + icon("message", 19) + "历代更新</span>" +
    '<span class="small muted" style="display:block;margin-top:.25rem;line-height:1.55">' +
    "从 v" + esc(UPDATE_HISTORY[0].version) + " 到 v" +
    esc(UPDATE_HISTORY[UPDATE_HISTORY.length - 1].version) +
    "，每个版本更新了什么，点开从新到旧看。</span></span>" +
    '<span class="small muted" style="display:flex;align-items:center;gap:4px;flex-shrink:0">v' +
    esc(WEB_VERSION) + " 最新" + icon("chevR", 16) + "</span></button></section>";
  html += '<section style="margin-top:3rem;border-top:1px solid var(--border);padding-top:1.5rem;padding-bottom:1rem">';
  if (UI.confirmReset) {
    html += '<div style="display:flex;align-items:center;gap:.75rem;flex-wrap:wrap">' +
      '<span class="small">确定清空全部学习进度、生词、签到、洛币与已拥有的形象？</span>' +
      '<button type="button" data-action="reset-confirm" style="border-radius:999px;background:var(--danger);color:#fff;padding:.5rem 1rem;font-size:.875rem;font-weight:500">确定清空</button>' +
      '<button type="button" data-action="reset-cancel" class="small muted">取消</button></div>';
  } else {
    html += '<button type="button" data-action="reset-ask" class="small" style="color:var(--danger)">重置学习进度</button>';
  }
  html += "</section>";
  return html;
}

/* ---------- 账号 / 评论区（只走新站 EdgeOne 同域 API） ----------
   v1.22 起账号、评论只连新站：前端 POST 同域 /api/community
   （安卓壳 / 离线文件没有同域时直连 https://hanyu.qcxz.cn
   /api/community）。旧账号与评论已全部导入新站，原 ID 原密码
   直接登录；旧 CloudBase 回退已去掉——以前新站查不到就切旧边，
   旧边不认新域名反而报「连不上云端 anon:unreachable」挡人。
   register/login 返回 token + uid（001 是站长）；postComment/
   likeComment/deleteComment/setAvatar/setNickname/adminUsers
   等带 username + token；claimMoveReward/ackMoveReward 是
   搬站补偿 500 洛币（每账号一次，见 claimMoveReward）。
   注册/登录只填 ID + 密码，不用邮箱。密码校验全在服务端，
   前端不存、不读任何密码哈希。token 存本机 localStorage，
   退出登录清除。安卓 / iPhone / 网页共用同一套账号。
   不进账号/评论页、不登录，学习功能完全不受影响，离线也能学。
   加载或联网失败时如实报错，不假装成功。 */
var ACCOUNT_SESSION_KEY = "luoshui-account-session";
var PROFILE_AVATAR_KEY = "luoshui-profile-avatars"; /* 本机记住每个账号的头像 {username: value} */
var PROFILE_NICKNAME_KEY = "luoshui-profile-nicknames"; /* 本机记住每个账号的昵称与改名记录 {username:{v,changes,pending}} */
var FIRST_SEEN_KEY = "luoshui-first-seen-at"; /* 本机首次打开本站的时间（荣誉展板算加入天数兜底） */
var AUTH = { status: "unknown", username: "", token: "", uid: "", avatar: "", nickname: "", joinedAt: 0 }; // unknown | out | in；username 是登录 ID，只用来登录；nickname 是对外显示的昵称；uid 如 "001"，云函数 register/login 返回；avatar 见 PROFILE_AVATARS 说明
var commentsLoading = false;

/* 云端时间戳统一成毫秒：数字 / 日期字符串 / {$date} / {seconds} 都认 */
function parseTimestamp(v) {
  if (!v) return 0;
  if (typeof v === "number") return v > 0 ? (v < 100000000000 ? v * 1000 : v) : 0;
  if (typeof v === "string") return Date.parse(v) || 0;
  if (typeof v === "object") {
    if (v.$date) return parseTimestamp(v.$date);
    if (v.seconds) return Number(v.seconds) * 1000 || 0;
  }
  return 0;
}
function accountSession() {
  try {
    var raw = localStorage.getItem(ACCOUNT_SESSION_KEY);
    if (!raw) return null;
    var s = JSON.parse(raw);
    return s && s.username && s.token ? s : null;
  } catch (e) { return null; }
}
/* UID 统一成至少三位数字字符串："2" / 2 -> "002"，"001" 原样，1000 以上不截断；无效值返回 "" */
function normalizeUid(v) {
  if (v === null || v === undefined) return "";
  var t = String(v).trim();
  if (!/^\d+$/.test(t)) return "";
  var n = parseInt(t, 10);
  if (!(n > 0)) return "";
  return String(n).padStart(3, "0");
}
/* ---------- UID 唯一显示值 ----------
   站长账号云端最新 UID 是 001；早期本机登录态和旧评论上盖过旧
   UID 004，导致主页一处、账号/评论又一处，看着像两个 UID。
   所有显示（主页 / 账号 / 设置 / 评论 / 同学列表 / 站长后台）
   都走 displayUidFor 这一个出口：站长永远显示 001，自己永远
   显示云端刷新后的 AUTH.uid，别人显示其评论/账号带的 UID。
   本机存登录态时也走这里，旧 004 一经保存就被清掉。 */
var ADMIN_USERNAME = "linluoshui527";
var ADMIN_UID = "001";
function isAdminUsername(name) {
  return String(name || "").trim().toLowerCase() === ADMIN_USERNAME;
}
function displayUidFor(username, storedUid) {
  if (isAdminUsername(username)) return ADMIN_UID;
  if (AUTH.status === "in" && username && normalizeUid(AUTH.uid) &&
      String(username).trim().toLowerCase() ===
        String(AUTH.username || "").trim().toLowerCase()) {
    return normalizeUid(AUTH.uid);
  }
  return normalizeUid(storedUid);
}
function saveAccountSession(username, token, uid, avatar, nickname, joinedAt) {
  try {
    if (username && token) {
      var joined = Number(joinedAt) > 0 ? Number(joinedAt)
        : (AUTH.username === username && AUTH.joinedAt > 0 ? AUTH.joinedAt : 0);
      localStorage.setItem(ACCOUNT_SESSION_KEY,
        JSON.stringify({ username: username, token: token,
          uid: displayUidFor(username, uid),
          avatar: validProfileAvatar(avatar) ? avatar : "",
          nickname: validNickname(nickname) ? String(nickname).trim() : "",
          joinedAt: joined || 0,
          at: Date.now() }));
    } else localStorage.removeItem(ACCOUNT_SESSION_KEY);
  } catch (e) { /* 本机存不了时本次打开内仍保持登录 */ }
}
/* ---------- 账号头像 ----------
   值格式："preset:<id>"（我们做的六个）或上传图的 data URL
   （方形裁切后 512px JPEG）。本机按账号存一份，换头像时再调
   community 云函数 setAvatar 同步到云端（服务端把头像记在账号上，
   register/login 返回 avatar，postComment 的评论带 avatar，
   这样评论区大家都能看到）；云端同步失败时如实提示，本机先用着，
   联网后点当前头像可重试。 */
function validProfileAvatar(v) {
  if (typeof v !== "string" || !v) return false;
  if (v.indexOf("preset:") === 0) {
    return PROFILE_AVATARS.some(function (a) { return a.id === v.slice(7); });
  }
  return /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v) && v.length <= 400000;
}
function profileAvatarSrc(v) {
  if (!validProfileAvatar(v)) return "";
  if (v.indexOf("preset:") === 0) {
    var found = PROFILE_AVATARS.filter(function (a) { return a.id === v.slice(7); })[0];
    return found ? found.src : "";
  }
  return v;
}
function localProfileAvatars() {
  try {
    var raw = JSON.parse(localStorage.getItem(PROFILE_AVATAR_KEY) || "{}");
    return raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  } catch (e) { return {}; }
}
function localProfileAvatarEntry(username) {
  var raw = username ? localProfileAvatars()[username] : null;
  if (typeof raw === "string") return { v: raw, pending: false };
  if (raw && typeof raw === "object") {
    return { v: raw.v || "", pending: !!raw.pending };
  }
  return { v: "", pending: false };
}
function saveLocalProfileAvatar(username, value, pending) {
  if (!username) return;
  try {
    var map = localProfileAvatars();
    if (validProfileAvatar(value)) {
      map[username] = { v: value, at: Date.now(), pending: !!pending };
    } else delete map[username];
    localStorage.setItem(PROFILE_AVATAR_KEY, JSON.stringify(map));
  } catch (e) { /* 本机存不下时本次打开内仍显示 */ }
}
function markLocalAvatarSynced(username, value) {
  var entry = localProfileAvatarEntry(username);
  if (entry.v === value && entry.pending) {
    saveLocalProfileAvatar(username, value, false);
  }
}
/* 某账号当前头像值：云端给的（评论/登录返回）优先，其次本机记住的 */
function accountAvatarValue(username, cloudValue) {
  if (!username) return validProfileAvatar(cloudValue) ? cloudValue : "";
  /* 自己在本机换了头像但还没同步上云（pending）时，本机这张最新，
     不能被云端旧头像盖回去；同步成功后才以云端为准 */
  var entry = localProfileAvatarEntry(username);
  var isSelf = AUTH.status === "in" &&
    String(AUTH.username || "").toLowerCase() === String(username).toLowerCase();
  if (isSelf && entry.pending && validProfileAvatar(entry.v)) return entry.v;
  if (validProfileAvatar(cloudValue)) return cloudValue;
  if (isSelf && validProfileAvatar(AUTH.avatar)) return AUTH.avatar;
  return validProfileAvatar(entry.v) ? entry.v : "";
}
/* 头像 HTML：有图显示图（圆形裁切），没图显示昵称首字（没昵称才用 ID） */
function profileAvatarHTML(username, cloudValue, me, nickname) {
  var src = profileAvatarSrc(accountAvatarValue(username, cloudValue));
  if (src) {
    return '<span class="cmt-ava' + (me ? " me" : "") + '"><img src="' + esc(src) +
      '" alt="" decoding="async" /></span>';
  }
  return '<span class="cmt-ava' + (me ? " me" : "") + '">' +
    esc(String(displayNameFor(username, nickname) || "?").charAt(0)) + "</span>";
}
function setProfileAvatar(value) {
  if (AUTH.status !== "in" || !AUTH.token || !validProfileAvatar(value)) return;
  AUTH.avatar = value;
  saveLocalProfileAvatar(AUTH.username, value, true);
  saveAccountSession(AUTH.username, AUTH.token, AUTH.uid, value, AUTH.nickname);
  UI.avatarSync = "syncing";
  render();
  callCommunity({
    action: "setAvatar", username: AUTH.username, token: AUTH.token, avatar: value
  }).then(function () {
    markLocalAvatarSynced(AUTH.username, value);
    UI.avatarSync = "ok";
    if (UI.view === "account" || UI.view === "settings" || UI.view === "home") render();
    notice("头像换好了，评论区大家都能看到你的新头像。");
  }).catch(function (e) {
    UI.avatarSync = "local";
    if (isAuthExpired(e)) expireSession();
    render();
    notice("头像已换好并保存在本机；云端同步没成功，联网后在个人主页点当前头像再试一次。");
  });
}
/* ---------- 昵称（登录 ID 只用来登录，对外显示昵称） ----------
   规则：第一次设置昵称不算次数，之后最近 7 天最多改 2 次
   （滚动窗口，不是自然周；改满后要等最早那次满 7 天）。
   本机按账号存昵称 + 改名时间，换昵称时先落本机、再调云函数
   community 的 setNickname 同步到云端（服务端把昵称记在账号上，
   register/login 返回 nickname 与 nicknameChanges，postComment
   的评论带 nickname，评论区大家看到的就是昵称）。云端同步失败
   或云函数还没开通 setNickname 时如实提示、昵称先在本机生效，
   pending 标记留着，登录时自动补同步、个人主页也能手动重试；
   服务端若回「次数用完」这类业务错误，本机这次改名回滚，
   不让本机记录和云端对不上。 */
var NICKNAME_MAX_LEN = 16;
var NICKNAME_WEEK_MS = 7 * 24 * 60 * 60 * 1000;
var NICKNAME_MAX_CHANGES = 2;
function validNickname(v) {
  if (typeof v !== "string") return false;
  var t = v.trim();
  if (!t || Array.from(t).length > NICKNAME_MAX_LEN) return false;
  return !/[<>&"'`\\\/\u0000-\u001f\u007f]/.test(t) && t.indexOf("  ") < 0;
}
function cleanNicknameChanges(raw) {
  if (!Array.isArray(raw)) return [];
  var seen = {}, out = [];
  raw.forEach(function (t) {
    var n = Number(t);
    if (isFinite(n) && n > 0 && !seen[n]) { seen[n] = true; out.push(n); }
  });
  return out.sort(function (a, b) { return a - b; });
}
function localProfileNicknames() {
  try {
    var raw = JSON.parse(localStorage.getItem(PROFILE_NICKNAME_KEY) || "{}");
    return raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  } catch (e) { return {}; }
}
function localNicknameEntry(username) {
  var raw = username ? localProfileNicknames()[username] : null;
  if (typeof raw === "string") {
    return { v: validNickname(raw) ? raw.trim() : "", changes: [], pending: false };
  }
  if (raw && typeof raw === "object") {
    return { v: validNickname(raw.v) ? String(raw.v).trim() : "",
      changes: cleanNicknameChanges(raw.changes), pending: !!raw.pending };
  }
  return { v: "", changes: [], pending: false };
}
function saveLocalNickname(username, value, changes, pending) {
  if (!username) return;
  try {
    var map = localProfileNicknames();
    if (validNickname(value)) {
      map[username] = { v: String(value).trim(),
        changes: cleanNicknameChanges(changes), at: Date.now(), pending: !!pending };
    } else delete map[username];
    localStorage.setItem(PROFILE_NICKNAME_KEY, JSON.stringify(map));
  } catch (e) { /* 本机存不下时本次打开内仍显示 */ }
}
function markLocalNicknameSynced(username, value, serverChanges) {
  var entry = localNicknameEntry(username);
  if (entry.v !== value) return;
  saveLocalNickname(username, value,
    cleanNicknameChanges(entry.changes.concat(serverChanges || [])), false);
}
/* 某账号当前昵称：自己还没同步上云的新昵称（pending）最新，
   不能被云端旧昵称盖回去；其余以云端为准，再退回本机记录 */
function accountNicknameValue(username, cloudValue) {
  if (!username) return validNickname(cloudValue) ? String(cloudValue).trim() : "";
  var entry = localNicknameEntry(username);
  var isSelf = AUTH.status === "in" &&
    String(AUTH.username || "").toLowerCase() === String(username).toLowerCase();
  if (isSelf && entry.pending && entry.v) return entry.v;
  if (validNickname(cloudValue)) return String(cloudValue).trim();
  if (isSelf && validNickname(AUTH.nickname)) return AUTH.nickname.trim();
  return entry.v;
}
/* 对外显示名唯一出口：有昵称显示昵称，没昵称才退回登录 ID
   （旧账号还没起昵称时不至于没名字；起好后 ID 不再对外显示） */
function displayNameFor(username, cloudNickname) {
  return accountNicknameValue(username, cloudNickname) || String(username || "");
}
function nicknameQuota(username) {
  var now = Date.now();
  var recent = localNicknameEntry(username).changes.filter(function (t) {
    return t > now - NICKNAME_WEEK_MS && t <= now + 60000;
  });
  return {
    used: recent.length,
    left: Math.max(0, NICKNAME_MAX_CHANGES - recent.length),
    nextAt: recent.length >= NICKNAME_MAX_CHANGES
      ? recent[recent.length - NICKNAME_MAX_CHANGES] + NICKNAME_WEEK_MS : 0
  };
}
function nicknameDateLabel(ts) {
  var d = new Date(ts);
  return (d.getMonth() + 1) + "月" + d.getDate() + "日 " +
    String(d.getHours()).padStart(2, "0") + ":" +
    String(d.getMinutes()).padStart(2, "0");
}
/* 把当前昵称同步到云端（不消耗改名次数；改名和重试共用） */
function syncNicknameToCloud(value, prev) {
  var username = AUTH.username, token = AUTH.token;
  UI.nicknameSync = "syncing";
  return callCommunity({
    action: "setNickname", username: username, token: token, nickname: value
  }).then(function (res) {
    if (AUTH.status !== "in" || AUTH.username !== username) return;
    var serverName = validNickname(res.nickname) ? String(res.nickname).trim() : value;
    AUTH.nickname = serverName;
    markLocalNicknameSynced(username, value,
      cleanNicknameChanges(res.nicknameChanges || res.nicknameHistory));
    if (serverName !== value) {
      var entry = localNicknameEntry(username);
      saveLocalNickname(username, serverName, entry.changes, false);
    }
    saveAccountSession(AUTH.username, AUTH.token, AUTH.uid, AUTH.avatar, AUTH.nickname);
    UI.nicknameSync = "ok";
    UI.nicknameBusy = false;
    UI.nicknameDraft = AUTH.nickname;
    render();
    var q = nicknameQuota(username);
    notice(prev
      ? "昵称改好了，大家看到的是「" + AUTH.nickname + "」。最近 7 天还能改 " + q.left + " 次。"
      : "昵称已同步到云端，大家看到的是「" + AUTH.nickname + "」。");
  }).catch(function (e) {
    if (AUTH.status !== "in" || AUTH.username !== username) return;
    UI.nicknameBusy = false;
    var msg = String((e && e.message) || "");
    /* 服务端说次数用完 / 昵称不合规：这次改名不成立，回滚本机 */
    if (prev && e && e.community &&
        /次数|上限|一周|7\s*天|昵称.*(太长|不合|无效|违规)|too many|limit|invalid.*nickname/i.test(msg)) {
      AUTH.nickname = prev.v;
      saveLocalNickname(username, prev.v, prev.changes, prev.pending);
      saveAccountSession(AUTH.username, AUTH.token, AUTH.uid, AUTH.avatar, AUTH.nickname);
      UI.nicknameSync = prev.pending ? "local" : "";
      UI.nicknameDraft = prev.v;
      UI.nicknameError = serverErrorText(msg, "nickname");
      render();
      return;
    }
    UI.nicknameSync = "local";
    if (isAuthExpired(e)) expireSession();
    render();
    notice("昵称已改好并保存在本机；云端同步没成功，联网后在个人主页点「同步昵称」再试一次。");
  });
}
function submitNickname() {
  if (UI.nicknameBusy) return;
  if (AUTH.status !== "in" || !AUTH.token) {
    notice("先登录，再设置昵称。");
    return;
  }
  var value = String(UI.nicknameDraft || "").trim();
  if (!validNickname(value)) {
    UI.nicknameError = "昵称要 1–" + NICKNAME_MAX_LEN +
      " 个字，不能带 < > & \" ' / \\ 这类符号，也不要连续空格。";
    render();
    return;
  }
  var current = accountNicknameValue(AUTH.username, AUTH.nickname);
  if (value === current) {
    UI.nicknameError = "";
    notice("这就是现在的昵称，没有改动，不占次数。");
    return;
  }
  var entry = localNicknameEntry(AUTH.username);
  var prev = { v: current, changes: entry.changes.slice(), pending: entry.pending };
  /* 第一次设置不算次数；已有昵称再改才记一次，并查最近 7 天额度 */
  var changes = entry.changes.slice();
  if (current) {
    var q = nicknameQuota(AUTH.username);
    if (q.left <= 0) {
      UI.nicknameError = "最近 7 天已经改了 " + NICKNAME_MAX_CHANGES +
        " 次昵称，要等到 " + nicknameDateLabel(q.nextAt) + " 之后才能再改。";
      render();
      return;
    }
    changes.push(Date.now());
  }
  AUTH.nickname = value;
  saveLocalNickname(AUTH.username, value, changes, true);
  saveAccountSession(AUTH.username, AUTH.token, AUTH.uid, AUTH.avatar, value);
  UI.nicknameError = "";
  UI.nicknameBusy = true;
  render();
  syncNicknameToCloud(value, prev);
}
function cachedAccountId() {
  var s = accountSession();
  return s ? s.username : "";
}
function cachedAccountUid() {
  var s = accountSession();
  return s ? displayUidFor(s.username, s.uid) : "";
}
/* 登录 ID（只用来登录和查本机头像/昵称记录，不对外显示） */
function accountDisplayId() {
  if (AUTH.status === "in") return AUTH.username;
  if (AUTH.status === "unknown") return cachedAccountId();
  return "";
}
/* 首页 / 设置 / 评论区显示的名字：昵称优先，没起昵称才退回 ID */
function accountDisplayName() {
  var id = accountDisplayId();
  if (!id) return "";
  if (AUTH.status === "in") return displayNameFor(id, AUTH.nickname);
  var s = accountSession();
  return displayNameFor(id, s ? s.nickname : "");
}
/* 首页 / 设置里显示的 UID（没有就不显示，不编造） */
function accountDisplayUid() {
  if (AUTH.status === "in") return displayUidFor(AUTH.username, AUTH.uid);
  if (AUTH.status === "unknown") return cachedAccountUid();
  return "";
}
/* 打开页面先按本机记住的登录态（含 token）显示；
   旧版没有 token 的登录态作废，需要重新登录 */
function restoreAuthFromSession() {
  var s = accountSession();
  if (s) {
    AUTH.status = "in"; AUTH.username = s.username; AUTH.token = s.token;
    AUTH.uid = displayUidFor(s.username, s.uid);
    AUTH.avatar = accountAvatarValue(s.username, s.avatar);
    AUTH.nickname = accountNicknameValue(s.username, s.nickname);
    AUTH.joinedAt = Number(s.joinedAt) > 0 ? Number(s.joinedAt) : 0;
    UI.nicknameDraft = AUTH.nickname;
    if (localNicknameEntry(s.username).pending) UI.nicknameSync = "local";
    /* 本机存的是旧 UID（如站长旧 004）时，打开就写回云端最新值
       清掉，不等联网刷新，主页第一眼就是统一的那个 UID */
    if (AUTH.uid && AUTH.uid !== normalizeUid(s.uid)) {
      saveAccountSession(s.username, s.token, AUTH.uid, AUTH.avatar, AUTH.nickname);
    }
  } else {
    AUTH.status = "out"; AUTH.username = ""; AUTH.token = ""; AUTH.uid = ""; AUTH.avatar = ""; AUTH.nickname = ""; AUTH.joinedAt = 0;
    saveAccountSession("", "");
  }
}
restoreAuthFromSession();

function cloudStageError(stage, e) {
  var err = e instanceof Error ? e
    : new Error(String((e && (e.message || e.error_description || e.error || e.code)) || e || "cloud-error"));
  if (e && typeof e === "object") {
    if (e.code && !err.code) err.code = e.code;
    if (e.error && !err.error) err.error = e.error;
    if (e.status && !err.status) err.status = e.status;
    if (e.error_description && !err.error_description) err.error_description = e.error_description;
  }
  if (!err.cloudStage) err.cloudStage = stage;
  return err;
}
/* 简短错误码：阶段 + 云端返回的 code，截图发回来就能定位是哪一步断的 */
function cloudErrorCode(e) {
  var raw = String((e && (e.code || e.error || e.status)) || "");
  if (!raw) {
    var m = String((e && e.message) || "").match(/[A-Za-z][A-Za-z0-9_.-]{2,40}/);
    raw = m ? m[0] : "unknown";
  }
  raw = raw.replace(/[^A-Za-z0-9_.-]/g, "").slice(0, 40) || "unknown";
  return ((e && e.cloudStage) || "cloud") + ":" + raw;
}
function cloudErrText(e, ctx) {
  if (e && e.community) {
    var biz = serverErrorText(e.message, ctx);
    /* 业务提示（ID 已注册、密码不对等）不带码；兜底提示带上原始码 */
    return /请联网后重试/.test(biz) ? biz + "（错误码 " + cloudErrorCode(e) + "）" : biz;
  }
  var code = String((e && (e.code || e.error || e.status)) || "");
  var desc = String((e && (e.error_description || e.message)) || "");
  var all = code + " " + desc;
  var suffix = "（错误码 " + cloudErrorCode(e) + "）";
  if (/edge-unavailable|fetch failed|network|Failed to fetch|timeout|other side closed|abort/i.test(all)) {
    return "连不上云端" + suffix + "。请确认网络正常后再试一次；学习功能不受影响，可以先学单词。";
  }
  if (/rate|too many|频繁|limit/i.test(all)) {
    return "操作太频繁了，请等一会儿再试。" + suffix;
  }
  if (/ACCESS_DENIED|permission|denied by rego|domain|origin|whitelist|安全域名/i.test(all)) {
    return "新站还没开通这个来源的访问权限，请稍后再试。" + suffix;
  }
  return "操作失败" + suffix + (desc && desc.length < 80 ? "：" + desc : "，请联网后重试。");
}
/* ID 规则与服务端一致：5–24 位，字母开头，可含数字、下划线、连字符 */
function validAccountId(id) {
  return /^[A-Za-z][A-Za-z0-9_-]{4,23}$/.test(id);
}
/* 云函数返回的 error 转成用户能看懂的话；中文原样显示 */
function serverErrorText(raw, ctx) {
  var msg = String(raw || "").trim();
  if (msg && /[\u4e00-\u9fff]/.test(msg) && msg.length <= 80) return msg;
  var low = msg.toLowerCase();
  if (/taken|exists|already|duplicate/.test(low)) {
    return "这个 ID 已经被注册了，换一个 ID，或直接登录。";
  }
  if (/not.?found|no such|unknown user/.test(low) && ctx === "login") {
    return "这个 ID 还没注册，先注册一个吧。";
  }
  if (/wrong|invalid.*(password|credential)|password.*(incorrect|mismatch)|credential/.test(low)) {
    return "ID 或密码不正确，请检查后再试。";
  }
  if (/invalid.*username|username.*invalid|bad username/.test(low)) {
    return "ID 要 5–24 位，以字母开头，可含数字、下划线或连字符。";
  }
  if (/password.*(short|least|length|weak)|short.*password/.test(low)) {
    return "密码至少 6 位。";
  }
  if (/token|unauthor|not logged|login required|session/.test(low)) {
    return "登录已过期，请重新登录。";
  }
  if (/unknown action|not implemented|function.*not.*found|method/.test(low)) {
    return ctx === "like" ? "点赞功能云端还没开通，稍后再试。"
      : ctx === "delete" ? "删除功能云端还没开通，稍后再试。"
      : ctx === "nickname" ? "昵称云端同步还没开通，昵称先保存在本机。"
      : "这个功能云端还没开通，稍后再试。";
  }
  if (/nickname|昵称/.test(low) && ctx === "nickname") {
    return "昵称没改成：最近 7 天最多改 2 次，昵称要 1–16 个字。";
  }
  return ctx === "register" ? "注册失败，请联网后重试。"
    : ctx === "login" ? "登录失败，请联网后重试。"
    : ctx === "post" ? "评论发表失败，请联网后重试。"
    : ctx === "like" ? "点赞失败，请联网后重试。"
    : ctx === "delete" ? "删除失败，请联网后重试。"
    : ctx === "nickname" ? "昵称同步失败，请联网后重试。"
    : "操作失败，请联网后重试。";
}
function isAuthExpired(e) {
  return !!(e && e.community &&
    (e.code === "token_invalid" ||
     /token|unauthor|not logged|login required|登录已过期|未登录|重新登录/i.test(String(e.message || ""))));
}
function expireSession() {
  AUTH.status = "out"; AUTH.username = ""; AUTH.token = ""; AUTH.uid = ""; AUTH.avatar = ""; AUTH.nickname = ""; AUTH.joinedAt = 0;
  saveAccountSession("", "");
  UI.replyTo = null;
  UI.moveReward = { state: "guest", username: "", amount: MOVE_REWARD_AMOUNT };
}
/* ---------- 新站 community API（唯一路径） ----------
   网页版先走同域 api/community（部署在 hanyu.qcxz.cn 时即
   /api/community）；同域不是我们的接口（旧域名/预览域名）或
   连不上时，再直连新域名 hanyu.qcxz.cn。安卓壳 file:// /
   离线单文件没有同域，直接走新域名。两个地址都是新站，
   不再回退旧 CloudBase。 */
var EDGE_API_ORIGIN = "https://hanyu.qcxz.cn";
function edgeApiUrls() {
  var urls = [];
  if (/^https?:$/.test(window.location.protocol)) {
    try { urls.push(new URL("api/community", window.location.href).toString()); }
    catch (e) { /* 解析不了就只试新域名 */ }
  }
  var direct = EDGE_API_ORIGIN + "/api/community";
  if (urls.indexOf(direct) < 0) urls.push(direct);
  return urls;
}
function callEdgeOnce(url, data) {
  var ctrl = (typeof AbortController === "function") ? new AbortController() : null;
  var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 12000) : null;
  function done() { if (timer) clearTimeout(timer); }
  return fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
    cache: "no-store",
    signal: ctrl ? ctrl.signal : undefined
  }).then(function (r) {
    done();
    return r.text().then(function (text) {
      var res = null;
      try { res = JSON.parse(text); } catch (e) { /* 非 JSON = 不是我们的接口 */ }
      if (!res || typeof res !== "object") {
        var err = new Error("edge-unavailable");
        err.edgeUnavailable = true; err.cloudStage = "edge"; err.code = "http-" + r.status;
        throw err;
      }
      if (res.ok === false) {
        var biz = new Error(res.error || res.message || "community-failed");
        biz.community = true; biz.edge = true;
        biz.code = res.code || "";
        biz.cloudStage = "edge";
        /* 服务端故障：这个地址先放下，试下一个新站地址 */
        if (r.status >= 500 || biz.code === "blob_unavailable" ||
            biz.code === "server_error") biz.edgeUnavailable = true;
        throw biz;
      }
      return res;
    });
  }, function (e) {
    done();
    var err = new Error((e && e.message) || "edge-network");
    err.edgeUnavailable = true; err.cloudStage = "edge";
    throw err;
  });
}
function callEdge(data) {
  if (typeof fetch !== "function") {
    var err = new Error("edge-unavailable");
    err.edgeUnavailable = true; err.cloudStage = "edge";
    return Promise.reject(err);
  }
  var urls = edgeApiUrls();
  var attempt = function (idx) {
    return callEdgeOnce(urls[idx], data).catch(function (e) {
      /* 业务错误（密码不对等）说明新站是通的，不再试下一个地址 */
      if (e && e.community && !e.edgeUnavailable) throw e;
      if (idx + 1 < urls.length) return attempt(idx + 1);
      throw e;
    });
  };
  return attempt(0);
}
function callCommunity(data) {
  return callEdge(data);
}

/* ---------- 搬站补偿 500 洛币（每账号一次，自动到账） ----------
   防重复三层：
   1. 服务端账号上记领取标记（claimMoveReward 先落标记再回包），
      确认到账（ackMoveReward）后永远只回 already，不再发；
   2. 本机 DB.coins.moveRewardClaims 记已入账账号，服务端确认前
      重复 claim（回包丢失/重开页面）靠它去重，不记第二笔；
   3. 本次打开内同一账号只 claim 一次（granted/already 后不重查）。
   没登录不发（公告里说明登录后自动到账）；连不上云端不假发，
   下次打开/登录自动重试。洛币余额在本机，补偿记进当前设备。 */
var moveRewardClaimingFor = "";
function moveRewardLocalClaimed(username) {
  var claims = ensureCoins().moveRewardClaims || {};
  return !!claims[String(username || "").trim().toLowerCase()];
}
function ackMoveReward(username, token) {
  callCommunity({ action: "ackMoveReward", username: username, token: token })
    .catch(function () { /* 确认失败下次 claim 走 repeat，本机去重后再确认 */ });
}
function claimMoveReward() {
  if (AUTH.status !== "in" || !AUTH.token || !AUTH.username) {
    if (UI.moveReward.state !== "guest") {
      UI.moveReward = { state: "guest", username: "", amount: MOVE_REWARD_AMOUNT };
    }
    return Promise.resolve(false);
  }
  var username = AUTH.username, token = AUTH.token;
  if (moveRewardClaimingFor === username) return Promise.resolve(false);
  if (UI.moveReward.username === username &&
      (UI.moveReward.state === "granted" || UI.moveReward.state === "already")) {
    return Promise.resolve(false);
  }
  moveRewardClaimingFor = username;
  UI.moveReward = { state: "checking", username: username, amount: MOVE_REWARD_AMOUNT };
  if (shouldShowUpdateNotice()) render();
  return callCommunity({
    action: "claimMoveReward", username: username, token: token
  }).then(function (res) {
    moveRewardClaimingFor = "";
    var amount = isFinite(res.amount) && res.amount > 0 && res.amount <= 5000
      ? Math.floor(res.amount) : MOVE_REWARD_AMOUNT;
    var stillMe = AUTH.status === "in" && AUTH.username === username;
    if (res.granted) {
      if (moveRewardLocalClaimed(username)) {
        /* 本机已经记过这笔（上次回包/确认丢了）：不重复记，只补确认 */
        UI.moveReward = { state: "already", username: username, amount: amount };
        ackMoveReward(username, token);
        if (stillMe) render();
        return false;
      }
      var c = ensureCoins();
      if (!c.moveRewardClaims) c.moveRewardClaims = {};
      c.moveRewardClaims[username.trim().toLowerCase()] =
        Number(res.claimId) > 0 ? Math.floor(Number(res.claimId)) : Date.now();
      grantCoins(amount, "move", "搬站补偿（每账号一次）", true);
      UI.moveReward = { state: "granted", username: username, amount: amount };
      ackMoveReward(username, token);
      if (stillMe) {
        render();
        notice("搬站补偿 +" + amount + " 洛币已到账，余额 " + coinBalance() +
          "。每个账号只能领一次。");
      }
      return true;
    }
    UI.moveReward = { state: "already", username: username, amount: amount };
    if (stillMe) render();
    return false;
  }).catch(function (e) {
    moveRewardClaimingFor = "";
    if (isAuthExpired(e)) {
      /* 本机存的是旧登录态：清掉重新登录，登录成功自动再领 */
      expireSession();
      render();
      return false;
    }
    UI.moveReward = { state: "error", username: username, amount: MOVE_REWARD_AMOUNT };
    if (shouldShowUpdateNotice()) render();
    return false;
  });
}
function submitAuth() {
  if (UI.authBusy) return;
  var f = UI.authForm;
  var id = f.id.trim();
  if (!validAccountId(id)) {
    UI.authError = "ID 要 5–24 位，以字母开头，可含数字、下划线或连字符。";
    render(); return;
  }
  if (f.pw.length < 6) {
    UI.authError = UI.authMode === "register"
      ? "密码至少 6 位。"
      : "密码不正确，请检查后再试。";
    render(); return;
  }
  if (UI.authMode === "register" && f.pw !== f.pw2) {
    UI.authError = "两次输入的密码不一样，请检查。";
    render(); return;
  }
  UI.authBusy = true; UI.authError = "";
  render();
  var mode = UI.authMode;
  callCommunity({ action: mode, username: id, password: f.pw })
    .then(function (res) {
      if (!res.token) {
        var err = new Error("云端没有返回登录凭证，请重试。");
        err.community = true;
        throw err;
      }
      AUTH.status = "in";
      AUTH.username = res.username || id;
      AUTH.token = res.token;
      AUTH.uid = displayUidFor(AUTH.username, res.uid);
      AUTH.joinedAt = parseTimestamp(res.createdAt || res.joinedAt) ||
        (mode === "register" ? Date.now() : AUTH.joinedAt || 0);
      /* 本机有还没同步上云的新头像（pending）就以本机为准补同步；
         否则云端有头像用云端的，云端没有、本机记着的补同步上去 */
      var localEntry = localProfileAvatarEntry(AUTH.username);
      var localPending = localEntry.pending && validProfileAvatar(localEntry.v) &&
        localEntry.v !== res.avatar;
      AUTH.avatar = localPending ? localEntry.v
        : accountAvatarValue(AUTH.username, res.avatar);
      if (!localPending && validProfileAvatar(res.avatar)) {
        saveLocalProfileAvatar(AUTH.username, res.avatar, false);
      }
      /* 昵称同理：本机有还没同步上云的新昵称就以本机为准补同步；
         否则云端昵称和改名记录合并进本机（限改次数两边对齐），
         云端还没有、本机记着的补同步上去 */
      var nickEntry = localNicknameEntry(AUTH.username);
      var nickPending = nickEntry.pending && !!nickEntry.v &&
        nickEntry.v !== res.nickname;
      var mergedChanges = cleanNicknameChanges(nickEntry.changes.concat(
        cleanNicknameChanges(res.nicknameChanges || res.nicknameHistory)));
      AUTH.nickname = nickPending ? nickEntry.v
        : accountNicknameValue(AUTH.username, res.nickname);
      if (AUTH.nickname) {
        saveLocalNickname(AUTH.username, AUTH.nickname, mergedChanges,
          nickPending || AUTH.nickname !== res.nickname);
      }
      UI.nicknameDraft = AUTH.nickname;
      UI.nicknameError = "";
      UI.nicknameSync = AUTH.nickname && AUTH.nickname !== res.nickname ? "local" : "";
      saveAccountSession(AUTH.username, AUTH.token, AUTH.uid, AUTH.avatar, AUTH.nickname);
      if (validProfileAvatar(AUTH.avatar) && AUTH.avatar !== res.avatar) {
        var avatarToSync = AUTH.avatar;
        callCommunity({
          action: "setAvatar", username: AUTH.username, token: AUTH.token,
          avatar: avatarToSync
        }).then(function () {
          markLocalAvatarSynced(AUTH.username, avatarToSync);
          UI.avatarSync = "ok";
        }, function () { UI.avatarSync = "local"; });
      }
      if (AUTH.nickname && AUTH.nickname !== res.nickname) {
        var nicknameToSync = AUTH.nickname;
        callCommunity({
          action: "setNickname", username: AUTH.username, token: AUTH.token,
          nickname: nicknameToSync
        }).then(function (r) {
          markLocalNicknameSynced(AUTH.username, nicknameToSync,
            cleanNicknameChanges(r.nicknameChanges || r.nicknameHistory));
          UI.nicknameSync = "ok";
        }, function () { UI.nicknameSync = "local"; });
      }
      UI.authBusy = false;
      UI.authForm.pw = ""; UI.authForm.pw2 = "";
      render();
      notice(mode === "login"
        ? "欢迎回来，" + accountDisplayName() + (AUTH.uid ? " · UID " + AUTH.uid : "") + "。点头像进个人主页，能看学习记录、改昵称和头像。"
        : "注册成功，你的登录 ID 是 " + AUTH.username + (AUTH.uid ? " · UID " + AUTH.uid : "") + "。ID 只用来登录，在个人主页起个昵称，大家看到的是昵称。");
      unifyCommentUid(AUTH.username, AUTH.uid);
      loadUsersList();
      refreshUidFromCloud(true);
      claimMoveReward(); /* 搬站补偿：登录/注册成功自动到账，每账号一次 */
    }).catch(function (e) {
      UI.authBusy = false;
      UI.authError = cloudErrText(e, mode);
      render();
    });
}
function logoutAccount() {
  AUTH.status = "out"; AUTH.username = ""; AUTH.token = ""; AUTH.uid = ""; AUTH.avatar = ""; AUTH.nickname = ""; AUTH.joinedAt = 0;
  UI.avatarSync = ""; UI.nicknameSync = ""; UI.nicknameDraft = ""; UI.nicknameError = "";
  UI.moveReward = { state: "guest", username: "", amount: MOVE_REWARD_AMOUNT };
  saveAccountSession("", "");
  UI.replyTo = null;
  render();
  notice("已退出登录。学习进度还在本机，不受影响。");
}
/* token 有效性由服务端在发评论/点赞/删除时校验，过期会如实提示重登；
   这里只清掉没有 token 的残留登录态 */
function refreshAuth() {
  if (AUTH.status === "in" && !AUTH.token) {
    AUTH.status = "out"; AUTH.username = ""; AUTH.uid = ""; AUTH.avatar = ""; AUTH.nickname = ""; AUTH.joinedAt = 0;
    saveAccountSession("", "");
    return Promise.resolve();
  }
  /* 已登录就向云端核对 UID（主页/评论区也走这里，不再只在
     设置/账号页刷，免得主页还挂着本机旧 UID） */
  return refreshUidFromCloud();
}
/* ---------- 评论数据 ---------- */
/* 「评论过的同学」从评论列表汇总，不再读 users 集合 */
function syncUsersFromComments() {
  var seen = {}, list = [];
  UI.comments.slice().reverse().forEach(function (c) {
    if (!c.username) return;
    if (!seen[c.username]) {
      seen[c.username] = { username: c.username,
        uid: displayUidFor(c.username, c.uid),
        nickname: validNickname(c.nickname) ? String(c.nickname).trim() : "",
        avatar: validProfileAvatar(c.avatar) ? c.avatar : "" };
      list.push(seen[c.username]);
    } else {
      /* 按时间正序遍历，后面的评论更新：UID 也以后面的为准
         （旧评论盖的旧 UID 不能把最新 UID 挡住） */
      if (displayUidFor(c.username, c.uid)) {
        seen[c.username].uid = displayUidFor(c.username, c.uid);
      }
      /* 按时间正序遍历，后面的评论头像更新，覆盖旧的 */
      if (validProfileAvatar(c.avatar)) seen[c.username].avatar = c.avatar;
      /* 昵称同理以后面的为准（改名后新评论盖的是新昵称） */
      if (validNickname(c.nickname)) {
        seen[c.username].nickname = String(c.nickname).trim();
      }
    }
  });
  UI.usersList = list;
  UI.usersState = UI.commentsState === "ready" ? "ready"
    : UI.commentsState === "error" ? "error" : "loading";
}
/* 把内存里某账号全部评论的 UID 统一成最新值（旧评论盖的旧号
   如站长 004 一并改显示），并同步「评论过的同学」列表 */
function unifyCommentUid(username, uid) {
  var next = displayUidFor(username, uid);
  if (!next || !username) return false;
  var changed = false;
  (UI.comments || []).forEach(function (c) {
    if (c.username &&
        String(c.username).trim().toLowerCase() ===
          String(username).trim().toLowerCase() &&
        normalizeUid(c.uid) !== next) {
      c.uid = next; changed = true;
    }
  });
  if (changed) syncUsersFromComments();
  return changed;
}
function loadUsersList() {
  syncUsersFromComments();
  if (UI.commentsState === "idle") return loadComments();
  return Promise.resolve();
}
/* 评论列表（v1.22 只走新站）：拉 /api/community 的 listComments，
   本机整理去重、补齐头像昵称 UID。旧评论已导入新站，
   不再合并旧 CloudBase。拉不到如实报错。 */
function normalizeCommentDocs(docs) {
  var likes = docs.filter(function (d) { return d && d.kind === "like"; })
    .map(function (d) {
      if (!d.targetId && d.commentId) d.targetId = d.commentId;
      return d;
    }).filter(function (d) { return d.targetId && d.username; });
  var comments = docs.filter(function (d) {
    return d && d.kind !== "like" && d.content;
  }).map(function (d) {
    if (!d._id && d.id) d._id = d.id;
    d.uid = displayUidFor(d.username, d.uid);
    if (!validProfileAvatar(d.avatar)) d.avatar = "";
    d.nickname = validNickname(d.nickname) ? String(d.nickname).trim() : "";
    d.replyTo = d.replyTo || d.parentId || d.parent_id || null;
    if (typeof d.createdAt === "string") d.createdAt = Date.parse(d.createdAt) || 0;
    else if (d.createdAt && typeof d.createdAt === "object") {
      d.createdAt = d.createdAt.$date || (d.createdAt.seconds || 0) * 1000 || 0;
    }
    /* 点赞也可能以 likes 数组存在评论上，统一成本机 like 记录 */
    if (Array.isArray(d.likes)) {
      d.likes.forEach(function (u) {
        var name = typeof u === "string" ? u : u && u.username;
        if (name && !likes.some(function (l) {
          return l.targetId === d._id && l.username === name;
        })) {
          likes.push({
            _id: "like-" + d._id + "-" + name, kind: "like",
            targetId: d._id, username: name, createdAt: 0
          });
        }
      });
    }
    return d;
  }).filter(function (d) { return d._id; });
  return { comments: comments, likes: likes };
}
function mergeCommentDocs(docs) {
  var edge = normalizeCommentDocs(docs || []);
  var cloud = { comments: [], likes: [] };
  var byId = {}, comments = [];
  /* 同 ID 评论只留一份 */
  edge.comments.concat(cloud.comments).forEach(function (c) {
    if (byId[c._id]) return;
    byId[c._id] = c;
    comments.push(c);
  });
  comments.sort(function (a, b) { return (b.createdAt || 0) - (a.createdAt || 0); });
  /* 同一账号的头像/昵称/UID 以最新一条评论为准，补齐旧评论上缺的
     （新站列表里上传头像只带最新一条，其余靠这里补） */
  var latestByUser = {};
  comments.forEach(function (c) {
    if (!c.username) return;
    var key = String(c.username).toLowerCase();
    if (!latestByUser[key]) latestByUser[key] = c;
  });
  comments.forEach(function (c) {
    var latest = c.username ? latestByUser[String(c.username).toLowerCase()] : null;
    if (latest && latest !== c) {
      if (!validProfileAvatar(c.avatar) && validProfileAvatar(latest.avatar)) {
        c.avatar = latest.avatar;
      }
      if (!validNickname(c.nickname) && validNickname(latest.nickname)) {
        c.nickname = latest.nickname;
      }
      if (!normalizeUid(c.uid) && normalizeUid(latest.uid)) {
        c.uid = displayUidFor(c.username, latest.uid);
      }
    }
    if (c.replyTo && byId[c.replyTo]) {
      if (!c.replyToUser) c.replyToUser = byId[c.replyTo].username;
      if (!validNickname(c.replyToNickname)) {
        c.replyToNickname = validNickname(byId[c.replyTo].nickname)
          ? String(byId[c.replyTo].nickname).trim() : "";
      }
    }
  });
  var likeSeen = {}, likes = [];
  edge.likes.concat(cloud.likes).forEach(function (l) {
    var key = l.targetId + "|" + String(l.username).toLowerCase();
    if (likeSeen[key]) return;
    likeSeen[key] = true;
    likes.push(l);
  });
  return { comments: comments, likes: likes };
}
function loadEdgeCommentDocs() {
  return callEdge({ action: "listComments", limit: 200 }).then(function (res) {
    if (Array.isArray(res.docs)) return res.docs;
    return (res.comments || []).concat(res.likes || []);
  });
}
function loadComments() {
  if (commentsLoading) return Promise.resolve();
  commentsLoading = true;
  if (UI.commentsState !== "ready") UI.commentsState = "loading";
  UI.commentsError = "";
  if (UI.view === "comments") render();
  return loadEdgeCommentDocs().then(function (docs) {
    var merged = mergeCommentDocs(docs);
    UI.comments = merged.comments;
    UI.commentLikes = merged.likes;
    UI.commentsState = "ready";
    syncUsersFromComments();
  }).catch(function (e) {
    UI.commentsState = "error";
    UI.commentsError = cloudErrText(e, "comments");
    syncUsersFromComments();
  }).then(function () {
    commentsLoading = false;
    if (UI.view === "comments" || UI.view === "account") render();
  });
}
function requireLoginForComment() {
  if (AUTH.status === "in" && AUTH.token) return true;
  if (AUTH.status === "in") expireSession();
  UI.view = "account";
  UI.authMode = "login";
  render();
  notice("先登录（或注册一个 ID），就能在评论区发言了。");
  return false;
}
function postComment() {
  var content = UI.commentDraft.trim();
  if (!content || UI.commentBusy) return;
  if (!requireLoginForComment()) return;
  if (content.length > 500) {
    notice("评论太长了，请控制在 500 字以内。");
    return;
  }
  UI.commentBusy = true;
  render();
  var parentId = UI.replyTo ? UI.replyTo.id : null;
  var replyToUser = UI.replyTo ? UI.replyTo.username : null;
  var replyToNickname = UI.replyTo ? (UI.replyTo.nickname || "") : "";
  callCommunity({
    action: "postComment",
    username: AUTH.username, token: AUTH.token,
    content: content, parentId: parentId,
    /* 预设头像只传短 id；上传图不随每条评论重复传，靠账号上的头像 */
    avatar: validProfileAvatar(AUTH.avatar) && AUTH.avatar.indexOf("preset:") === 0
      ? AUTH.avatar : "",
    /* 昵称随评论带上（服务端也会按账号上的昵称盖章） */
    nickname: validNickname(AUTH.nickname) ? AUTH.nickname : ""
  }).then(function (res) {
    var doc = {
      kind: "comment", username: AUTH.username, uid: accountDisplayUid(), content: content,
      avatar: validProfileAvatar(AUTH.avatar) ? AUTH.avatar : "",
      nickname: validNickname(AUTH.nickname) ? AUTH.nickname : "",
      createdAt: Date.now(), replyTo: parentId, parentId: parentId,
      replyToUser: replyToUser, replyToNickname: replyToNickname
    };
    if (res.comment && typeof res.comment === "object") {
      Object.keys(res.comment).forEach(function (k) { doc[k] = res.comment[k]; });
    }
    if (!doc._id) doc._id = res.commentId || res.id || ("local-" + doc.createdAt);
    if (!doc.replyTo) doc.replyTo = doc.parentId || parentId;
    if (!doc.content) doc.content = content;
    if (!doc.username) doc.username = AUTH.username;
    doc.uid = displayUidFor(doc.username,
      normalizeUid(doc.uid) || normalizeUid(res.uid) || normalizeUid(AUTH.uid));
    if (!validProfileAvatar(doc.avatar)) {
      doc.avatar = validProfileAvatar(res.avatar) ? res.avatar
        : validProfileAvatar(AUTH.avatar) ? AUTH.avatar : "";
    }
    if (!validNickname(doc.nickname)) {
      doc.nickname = validNickname(res.nickname) ? String(res.nickname).trim()
        : validNickname(AUTH.nickname) ? AUTH.nickname : "";
    }
    if (!doc.createdAt) doc.createdAt = Date.now();
    UI.comments = [doc].concat(UI.comments.filter(function (c) {
      return c._id !== doc._id;
    }));
    syncUsersFromComments();
    UI.commentDraft = "";
    UI.replyTo = null;
    UI.commentBusy = false;
    UI.commentsState = "ready";
    render();
    notice("评论已发表，大家都能看到了。");
    loadComments();
  }).catch(function (e) {
    UI.commentBusy = false;
    if (isAuthExpired(e)) expireSession();
    render();
    notice(cloudErrText(e, "post"));
  });
}
function toggleLike(commentId) {
  if (UI.likeBusyId) return;
  if (!requireLoginForComment()) return;
  var wasLiked = UI.commentLikes.some(function (d) {
    return d.targetId === commentId && d.username === AUTH.username;
  });
  UI.likeBusyId = commentId;
  render();
  callCommunity({
    action: "likeComment",
    username: AUTH.username, token: AUTH.token, commentId: commentId
  }).then(function (res) {
    var liked = typeof res.liked === "boolean" ? res.liked : !wasLiked;
    if (liked && !wasLiked) {
      UI.commentLikes = UI.commentLikes.concat([{
        _id: res.likeId || res.id || ("local-like-" + commentId),
        kind: "like", targetId: commentId,
        username: AUTH.username, createdAt: Date.now()
      }]);
    } else if (!liked) {
      UI.commentLikes = UI.commentLikes.filter(function (d) {
        return !(d.targetId === commentId && d.username === AUTH.username);
      });
    }
    UI.likeBusyId = "";
    render();
  }).catch(function (e) {
    UI.likeBusyId = "";
    if (isAuthExpired(e)) expireSession();
    render();
    notice(cloudErrText(e, "like"));
  });
}
function deleteComment(commentId) {
  callCommunity({
    action: "deleteComment",
    username: AUTH.username, token: AUTH.token, commentId: commentId
  }).then(function () {
    UI.comments = UI.comments.filter(function (d) { return d._id !== commentId; });
    UI.commentLikes = UI.commentLikes.filter(function (d) {
      return d.targetId !== commentId;
    });
    syncUsersFromComments();
    UI.deleteConfirmId = "";
    render();
    notice("这条评论已删除。");
  }).catch(function (e) {
    if (isAuthExpired(e)) { expireSession(); UI.deleteConfirmId = ""; }
    render();
    notice(cloudErrText(e, "delete"));
  });
}
function commentTimeLabel(ts) {
  if (!ts) return "";
  var d = new Date(ts), now = new Date();
  var diff = now.getTime() - ts;
  if (diff < 60000) return "刚刚";
  if (diff < 3600000) return Math.floor(diff / 60000) + " 分钟前";
  var hh = String(d.getHours()).padStart(2, "0");
  var mm = String(d.getMinutes()).padStart(2, "0");
  if (d.toDateString() === now.toDateString()) return "今天 " + hh + ":" + mm;
  return (d.getMonth() + 1) + "月" + d.getDate() + "日 " + hh + ":" + mm;
}
/* ---------- 站长后台：站长账号登录可见 ----------
   入口显示条件：已登录且（UID 001 或 ID 是站长 linluoshui527）。
   只认本机存的 UID 会出事：站长账号早期在本机存过旧 UID 004，
   云端已纠正为 001，本机没刷新就把入口藏了——所以认 ID 兜底，
   登录 / 打开设置 / 打开账号页时再向云端刷新 UID（见
   refreshUidFromCloud）。前端显示入口只是体验，真正的权限仍由
   云函数 community 服务端校验 token 与站长身份；失败如实提示。
   - adminUsers {username, token} -> {ok, users:[{username, uid, createdAt, avatar}]}
   - adminDeleteUser {username, token, targetUsername} -> {ok}
   - adminDeleteComment {username, token, commentId} -> {ok} */
function isAdmin() {
  return AUTH.status === "in" && !!AUTH.token &&
    (accountDisplayUid() === ADMIN_UID || isAdminUsername(AUTH.username));
}
/* 设置顶部 / 账号页的显眼站长入口：整块强调色，非站长不渲染 */
function adminEntryHTML() {
  if (!isAdmin()) return "";
  var uid = accountDisplayUid();
  return '<button type="button" aria-label="站长后台，查看全部注册用户和评论" ' +
    'data-action="nav" data-view="admin" ' +
    'style="margin-top:1rem;display:flex;width:100%;min-height:68px;align-items:center;gap:.875rem;' +
    'border-radius:1rem;padding:1rem 1.125rem;text-align:left;background:var(--accent);' +
    'color:var(--on-accent);box-shadow:0 6px 18px rgba(31,122,92,.28)">' +
    '<span style="display:flex;align-items:center;justify-content:center;width:44px;height:44px;' +
    'border-radius:999px;background:rgba(255,255,255,.18);flex-shrink:0">' + icon("gear", 22) + "</span>" +
    '<span style="min-width:0;flex:1">' +
    '<span style="display:block;font-size:1.125rem;font-weight:800;line-height:1.35">站长后台</span>' +
    '<span style="display:block;margin-top:.125rem;font-size:.875rem;line-height:1.55;opacity:.92">' +
    esc(AUTH.username) + (uid ? " · UID " + esc(uid) : " · 站长账号") +
    " · 全部注册用户与评论，点这里进入</span></span>" +
    icon("chevR", 20) + "</button>";
}
/* 把云端确认的 UID 写回本机登录态（清掉旧值），并把内存里自己
   旧评论盖的旧 UID 一并统一，再刷新当前页（主页/账号/设置/
   评论/后台共用同一个 UID，不再一处一个号） */
function applyCloudUid(uid) {
  var next = displayUidFor(AUTH.username, uid);
  if (!next || AUTH.status !== "in") return false;
  var changed = next !== normalizeUid(AUTH.uid);
  AUTH.uid = next;
  saveAccountSession(AUTH.username, AUTH.token, AUTH.uid, AUTH.avatar, AUTH.nickname);
  if (unifyCommentUid(AUTH.username, next)) changed = true;
  if (changed &&
      ["settings", "account", "admin", "home", "comments"].indexOf(UI.view) >= 0) {
    render();
  }
  return changed;
}
var uidRefreshPromise = null, uidRefreshAt = 0;
/* 向云端刷新自己的 UID，纠正本机旧值（如站长旧 UID 004）：
   站长账号走 adminUsers（账号表为准，顺带验证服务端站长权限）；
   其余情况用评论列表里自己最新评论带的 UID 补空缺。评论上的 UID
   是发评论时盖的章、可能是旧值，只补空缺，或把站长账号纠正回
   001，不拿它覆盖已有 UID。失败静默（入口靠 ID 兜底照样显示），
   登录过期则清登录态。20 秒内不重复刷，登录成功时 force 强刷。 */
function refreshUidFromCloud(force) {
  if (AUTH.status !== "in" || !AUTH.token) return Promise.resolve(false);
  if (uidRefreshPromise) return uidRefreshPromise;
  if (!force && Date.now() - uidRefreshAt < 20000) return Promise.resolve(false);
  uidRefreshAt = Date.now();
  var username = AUTH.username, token = AUTH.token;
  function stillSame() {
    return AUTH.status === "in" && AUTH.username === username && AUTH.token === token;
  }
  var viaAdmin = isAdmin()
    ? callCommunity({ action: "adminUsers", username: username, token: token })
        .then(function (res) {
          if (!stillSame()) return true;
          var users = Array.isArray(res.users) ? res.users : [];
          var me = null;
          users.forEach(function (u) {
            if (!u || String(u.username || "").toLowerCase() !==
                username.toLowerCase()) return;
            /* 同一账号云端若有多行，只认最新那一个 UID：
               站长认 001，其余以后出现的行为准 */
            if (!me || normalizeUid(u.uid) === ADMIN_UID) me = u;
          });
          if (me && normalizeUid(me.uid)) { applyCloudUid(me.uid); return true; }
          return false;
        })
    : Promise.resolve(false);
  uidRefreshPromise = viaAdmin.catch(function (e) {
    if (isAuthExpired(e) && stillSame()) { expireSession(); render(); return true; }
    return false;
  }).then(function (done) {
    if (done || !stillSame()) return done;
    /* 已有 UID 且不是站长账号时，评论上的旧章不作数，不必为此
       拉评论；登录返回的 UID 才是最新值 */
    if (normalizeUid(AUTH.uid) && !isAdminUsername(username)) return false;
    var ready = UI.commentsState === "ready"
      ? Promise.resolve() : loadComments();
    return ready.then(function () {
      if (!stillSame()) return false;
      var mine = UI.comments.filter(function (c) {
        return c.username === username && normalizeUid(c.uid);
      })[0];
      if (!mine) return false;
      var cloudUid = normalizeUid(mine.uid);
      if (!normalizeUid(AUTH.uid) ||
          (isAdminUsername(username) && cloudUid === "001")) {
        return applyCloudUid(cloudUid);
      }
      return false;
    });
  }).catch(function () { return false; })
    .then(function (r) { uidRefreshPromise = null; return r; });
  return uidRefreshPromise;
}
function adminState() {
  if (!UI.admin) {
    UI.admin = { state: "idle", error: "", users: [], tab: "users",
      confirmUser: "", confirmComment: "", busy: "" };
  }
  return UI.admin;
}
function loadAdmin() {
  var a = adminState();
  if (!isAdmin()) return;
  a.state = "loading"; a.error = "";
  render();
  loadComments();
  callCommunity({ action: "adminUsers", username: AUTH.username, token: AUTH.token })
    .then(function (res) {
      var list = Array.isArray(res.users) ? res.users : [];
      a.users = list.filter(function (u) { return u && u.username; }).map(function (u) {
        var created = u.createdAt;
        if (typeof created === "string") created = Date.parse(created) || 0;
        else if (created && typeof created === "object") {
          created = created.$date || (created.seconds || 0) * 1000 || 0;
        }
        return { username: String(u.username),
          uid: displayUidFor(u.username, u.uid),
          nickname: validNickname(u.nickname) ? String(u.nickname).trim() : "",
          createdAt: created || 0,
          avatar: validProfileAvatar(u.avatar) ? u.avatar : "" };
      });
      /* 同一账号只留一行：站长留 UID 001 那行，其余留注册最新行，
         免得后台列表里一个人挂两个 UID */
      var byName = {};
      a.users.forEach(function (u) {
        var key = u.username.trim().toLowerCase();
        var prev = byName[key];
        if (!prev || u.uid === ADMIN_UID && isAdminUsername(u.username) ||
            (u.createdAt || 0) > (prev.createdAt || 0)) byName[key] = u;
      });
      a.users = Object.keys(byName).map(function (k) { return byName[k]; })
        .sort(function (x, y) {
          return (parseInt(x.uid, 10) || 9999) - (parseInt(y.uid, 10) || 9999);
        });
      a.users.forEach(function (u) {
        if (u.username.toLowerCase() === AUTH.username.toLowerCase()) {
          applyCloudUid(u.uid);
          /* 云端昵称核对回本机（本机有未同步的新昵称时不盖） */
          if (u.createdAt > 0 && (!AUTH.joinedAt || u.createdAt < AUTH.joinedAt)) {
            AUTH.joinedAt = u.createdAt;
            saveAccountSession(AUTH.username, AUTH.token, AUTH.uid,
              AUTH.avatar, AUTH.nickname, AUTH.joinedAt);
          }
          if (u.nickname && !localNicknameEntry(AUTH.username).pending &&
              u.nickname !== AUTH.nickname) {
            AUTH.nickname = u.nickname;
            UI.nicknameDraft = u.nickname;
            saveLocalNickname(AUTH.username, u.nickname,
              localNicknameEntry(AUTH.username).changes, false);
            saveAccountSession(AUTH.username, AUTH.token, AUTH.uid,
              AUTH.avatar, AUTH.nickname);
          }
        }
      });
      a.state = "ready";
      render();
    }).catch(function (e) {
      a.state = "error";
      a.error = cloudErrText(e, "admin");
      if (isAuthExpired(e)) expireSession();
      render();
    });
}
function adminDeleteUser(targetUsername) {
  var a = adminState();
  if (!isAdmin() || a.busy) return;
  a.busy = "user:" + targetUsername;
  render();
  callCommunity({
    action: "adminDeleteUser",
    username: AUTH.username, token: AUTH.token, targetUsername: targetUsername
  }).then(function () {
    a.users = a.users.filter(function (u) { return u.username !== targetUsername; });
    a.confirmUser = "";
    a.busy = "";
    syncUsersFromComments();
    render();
    notice("用户 " + targetUsername + " 已删除。");
  }).catch(function (e) {
    a.busy = "";
    if (isAuthExpired(e)) expireSession();
    render();
    notice(cloudErrText(e, "admin"));
  });
}
function adminDeleteComment(commentId) {
  var a = adminState();
  if (!isAdmin() || a.busy) return;
  a.busy = "comment:" + commentId;
  render();
  callCommunity({
    action: "adminDeleteComment",
    username: AUTH.username, token: AUTH.token, commentId: commentId
  }).then(function () {
    UI.comments = UI.comments.filter(function (d) { return d._id !== commentId; });
    UI.commentLikes = UI.commentLikes.filter(function (d) {
      return d.targetId !== commentId;
    });
    a.confirmComment = "";
    a.busy = "";
    syncUsersFromComments();
    render();
    notice("这条评论已删除。");
  }).catch(function (e) {
    a.busy = "";
    if (isAuthExpired(e)) expireSession();
    render();
    notice(cloudErrText(e, "admin"));
  });
}
function adminDateLabel(ts) {
  if (!ts) return "注册时间未知";
  var d = new Date(ts);
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" +
    String(d.getDate()).padStart(2, "0") + " " +
    String(d.getHours()).padStart(2, "0") + ":" +
    String(d.getMinutes()).padStart(2, "0") + " 注册";
}
function adminHTML() {
  if (!isAdmin()) {
    return '<p class="small muted" style="margin-top:1rem;line-height:1.7">' +
      "站长后台只有站长账号（UID 001 或 ID linluoshui527）登录后才能进。</p>" +
      '<button type="button" class="menu-row" data-action="nav" data-view="account">' +
      icon("user", 20) + '<span class="grow">去个人主页登录</span>' + icon("chevR", 18) + "</button>";
  }
  var a = adminState();
  var html = '<p class="small muted" style="margin:.25rem 0 0;line-height:1.7">' +
    "你以站长身份（" + esc(AUTH.username) +
    (accountDisplayUid() ? " · UID " + esc(accountDisplayUid()) : "") +
    "）查看全部注册用户和评论。" +
    "删用户会删掉他的账号，删评论立刻生效，操作前会再确认一次。</p>" +
    '<div style="display:flex;gap:.625rem;flex-wrap:wrap;margin-top:1rem" role="group" aria-label="站长后台切换">' +
    [["users", "全部用户" + (a.state === "ready" ? " · " + a.users.length : "")],
     ["comments", "全部评论" + (UI.commentsState === "ready" ? " · " + UI.comments.length : "")]]
      .map(function (o) {
        return '<button type="button" class="chip' + (a.tab === o[0] ? " on" : "") +
          '" aria-pressed="' + (a.tab === o[0]) + '" data-action="admin-tab" data-tab="' +
          o[0] + '">' + o[1] + "</button>";
      }).join("") +
    '<button type="button" class="chip" data-action="admin-refresh">刷新</button></div>';
  if (a.tab === "users") {
    if (a.state === "loading" || a.state === "idle") {
      html += '<p class="muted" style="margin-top:1.5rem">正在从云端拉用户列表…</p>';
    } else if (a.state === "error") {
      html += '<div class="glass" style="border-radius:1rem;padding:1rem 1.25rem;margin-top:1rem">' +
        '<p style="margin:0;line-height:1.7">用户列表没拉下来：' + esc(a.error) + "</p>" +
        '<p class="small muted" style="margin:.5rem 0 0;line-height:1.7">' +
        "如果云函数还没更新站长动作（adminUsers），这里会一直失败，更新部署后点刷新即可。</p>" +
        '<button type="button" class="pill pill-accent" style="margin-top:.875rem" data-action="admin-refresh">再试一次</button></div>';
    } else if (!a.users.length) {
      html += '<p class="muted" style="margin-top:1.5rem">云端还没有注册用户。</p>';
    } else {
      html += a.users.map(function (u) {
        var me = u.username === AUTH.username;
        var commentCount = UI.comments.filter(function (c) {
          return c.username === u.username;
        }).length;
        var confirm = a.confirmUser === u.username;
        return '<div class="glass dict-wrong" style="align-items:flex-start">' +
          profileAvatarHTML(u.username, u.avatar, me, u.nickname) +
          '<span style="flex:1;min-width:0">' +
          '<span style="display:block;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' +
          esc(displayNameFor(u.username, u.nickname)) +
          (u.nickname ? ' <span class="small muted" style="font-weight:400">登录 ID ' + esc(u.username) + "</span>" : "") +
          (displayUidFor(u.username, u.uid) ? ' <span class="uid-badge">UID ' + esc(displayUidFor(u.username, u.uid)) + "</span>" : "") +
          (me ? "（我 · 站长）" : "") + "</span>" +
          '<span class="small muted" style="display:block;margin-top:.25rem;line-height:1.6">' +
          esc(adminDateLabel(u.createdAt)) + " · 评论 " + commentCount + " 条</span>" +
          (confirm
            ? '<span style="display:flex;gap:.5rem;flex-wrap:wrap;margin-top:.625rem">' +
              '<button type="button" class="pill" style="background:var(--danger);color:#fff" ' +
              'aria-label="确认删除用户 ' + esc(u.username) + '" data-action="admin-delete-user" data-user="' +
              esc(u.username) + '"' + (a.busy ? " disabled" : "") + ">" +
              (a.busy === "user:" + u.username ? "删除中…" : "确认删除这个用户") + "</button>" +
              '<button type="button" class="pill pill-glass" data-action="admin-cancel">取消</button></span>'
            : "") +
          "</span>" +
          (!me && !confirm
            ? '<button type="button" class="bgm-del" aria-label="删除用户 ' + esc(u.username) +
              '" data-action="admin-delete-user-ask" data-user="' + esc(u.username) + '">' +
              icon("trash", 18) + "</button>"
            : "") +
          "</div>";
      }).join("");
    }
  } else {
    if (UI.commentsState === "loading" || UI.commentsState === "idle") {
      html += '<p class="muted" style="margin-top:1.5rem">正在拉全部评论…</p>';
    } else if (UI.commentsState === "error") {
      html += '<div class="glass" style="border-radius:1rem;padding:1rem 1.25rem;margin-top:1rem">' +
        '<p style="margin:0;line-height:1.7">评论没拉下来：' + esc(UI.commentsError || "连不上云端") + "</p>" +
        '<button type="button" class="pill pill-accent" style="margin-top:.875rem" data-action="admin-refresh">再试一次</button></div>';
    } else if (!UI.comments.length) {
      html += '<p class="muted" style="margin-top:1.5rem">还没有评论。</p>';
    } else {
      html += UI.comments.map(function (c) {
        var confirm = a.confirmComment === c._id;
        return '<div class="glass dict-wrong" style="align-items:flex-start">' +
          profileAvatarHTML(c.username, c.avatar, c.username === AUTH.username, c.nickname) +
          '<span style="flex:1;min-width:0">' +
          '<span style="display:block;font-weight:700">' + esc(displayNameFor(c.username, c.nickname)) +
          (c.nickname ? ' <span class="small muted" style="font-weight:400">登录 ID ' + esc(c.username) + "</span>" : "") +
          (displayUidFor(c.username, c.uid) ? ' <span class="uid-badge">UID ' + esc(displayUidFor(c.username, c.uid)) + "</span>" : "") +
          '<span class="small muted" style="margin-left:.5rem;font-weight:400">' +
          esc(commentTimeLabel(c.createdAt)) +
          (c.replyToUser ? " · 回复 " + esc(c.replyToUser) : "") + "</span></span>" +
          '<span style="display:block;margin-top:.375rem;line-height:1.65;word-break:break-word">' +
          esc(c.content || "") + "</span>" +
          (confirm
            ? '<span style="display:flex;gap:.5rem;flex-wrap:wrap;margin-top:.625rem">' +
              '<button type="button" class="pill" style="background:var(--danger);color:#fff" ' +
              'aria-label="确认删除这条评论" data-action="admin-delete-comment" data-id="' +
              esc(c._id) + '"' + (a.busy ? " disabled" : "") + ">" +
              (a.busy === "comment:" + c._id ? "删除中…" : "确认删除这条评论") + "</button>" +
              '<button type="button" class="pill pill-glass" data-action="admin-cancel">取消</button></span>'
            : "") +
          "</span>" +
          (!confirm
            ? '<button type="button" class="bgm-del" aria-label="删除 ' + esc(displayNameFor(c.username, c.nickname)) +
              ' 的这条评论" data-action="admin-delete-comment-ask" data-id="' + esc(c._id) + '">' +
              icon("trash", 18) + "</button>"
            : "") +
          "</div>";
      }).join("");
    }
  }
  return html + '<div style="height:1rem"></div>';
}
function usersSectionHTML() {
  var body;
  if (UI.usersState === "ready" && UI.usersList.length) {
    body = '<div class="user-chips">' + UI.usersList.map(function (u) {
      var me = AUTH.status === "in" && u.username === AUTH.username;
      return '<span class="user-chip">' + profileAvatarHTML(u.username, u.avatar, me, u.nickname) +
        esc(displayNameFor(u.username, u.nickname)) +
        (displayUidFor(u.username, u.uid) ? '<span class="cmt-uid">· UID ' + esc(displayUidFor(u.username, u.uid)) + "</span>" : "") +
        (me ? "（我）" : "") + "</span>";
    }).join("") + "</div>";
  } else if (UI.usersState === "error") {
    body = '<p class="small muted" style="margin:.5rem 0 0;line-height:1.6">同学列表没加载出来，联网后点「刷新」再试。</p>';
  } else if (UI.usersState === "ready") {
    body = '<p class="small muted" style="margin:.5rem 0 0;line-height:1.6">还没有人评论，来发表第一条吧。</p>';
  } else {
    body = '<p class="small muted" style="margin:.5rem 0 0">正在加载同学列表…</p>';
  }
  return '<section style="margin-top:1.75rem"><h2 class="set-h">评论过的同学' +
    (UI.usersState === "ready" ? " · " + UI.usersList.length + " 人" : "") + "</h2>" + body + "</section>";
}
function commentItemHTML(c, isReply) {
  var me = AUTH.status === "in" && c.username === AUTH.username;
  var likes = UI.commentLikes.filter(function (d) { return d.targetId === c._id; });
  var liked = AUTH.status === "in" && likes.some(function (d) {
    return d.username === AUTH.username;
  });
  var confirming = UI.deleteConfirmId === c._id;
  return '<article class="cmt-item' + (isReply ? " reply" : "") + '">' +
    '<div class="cmt-head">' + profileAvatarHTML(c.username, c.avatar, me, c.nickname) +
    '<span class="cmt-name">' + esc(displayNameFor(c.username, c.nickname) || "未知用户") + "</span>" +
    (displayUidFor(c.username, c.uid) ? '<span class="cmt-uid">· UID ' + esc(displayUidFor(c.username, c.uid)) + "</span>" : "") +
    (me ? '<span class="cmt-me-badge">我</span>' : "") +
    '<span class="cmt-time">' + esc(commentTimeLabel(c.createdAt)) + "</span></div>" +
    (c.replyToUser
      ? '<p class="small muted" style="margin:.5rem 0 0">回复 @' + esc(displayNameFor(c.replyToUser, c.replyToNickname)) + "</p>"
      : "") +
    '<p class="cmt-body">' + esc(c.content) + "</p>" +
    '<div class="cmt-actions">' +
    '<button type="button" class="cmt-act' + (liked ? " liked" : "") +
    '" aria-label="' + (liked ? "取消点赞" : "点赞") + "，" + esc(displayNameFor(c.username, c.nickname)) + " 的评论，已有 " + likes.length + ' 个赞" aria-pressed="' + liked +
    '" data-action="comment-like" data-id="' + esc(c._id) + '"' +
    (UI.likeBusyId === c._id ? " disabled" : "") + ">" +
    icon("heart", 17, liked) + (likes.length ? likes.length : "赞") + "</button>" +
    '<button type="button" class="cmt-act" aria-label="回复 ' + esc(displayNameFor(c.username, c.nickname)) +
    '" data-action="comment-reply" data-id="' + esc(c._id) + '" data-user="' + esc(c.username) +
    '" data-nick="' + esc(validNickname(c.nickname) ? String(c.nickname).trim() : "") + '">' +
    icon("message", 16) + "回复</button>" +
    (me
      ? (confirming
        ? '<button type="button" class="cmt-act confirm" aria-label="确定删除这条评论" data-action="comment-delete" data-id="' +
          esc(c._id) + '">确定删除</button>' +
          '<button type="button" class="cmt-act" aria-label="取消删除" data-action="comment-delete-cancel">取消</button>'
        : '<button type="button" class="cmt-act danger" aria-label="删除我这条评论" data-action="comment-delete-ask" data-id="' +
          esc(c._id) + '">' + icon("trash", 16) + "删除</button>")
      : "") +
    "</div></article>";
}
function commentsHTML() {
  var loggedIn = AUTH.status === "in";
  var html = '<p class="small muted" style="margin-top:.75rem;line-height:1.6">' +
    "大家对《洛水韩语》的评价都在这里，登录后就能发言、回复和点赞。学习不用登录。</p>";
  html += '<div class="cmt-user-strip">' +
    (loggedIn ? profileAvatarHTML(AUTH.username, AUTH.avatar, true, AUTH.nickname)
              : '<span class="cmt-ava">' + icon("user", 20) + "</span>") +
    '<span style="flex:1;min-width:0"><span style="display:block;font-weight:700">' +
    (loggedIn ? esc(accountDisplayName()) + (accountDisplayUid() ? ' <span class="uid-badge">UID ' + esc(accountDisplayUid()) + "</span>" : "") : "还没登录") + "</span>" +
    '<span class="small muted" style="display:block;margin-top:.125rem">' +
    (loggedIn ? "以这个昵称发言，大家都能看到；点头像进个人主页改昵称" : "登录后就能发表评论") + "</span></span>" +
    (loggedIn
      ? '<button type="button" class="small muted" style="display:flex;align-items:center;gap:4px;flex-shrink:0" aria-label="查看个人主页" data-action="nav" data-view="account">个人主页' + icon("chevR", 16) + "</button>"
      : '<button type="button" class="pill pill-accent" style="flex-shrink:0" aria-label="登录或注册账号" data-action="nav" data-view="account">登录 / 注册</button>') +
    "</div>";
  if (loggedIn) {
    html += '<div class="cmt-composer">' +
      (UI.replyTo
        ? '<div class="cmt-reply-banner"><span>回复 @' + esc(displayNameFor(UI.replyTo.username, UI.replyTo.nickname)) + "</span>" +
          '<button type="button" aria-label="取消回复" data-action="comment-reply-cancel" style="display:flex;padding:.25rem">' +
          icon("x", 18) + "</button></div>"
        : "") +
      '<label for="comment-input" style="position:absolute;left:-9999px">写评论</label>' +
      '<textarea id="comment-input" maxlength="500" placeholder="' +
      (UI.replyTo ? "回复 @" + esc(displayNameFor(UI.replyTo.username, UI.replyTo.nickname)) + "…" : "说说你的使用感受、想要的功能，或者给其他同学打个气…") +
      '">' + esc(UI.commentDraft) + "</textarea>" +
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:.75rem;margin-top:.5rem">' +
      '<span class="small muted" id="comment-count">' + UI.commentDraft.length + " / 500</span>" +
      '<button type="button" class="cmt-post-btn" id="comment-post-btn" aria-label="发表评论" data-action="comment-post"' +
      (UI.commentBusy || !UI.commentDraft.trim() ? " disabled" : "") + ">" +
      icon("send", 16) + (UI.commentBusy ? "发表中…" : UI.replyTo ? "回复" : "发表评论") +
      "</button></div></div>";
  }
  html += usersSectionHTML();
  html += '<section style="margin-top:1.75rem;padding-bottom:1rem">' +
    '<div style="display:flex;align-items:center;justify-content:space-between;gap:.75rem">' +
    '<h2 class="set-h">全部评论' +
    (UI.commentsState === "ready" ? " · " + UI.comments.length + " 条" : "") + "</h2>" +
    '<button type="button" class="cmt-act" aria-label="刷新评论" data-action="comments-refresh">' +
    icon("refresh", 16) + "刷新</button></div>";
  if (UI.commentsState === "loading" || UI.commentsState === "idle") {
    html += '<div class="cmt-empty">正在加载评论…</div>';
  } else if (UI.commentsState === "error") {
    html += '<div class="cmt-empty">' + esc(UI.commentsError || "评论加载失败。") +
      '<br><button type="button" class="pill pill-accent" style="margin-top:1rem" aria-label="重新加载评论" data-action="comments-refresh">重新加载</button></div>';
  } else if (!UI.comments.length) {
    html += '<div class="cmt-empty">还没有评论。<br>' +
      (loggedIn ? "来发表第一条吧。" : "登录后发表第一条评论吧。") + "</div>";
  } else {
    var byId = {};
    UI.comments.forEach(function (c) { byId[c._id] = c; });
    var tops = UI.comments.filter(function (c) {
      return !c.replyTo || !byId[c.replyTo];
    });
    html += tops.map(function (c) {
      var replies = UI.comments.filter(function (r) {
        return r.replyTo === c._id;
      }).sort(function (a, b) { return (a.createdAt || 0) - (b.createdAt || 0); });
      return commentItemHTML(c, false) +
        replies.map(function (r) { return commentItemHTML(r, true); }).join("");
    }).join("");
  }
  html += "</section>";
  return html;
}
/* ---------- 个人主页：学习记录 ----------
   时长来自 DB.studyDays[日期].seconds（学习/复习/听写界面前台
   停留秒数，tickStudyClock 每 5 秒落盘）；连续天数与签到日历
   共用 streakDays。旧日期只有词数、没计时时如实写「未计时」，
   不把没记录的时长编成 0 分钟假装没学。 */
function studyDaySeconds(day) {
  var n = day ? Number(day.seconds) : 0;
  return isFinite(n) && n > 0 ? Math.floor(n) : 0;
}
function studyDayWords(day) {
  if (!day) return 0;
  return Math.max(0, day.newCount | 0) + Math.max(0, day.reviewCount | 0);
}
function formatStudyDuration(seconds, words) {
  var sec = Math.max(0, Math.floor(seconds || 0));
  if (!sec) return words > 0 ? "未计时" : "0分钟";
  if (sec < 60) return sec + "秒";
  var mins = Math.floor(sec / 60);
  if (mins < 60) return mins + "分钟";
  var rest = mins % 60;
  return Math.floor(mins / 60) + "小时" + (rest ? rest + "分钟" : "");
}
function profileStatsHTML() {
  var today = todayStr();
  var todayDay = DB.studyDays[today] || {};
  var todaySec = studyDaySeconds(todayDay);
  var todayWords = studyDayWords(todayDay);
  var streak = streakDays(DB.studyDays);
  var totalDays = Object.keys(DB.studyDays).length;
  var learned = homeStats().learned;
  var week = [];
  var maxSec = 0;
  for (var i = 6; i >= 0; i--) {
    var dayStr = todayStr(-i);
    var day = DB.studyDays[dayStr] || {};
    var sec = studyDaySeconds(day);
    if (sec > maxSec) maxSec = sec;
    week.push({ dayStr: dayStr, sec: sec, words: studyDayWords(day), isToday: i === 0 });
  }
  var weekRows = week.map(function (d) {
    var p = d.dayStr.split("-").map(Number);
    var dt = new Date(p[0], p[1] - 1, p[2]);
    var label = d.isToday ? "今天"
      : (p[1] + "/" + p[2] + " 周" + "日一二三四五六".charAt(dt.getDay()));
    var pct = maxSec > 0 ? Math.max(d.sec > 0 ? 4 : 0, Math.round(d.sec / maxSec * 100)) : 0;
    return '<div class="week-row' + (d.isToday ? " today" : "") + '">' +
      '<span class="day">' + esc(label) + "</span>" +
      '<span class="week-bar" aria-hidden="true"><i style="width:' + pct + '%"></i></span>' +
      '<span class="dur">' + esc(formatStudyDuration(d.sec, d.words)) +
      "<small>" + (d.words > 0 ? d.words + " 个词" : "还没学") + "</small></span></div>";
  }).join("");
  return '<section style="margin-top:1.75rem" aria-label="学习记录">' +
    '<h2 class="set-h">学习记录</h2>' +
    '<div class="profile-stats">' +
    '<div class="profile-stat hot"><b>' + esc(formatStudyDuration(todaySec, todayWords)) +
    "</b><span>今日学习时长</span></div>" +
    '<div class="profile-stat hot"><b>' + streak +
    '<span class="unit"> 天</span></b><span>连续坚持</span></div>' +
    '<div class="profile-stat"><b>' + totalDays +
    '<span class="unit"> 天</span></b><span>累计学习天数</span></div>' +
    '<div class="profile-stat"><b>' + todayWords +
    '<span class="unit"> 个</span></b><span>今日学/复习词数</span></div>' +
    "</div>" +
    '<div class="week-list" aria-label="最近7天每天学习时长">' + weekRows + "</div>" +
    '<p class="small muted" style="margin:.625rem 0 0;line-height:1.6">' +
    "时长按在学习、复习、听写界面实际停留的时间算，离开或切到后台不计；" +
    "已学 " + learned + "/" + WORDS.length + " 个词。完成当日学习或点签到，连续天数就往上加一天。</p>" +
    "</section>";
}
/* ---------- 个人主页：荣誉展板 ----------
   加入本站天数：优先账号注册时间（云端 createdAt，登录/注册/
   站长后台核对时存进本机）；云端还没返回时，用本机最早一条
   学习记录的日期；再没有就用本机首次打开本站的时间（第一次
   打开荣誉展板时记下，之后一直按这个算）。三者取最早的那个，
   并在展板上如实标注按什么算，不编加入日期。
   荣誉徽章按真实记录点亮：连续天数 / 累计天数 / 已学词数 /
   累计学习时长，没拿到的显示当前进度。 */
function firstSeenAt() {
  try {
    var raw = Number(localStorage.getItem(FIRST_SEEN_KEY));
    if (raw > 0) return raw;
    var now = Date.now();
    localStorage.setItem(FIRST_SEEN_KEY, String(now));
    return now;
  } catch (e) { return Date.now(); }
}
function joinedInfo() {
  var candidates = [];
  if (AUTH.status === "in" && AUTH.joinedAt > 0) {
    candidates.push({ ts: AUTH.joinedAt, source: "按账号注册时间算" });
  }
  var days = Object.keys(DB.studyDays).filter(function (d) {
    return /^\d{4}-\d{2}-\d{2}$/.test(d);
  }).sort();
  if (days.length) {
    var p = days[0].split("-").map(Number);
    candidates.push({ ts: new Date(p[0], p[1] - 1, p[2]).getTime(),
      source: "按本机最早学习记录算" });
  }
  candidates.push({ ts: firstSeenAt(), source: "按本机首次打开本站算" });
  candidates.sort(function (a, b) { return a.ts - b.ts; });
  var joined = new Date(candidates[0].ts);
  var start = new Date(joined.getFullYear(), joined.getMonth(), joined.getDate());
  var now = new Date();
  var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  var diff = Math.round((today.getTime() - start.getTime()) / 86400000);
  return {
    days: Math.max(1, diff + 1),
    dateLabel: joined.getFullYear() + "年" + (joined.getMonth() + 1) +
      "月" + joined.getDate() + "日",
    source: candidates[0].source
  };
}
function honorBoardHTML() {
  var joined = joinedInfo();
  var streak = streakDays(DB.studyDays);
  var totalDays = Object.keys(DB.studyDays).length;
  var learned = homeStats().learned;
  var totalSec = Object.keys(DB.studyDays).reduce(function (sum, d) {
    return sum + studyDaySeconds(DB.studyDays[d]);
  }, 0);
  var honors = [
    { icon: "flame", name: "连续坚持 3 天", cur: streak, target: 3, unit: "天" },
    { icon: "flame", name: "连续坚持 7 天", cur: streak, target: 7, unit: "天" },
    { icon: "flame", name: "连续坚持 30 天", cur: streak, target: 30, unit: "天" },
    { icon: "calendar", name: "累计学习 30 天", cur: totalDays, target: 30, unit: "天" },
    { icon: "book", name: "已学 50 个词", cur: learned, target: 50, unit: "词" },
    { icon: "book", name: "已学 200 个词", cur: learned, target: 200, unit: "词" },
    { icon: "trophy", name: "学完整本书", cur: learned, target: WORDS.length, unit: "词" },
    { icon: "star", name: "累计学习 10 小时", cur: Math.floor(totalSec / 3600), target: 10, unit: "小时" }
  ];
  var earned = honors.filter(function (h) { return h.cur >= h.target; }).length;
  var badges = honors.map(function (h) {
    var on = h.cur >= h.target;
    return '<div class="honor-badge' + (on ? " on" : "") + '">' +
      '<span class="ic">' + icon(h.icon, 20, on && h.icon === "star") + "</span>" +
      "<b>" + esc(h.name) + "</b>" +
      "<span>" + (on ? "已获得" : "还差 " + (h.target - h.cur) + " " + h.unit +
        "（" + h.cur + "/" + h.target + "）") + "</span></div>";
  }).join("");
  return '<section style="margin-top:1.75rem" aria-label="荣誉展板">' +
    '<h2 class="set-h">荣誉展板</h2>' +
    '<div class="honor-board">' +
    '<div class="honor-head">' +
    '<span class="honor-cup">' + icon("trophy", 28) + "</span>" +
    '<span class="honor-days"><b>' + joined.days +
    '<span class="unit"> 天</span></b>' +
    "<span>加入本站 " + joined.days + " 天 · " + esc(joined.dateLabel) +
    " 加入（" + esc(joined.source) + "）· 已获得 " + earned + "/" +
    honors.length + " 个荣誉</span></span></div>" +
    '<div class="honor-grid">' + badges + "</div>" +
    "</div></section>";
}
function nicknameSectionHTML() {
  var current = accountNicknameValue(AUTH.username, AUTH.nickname);
  var q = nicknameQuota(AUTH.username);
  var pending = localNicknameEntry(AUTH.username).pending;
  var syncNote = UI.nicknameSync === "syncing" ? "昵称同步到云端中…"
    : pending || UI.nicknameSync === "local"
      ? "昵称已保存在本机，云端还没同步上：联网后点「同步昵称」再试一次。"
    : current ? "首页和评论区显示的是昵称，登录 ID 不对外显示。"
    : "还没起昵称：起好后首页和评论区显示昵称，登录 ID 只用来登录。";
  var quotaNote = current
    ? (q.left > 0
        ? "最近 7 天还能改 " + q.left + " 次（最多改 " + NICKNAME_MAX_CHANGES + " 次）。"
        : "最近 7 天已改满 " + NICKNAME_MAX_CHANGES + " 次，要等到 " +
          nicknameDateLabel(q.nextAt) + " 之后才能再改。")
    : "第一次设置不算次数，之后最近 7 天最多改 " + NICKNAME_MAX_CHANGES + " 次。";
  return '<section style="margin-top:1.75rem" aria-label="昵称">' +
    '<h2 class="set-h">昵称</h2>' +
    '<div class="nickname-card">' +
    '<p style="margin:0;line-height:1.6">当前昵称：<strong>' +
    esc(current || "还没设置") + "</strong></p>" +
    '<form id="nickname-form" class="nickname-form" novalidate>' +
    '<label for="nickname-input" style="position:absolute;left:-9999px">新昵称</label>' +
    '<input id="nickname-input" name="nickname" maxlength="' + NICKNAME_MAX_LEN +
    '" autocomplete="nickname" autocapitalize="off" autocorrect="off" spellcheck="false" ' +
    'placeholder="起个昵称，1–' + NICKNAME_MAX_LEN + ' 个字" value="' +
    esc(UI.nicknameDraft) + '" />' +
    '<button type="submit" class="nickname-save" aria-label="' +
    (current ? "保存新昵称" : "设置昵称") + '"' +
    (UI.nicknameBusy || (current && q.left <= 0) ? " disabled" : "") + ">" +
    (UI.nicknameBusy ? "保存中…" : current ? "改昵称" : "设置昵称") +
    "</button></form>" +
    (UI.nicknameError
      ? '<p class="auth-error" role="alert">' + esc(UI.nicknameError) + "</p>" : "") +
    '<div class="nickname-meta"><span class="left">' + esc(quotaNote) + "</span>" +
    "<span>" + esc(syncNote) + "</span>" +
    (pending && current
      ? '<button type="button" class="nickname-sync" aria-label="把昵称同步到云端" ' +
        'data-action="profile-nickname-resync">同步昵称</button>' : "") +
    "</div></div></section>";
}
function accountHTML() {
  if (AUTH.status === "in") {
    var myAvatar = equippedAvatar();
    var myProfile = accountAvatarValue(AUTH.username, AUTH.avatar);
    var myProfileSrc = profileAvatarSrc(myProfile);
    var isUpload = !!myProfile && myProfile.indexOf("preset:") !== 0;
    var syncNote = UI.avatarSync === "syncing" ? "头像同步到云端中…"
      : UI.avatarSync === "local" ? "头像已保存在本机，云端还没同步上：联网后点当前头像再试一次。"
      : myProfile ? "头像会显示在首页、个人主页和评论区，大家都能看到。"
      : "还没设头像，选一个我们做的，或者上传你自己的照片。";
    var html = '<div class="profile-card">' +
      '<button type="button" class="profile-ava-btn" aria-label="' +
      (myProfile ? "当前头像，点这里重新同步到云端" : "还没设头像，在下方选一个") +
      '" data-action="profile-avatar-resync">' +
      (myProfileSrc
        ? '<img class="profile-ava" src="' + esc(myProfileSrc) + '" alt="" decoding="async" />'
        : '<span class="profile-ava profile-ava-fallback">' + esc(accountDisplayName().charAt(0) || "?") + "</span>") +
      '<span class="ava-cam">' + icon("image", 13) + "</span></button>" +
      '<span style="min-width:0;flex:1"><span style="display:block;font-size:1.375rem;font-weight:800;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' +
      esc(accountNicknameValue(AUTH.username, AUTH.nickname) || "还没起昵称") +
      (accountDisplayUid() ? ' <span class="uid-badge">UID ' + esc(accountDisplayUid()) + "</span>" : "") + "</span>" +
      '<span class="small muted" style="display:block;margin-top:.25rem;line-height:1.55">' +
      "登录 ID：" + esc(AUTH.username) + "（只用来登录，不对外显示）· 已登录，换手机用 ID + 密码登录还是你</span></span></div>";
    html += adminEntryHTML();
    html += profileStatsHTML();
    html += honorBoardHTML();
    html += nicknameSectionHTML();
    html += '<section style="margin-top:1.75rem"><h2 class="set-h">我的头像</h2>' +
      '<p class="small muted" style="margin:.375rem 0 0;line-height:1.6">' + esc(syncNote) + "</p>" +
      '<div class="ava-picker" role="group" aria-label="选择头像">' +
      PROFILE_AVATARS.map(function (a) {
        var on = myProfile === "preset:" + a.id;
        return '<button type="button" class="ava-choice' + (on ? " on" : "") +
          '" aria-label="用头像「' + esc(a.name) + '」" aria-pressed="' + on +
          '" data-action="profile-avatar-pick" data-id="' + a.id + '">' +
          '<img src="' + esc(a.src) + '" alt="" decoding="async" />' +
          (on ? '<span class="ava-check">' + icon("check", 12) + "</span>" : "") + "</button>";
      }).join("") +
      '<button type="button" class="ava-upload' + (isUpload ? " on" : "") +
      '" aria-label="上传自己的头像照片" data-action="profile-avatar-upload">' +
      icon("upload", 20) + (UI.avatarUploading ? "处理中" : "上传") + "</button>" +
      "</div>" +
      '<p class="small muted" style="margin:.625rem 0 0;line-height:1.6">' +
      "上传的照片会自动裁成方形（和 QQ、微信头像一样），圆形显示；建议用脸在中间的照片。</p>" +
      '<input type="file" id="profile-avatar-file" accept="image/*" style="display:none" aria-label="选择头像图片" />' +
      "</section>";
    html += '<button type="button" class="menu-row" aria-label="去评论区发言" data-action="nav" data-view="comments">' +
      icon("message", 20) + '<span class="grow">评论区<span class="sub">看大家的评价，以昵称「' + esc(accountDisplayName()) + "」发言</span></span>" +
      icon("chevR", 18) + "</button>";
    html += '<button type="button" class="menu-row" aria-label="去设置换虚拟形象" data-action="nav" data-view="settings">' +
      icon("user", 20) + '<span class="grow">我的形象与设置<span class="sub">' +
      (myAvatar ? "当前形象 " + esc(myAvatar.name) : "还没选形象，前 4 个基础形象首次免费") +
      "</span></span>" + icon("chevR", 18) + "</button>";
    html += usersSectionHTML();
    html += '<button type="button" class="menu-row" aria-label="退出登录" data-action="auth-logout" ' +
      'style="color:var(--danger);justify-content:center;margin-top:2rem">退出登录</button>' +
      '<p class="small muted" style="margin:.75rem 0 1rem;line-height:1.6;text-align:center">' +
      "退出后学习进度还在本机；评论区可以继续看，发言需要重新登录。</p>";
    return html;
  }
  var mode = UI.authMode;
  var f = UI.authForm;
  var guestAvatar = equippedAvatar();
  var html = '<div class="profile-card">' +
    (guestAvatar
      ? '<img class="profile-ava" src="' + esc(guestAvatar.src) + '" alt="" decoding="async" />'
      : '<span class="profile-ava profile-ava-fallback">한</span>') +
    '<span style="min-width:0;flex:1">' +
    '<span style="display:block;font-size:1.375rem;font-weight:800">还没登录</span>' +
    '<span class="small muted" style="display:block;margin-top:.25rem;line-height:1.55">' +
    "学习记录先记在这台设备上；登录后能在个人主页起昵称、换头像，评论区显示昵称。</span></span></div>";
  html += profileStatsHTML();
  html += honorBoardHTML();
  html += '<p class="small muted" style="margin-top:1.75rem;line-height:1.6">' +
    "注册一个 ID（只用来登录），登录后在个人主页起昵称、选头像（我们做了六个，也可以上传照片），就能在评论区以昵称发言。只填 ID 和密码，不用邮箱；账号记在云端，安卓、iPhone、网页共用。学习不用登录。</p>";
  html += '<div class="auth-card">' +
    '<div class="auth-tabs" role="group" aria-label="登录或注册">' +
    '<button type="button" class="' + (mode === "login" ? "on" : "") +
    '" aria-pressed="' + (mode === "login") + '" data-action="auth-mode" data-mode="login">登录</button>' +
    '<button type="button" class="' + (mode === "register" ? "on" : "") +
    '" aria-pressed="' + (mode === "register") + '" data-action="auth-mode" data-mode="register">注册新 ID</button></div>' +
    '<form id="auth-form" novalidate>' +
    '<div class="auth-field"><label for="auth-id">' +
    (mode === "login" ? "你的 ID" : "起个 ID") + "</label>" +
    '<input id="auth-id" name="username" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" ' +
    'placeholder="' + (mode === "login" ? "输入你的 ID" : "例如 luoshui_01") + '" value="' + esc(f.id) + '" />' +
    (mode === "register"
      ? '<p class="hint">5–24 位，以字母开头，可含数字、下划线或连字符。这个 ID 只用来登录、不对外显示；注册后在个人主页起昵称，大家看到的是昵称。还会按顺序发一个 UID 编号（002、003…），和昵称一起显示。</p>'
      : "") + "</div>";
  html += '<div class="auth-field"><label for="auth-pw">密码</label>' +
    '<input id="auth-pw" name="password" type="password" autocomplete="' +
    (mode === "login" ? "current-password" : "new-password") + '" placeholder="' +
    (mode === "login" ? "输入密码" : "设一个至少 6 位的密码") + '" value="' + esc(f.pw) + '" />' +
    (mode === "register"
      ? '<p class="hint">密码由云端服务端校验保存，谁都看不到明文，包括站长。请别和重要账号用同一个密码。</p>'
      : "") + "</div>";
  if (mode === "register") {
    html += '<div class="auth-field"><label for="auth-pw2">再输一次密码</label>' +
      '<input id="auth-pw2" name="password2" type="password" autocomplete="new-password" placeholder="确认密码" value="' +
      esc(f.pw2) + '" /></div>';
  }
  if (UI.authError) {
    html += '<p class="auth-error" role="alert">' + esc(UI.authError) + "</p>";
  }
  html += '<button type="submit" class="auth-submit" aria-label="' +
    (mode === "login" ? "登录" : "注册并登录") + '"' +
    (UI.authBusy ? " disabled" : "") + ">" +
    (UI.authBusy ? (mode === "login" ? "登录中…" : "注册中…")
                 : (mode === "login" ? "登录" : "注册并登录")) + "</button></form>";
  html += '<p class="small muted" style="margin:1rem 0 .5rem;line-height:1.6;text-align:center">' +
    (mode === "login"
      ? '还没账号？<button type="button" class="small" style="color:var(--accent);font-weight:700;min-height:36px" data-action="auth-mode" data-mode="register">注册一个 ID</button>'
      : '已经有账号了？<button type="button" class="small" style="color:var(--accent);font-weight:700;min-height:36px" data-action="auth-mode" data-mode="login">直接登录</button>') +
    "</p></div>";
  html += '<button type="button" class="menu-row" aria-label="先去评论区看看大家的评价" data-action="nav" data-view="comments">' +
    icon("message", 20) + '<span class="grow">先看看评论区<span class="sub">不用登录也能看大家的评价</span></span>' +
    icon("chevR", 18) + "</button>";
  html += '<div style="padding-bottom:1rem">' + usersSectionHTML() + "</div>";
  return html;
}

/* ---------- modals ---------- */
function calendarHTML() {
  var now = new Date();
  var cursor = UI.calendarCursor || { y: now.getFullYear(), m: now.getMonth() };
  var marked = DB.studyDays;
  var streak = streakDays(DB.studyDays);
  var first = new Date(cursor.y, cursor.m, 1);
  var startWeekday = (first.getDay() + 6) % 7;
  var daysInMonth = new Date(cursor.y, cursor.m + 1, 0).getDate();
  var cells = "";
  for (var i = 0; i < startWeekday; i++) cells += "<span></span>";
  for (var d = 1; d <= daysInMonth; d++) {
    var day = cursor.y + "-" + String(cursor.m + 1).padStart(2, "0") + "-" + String(d).padStart(2, "0");
    var cls = marked[day] ? "cal-day marked" : day === todayStr() ? "cal-day today" : "cal-day";
    cells += '<span class="' + cls + '">' + d + "</span>";
  }
  return '<div class="modal-back" role="dialog" aria-label="签到日历" data-action="close-calendar-back">' +
    '<div class="sheet' + (animCalendar ? " animate-sheet" : "") + '" data-stop="1">' +
    '<div style="display:flex;align-items:center;justify-content:space-between">' +
    '<h2 style="margin:0;font-size:1.125rem;font-weight:600">签到日历</h2>' +
    '<button type="button" aria-label="关闭签到日历" data-action="close-calendar" class="muted" style="padding:.25rem">' + icon("x", 22) + "</button></div>" +
    '<p class="small muted" style="margin:.25rem 0 0">连续签到 <strong style="color:var(--text)">' + streak +
    '</strong> 天 · 累计 <strong style="color:var(--text)">' + Object.keys(DB.studyDays).length + "</strong> 天</p>" +
    '<p class="muted" style="margin:.25rem 0 0;font-size:.75rem">完成当日 Learn / Review 也会自动记为签到。每天签到奖励 50 洛币，同日只发一次。</p>' +
    '<div style="margin-top:1.25rem;display:flex;align-items:center;justify-content:space-between">' +
    '<button type="button" aria-label="上个月" data-action="cal-move" data-d="-1" class="muted" style="padding:.25rem">' + icon("chevL", 20) + "</button>" +
    '<span style="font-weight:500">' + cursor.y + " 年 " + (cursor.m + 1) + " 月</span>" +
    '<button type="button" aria-label="下个月" data-action="cal-move" data-d="1" class="muted" style="padding:.25rem">' + icon("chevR", 20) + "</button></div>" +
    '<div class="cal-grid">' + ["一", "二", "三", "四", "五", "六", "日"].map(function (d) {
      return '<span style="padding:.25rem 0">' + d + "</span>";
    }).join("") + cells + "</div></div></div>";
}

/* 专属粒子（商店/首选预览用静态 span，宠物用 petSpawnFx 动态生成） */
function avatarFxParticles(av) {
  var kind = av.p || "star";
  var spots = [[12, 8], [78, 14], [30, 30], [62, 44], [18, 58], [84, 66]];
  var glyph = { note: "♪", heart: "♥", zzz: "Z", star: "✦" }[kind] || "";
  return spots.map(function (s, i) {
    var pos = (kind === "star")
      ? "left:" + s[0] + "%;top:" + s[1] + "%"
      : (kind === "petal" || kind === "leaf" || kind === "snow")
        ? "left:" + s[0] + "%;top:-4%"
        : "left:" + s[0] + "%;bottom:4%";
    var dur = kind === "star" ? (1.6 + i * 0.35) : (2.6 + i * 0.55);
    return '<span class="av-p ' + kind + '" aria-hidden="true" style="' + pos +
      ";--sway:" + (i % 2 ? -16 : 14) + "px;animation-duration:" + dur.toFixed(2) +
      "s;animation-delay:" + (-i * 0.7).toFixed(2) + 's">' + glyph + "</span>";
  }).join("");
}
function firstPickHTML() {
  var cards = AVATARS.filter(function (av) { return av.free; }).map(function (av, i) {
    return '<button type="button" class="pick-card" data-action="avatar-first-pick" data-id="' +
      av.id + '" style="animation-delay:' + (0.12 + i * 0.11).toFixed(2) + 's" ' +
      'aria-label="免费选' + esc(av.name) + '当小伙伴">' +
      '<span class="pick-free">免费</span>' + avatarFxParticles(av) +
      '<img class="sig sig-' + av.fx + '" src="' + esc(av.pet || av.src) + '" alt="" />' +
      '<span class="pick-name">' + esc(av.name) + "</span></button>";
  }).join("");
  return '<div class="first-pick" role="dialog" aria-modal="true" aria-label="首次免费选形象">' +
    '<div class="first-pick-panel"><h2>选你的小伙伴</h2>' +
    '<p class="first-pick-sub">首次<b>免费任选一个</b>，选好它就会变成桌面小宠物，' +
    "在界面底部巡逻陪你学韩语：能摸头、喂饼干、拎起来玩。</p>" +
    '<div class="first-pick-grid">' + cards + "</div>" +
    '<button type="button" class="first-pick-later" data-action="avatar-first-dismiss">以后再说</button>' +
    "</div></div>";
}
function showFirstPick() {
  var a = ensureAvatars();
  return !a.freeClaimed && !a.equipped && !a.pickDismissed &&
    !UI.session && !UI.settlement && !UI.spellCheckpoint &&
    !shouldShowUpdateNotice(); /* 更新公告先弹，关掉后再选形象 */
}
function updateNoticeItemsHTML(items) {
  return '<ul class="update-notice-list">' + items.map(function (item) {
    return '<li><span class="update-notice-check">' + icon("check", 13) + "</span>" +
      "<span>" + esc(item) + "</span></li>";
  }).join("") + "</ul>";
}
/* 搬站补偿卡：公告弹窗顶部，说明 500 洛币怎么发 + 当前账号
   到账状态（已到账/已领过/确认中/未登录/没连上）。状态来自
   UI.moveReward，claimMoveReward 更新后重渲染这里。 */
function moveRewardCardHTML() {
  var r = UI.moveReward || { state: "idle", amount: MOVE_REWARD_AMOUNT };
  var amount = r.amount || MOVE_REWARD_AMOUNT;
  var status;
  if (AUTH.status !== "in" || !AUTH.token) {
    status = "还没登录：原账号原密码登录后 " + amount + " 洛币自动到账。";
  } else if (r.state === "granted" && r.username === AUTH.username) {
    status = "已到账：+" + amount + " 洛币，当前余额 " + coinBalance() + "。";
  } else if (r.state === "already" && r.username === AUTH.username) {
    status = "这个账号已领过，不会重复发。";
  } else if (r.state === "error" && r.username === AUTH.username) {
    status = "没连上确认，联网后重新打开会自动补发。";
  } else {
    status = "正在确认到账…";
  }
  return '<section class="move-reward-card" aria-label="搬站奖励 ' + amount + ' 洛币">' +
    '<span class="move-reward-coin">' + coinIco(true) + "</span>" +
    '<span style="min-width:0;flex:1">' +
    '<span class="move-reward-title">搬站奖励 +' + amount + ' 洛币</span>' +
    '<span class="move-reward-text">每账号一次，登录自动到账。</span>' +
    '<span class="move-reward-status" role="status">' + esc(status) + "</span>" +
    "</span></section>";
}
/* 两种打开方式共用一个弹窗：
   - 主页自动弹（没看过当前版）：只讲当前版更新了什么，
     下方带搬站奖励卡（没领的登录自动到账），看过不再弹；
   - 设置「更新公告」手动点开（UI.showUpdateNotice）：奖励卡 +
     历代更新列表，新到旧，每版版本号 + 更新内容，当前版带徽标。 */
function updateNoticeHTML() {
  var history = !!UI.showUpdateNotice;
  var title = history ? "更新公告" : "更新公告 · v" + esc(WEB_VERSION);
  var sub = history
    ? "历代更新，从新到旧。当前版本 v" + esc(WEB_VERSION) + "。"
    : "这次更新了这些，学习进度和账号都不受影响。";
  var body = history
    ? moveRewardCardHTML() +
      '<div class="update-history">' + UPDATE_HISTORY.map(function (rel) {
        return '<section class="update-history-rel">' +
          '<h3 class="update-history-ver">v' + esc(rel.version) +
          (rel.version === WEB_VERSION
            ? '<span class="update-history-now">当前版本</span>' : "") +
          "</h3>" + updateNoticeItemsHTML(rel.items) + "</section>";
      }).join("") + "</div>"
    : updateNoticeItemsHTML(UPDATE_NOTICE_ITEMS) +
      moveRewardCardHTML();
  return '<div class="modal-back update-notice-back" role="dialog" aria-modal="true" ' +
    'aria-label="' + title + (history ? "，历代更新" : "") +
    '" data-action="close-update-notice-back">' +
    '<div class="sheet update-notice-sheet' + (history ? " update-history-sheet" : "") +
    (animUpdateNotice ? " animate-sheet" : "") + '" data-stop="1">' +
    '<div class="update-notice-head">' +
    '<span class="update-notice-badge">' + icon("refresh", 22) + "</span>" +
    '<span style="min-width:0"><h2>' + title + "</h2>" +
    '<p class="update-notice-sub">' + sub + "</p></span>" +
    '<button type="button" class="update-notice-x" aria-label="关闭更新公告" ' +
    'data-action="close-update-notice">' + icon("x", 22) + "</button></div>" +
    body +
    '<button type="button" class="update-notice-ok" data-action="close-update-notice" ' +
    'aria-label="知道了，关闭更新公告">知道了</button>' +
    "</div></div>";
}
function avatarShopHTML() {
  var a = ensureAvatars();
  var balance = coinBalance();
  var cards = AVATARS.map(function (av) {
    var owned = a.owned.indexOf(av.id) >= 0;
    var equipped = a.equipped === av.id;
    var confirming = UI.avatarConfirm === av.id;
    var freeEligible = avatarFreeEligible(av);
    var price = avatarPrice(av);
    var state = equipped ? "使用中 · 主页头像" : owned ? "已拥有" :
      freeEligible ? "首次免费" : price + " 洛币兑换";
    var btn;
    if (equipped) {
      btn = '<button type="button" class="avatar-buy using" disabled aria-label="' + esc(av.name) + '使用中">' +
        icon("check", 15) + "使用中</button>";
    } else if (owned) {
      btn = '<button type="button" class="avatar-buy equip" data-action="avatar-equip" data-id="' + av.id +
        '" aria-label="装备' + esc(av.name) + '">装备</button>';
    } else if (confirming) {
      btn = '<div class="avatar-confirm-row">' +
        '<button type="button" class="avatar-buy ' + (freeEligible ? "free" : "price") +
        '" data-action="avatar-confirm" data-id="' + av.id + '" aria-label="确认' +
        (freeEligible ? "免费领取" : "用 " + price + " 洛币兑换") + esc(av.name) + '">' +
        (freeEligible ? "确认选这个" : "确认兑换") + "</button>" +
        '<button type="button" class="avatar-cancel" data-action="avatar-cancel" aria-label="取消">取消</button></div>';
    } else if (freeEligible) {
      btn = '<button type="button" class="avatar-buy free" data-action="avatar-pick" data-id="' + av.id +
        '" aria-label="免费领取' + esc(av.name) + '">免费领取</button>';
    } else {
      var afford = balance >= price;
      btn = '<button type="button" class="avatar-buy price" data-action="avatar-pick" data-id="' + av.id +
        '" aria-label="用 ' + price + " 洛币兑换" + esc(av.name) +
        (afford ? "" : "，余额不足，还差 " + (price - balance)) + '">' +
        coinIco() + price + " 兑换" + (afford ? "" : " · 还差 " + (price - balance)) + "</button>";
    }
    return '<div class="avatar-card' + (equipped ? " equipped" : confirming ? " confirming" : "") + '">' +
      '<div class="avatar-thumb"><img class="sig sig-' + av.fx + '" src="' + esc(av.src) +
      '" alt="' + esc(av.name) + '" loading="lazy" decoding="async" />' +
      avatarFxParticles(av) + "</div>" +
      '<p class="avatar-name">' + esc(av.name) + "</p>" +
      '<p class="avatar-state">' + state + "</p>" + btn + "</div>";
  }).join("");
  return '<h3 style="margin:1.5rem 0 0;font-size:1rem;font-weight:600">虚拟形象</h3>' +
    '<p class="small muted" style="margin:.375rem 0 0;line-height:1.7">' +
    (avatarFreeAvailable()
      ? "第一次在前 4 个基础形象里免费任选一个，选好就装备成主页头像、变成桌面小宠物在界面底部巡逻；其余基础形象每个 " +
        AVATAR_PRICE + " 洛币，新形象每个 " + AVATAR_PRICE_NEW + " 洛币。"
      : "已拥有 " + a.owned.length + "/" + AVATARS.length + " 个，未拥有的基础形象每个 " + AVATAR_PRICE +
        " 洛币、新形象每个 " + AVATAR_PRICE_NEW + " 洛币，兑换后立即装备成主页头像和小宠物，也可随时换回已拥有的。") +
    '</p><div class="avatar-grid">' + cards + "</div>";
}
function coinsModalHTML() {
  var c = ensureCoins();
  var rows = c.ledger.slice().reverse().map(function (e) {
    var when = e.date ? e.date.slice(5).replace("-", "/") : "";
    if (e.at) {
      var d = new Date(e.at);
      when += " " + String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
    }
    return '<div class="coin-row"><span style="min-width:0">' +
      '<span style="display:block;font-weight:500">' + esc(e.note) + "</span>" +
      '<span class="small muted">' + esc(when) +
      (e.balance !== null && e.balance !== undefined ? " · 余额 " + e.balance : "") + "</span></span>" +
      '<span style="flex-shrink:0;font-weight:700;color:' + (e.delta < 0 ? "var(--text)" : "#d97706") + '">' +
      (e.delta > 0 ? "+" + e.delta : e.delta) + "</span></div>";
  }).join("");
  return '<div class="modal-back" role="dialog" aria-label="洛币明细" data-action="close-coins-back">' +
    '<div class="sheet' + (animCoins ? " animate-sheet" : "") + '" data-stop="1">' +
    '<div style="display:flex;align-items:center;justify-content:space-between">' +
    '<h2 style="margin:0;font-size:1.125rem;font-weight:600">洛币</h2>' +
    '<button type="button" aria-label="关闭洛币明细" data-action="close-coins" class="muted" style="padding:.25rem">' +
    icon("x", 22) + "</button></div>" +
    '<div style="margin-top:1rem;display:flex;align-items:center;gap:.625rem">' + coinIco(true) +
    '<span style="font-size:2rem;font-weight:700;line-height:1.1">' + c.balance + "</span>" +
    '<span class="muted">洛币</span></div>' +
    '<p class="small muted" style="margin:.75rem 0 0;line-height:1.7">每学满 10 个新词奖励 10 洛币 · 每天签到奖励 50 洛币（同日只发一次）。再学 ' +
    coinNextIn() + " 个新词得 10 洛币。</p>" +
    avatarShopHTML() +
    '<h3 style="margin:1.5rem 0 0;font-size:1rem;font-weight:600">明细</h3>' +
    (rows
      ? '<div style="margin-top:.25rem">' + rows + "</div>"
      : '<p class="small muted" style="margin:.75rem 0 0;line-height:1.7">还没有洛币记录。点首页签到，或学满 10 个新词，就能拿到第一笔。</p>') +
    "</div></div>";
}
function detailModalHTML(word) {
  return '<div class="modal-back" role="dialog" aria-label="' + esc(word.ko) + ' 详情" data-action="close-detail-back">' +
    '<div class="sheet' + (animDetail ? " animate-sheet" : "") + '" data-stop="1">' +
    '<div style="margin-bottom:.5rem;display:flex;justify-content:flex-end">' +
    '<button type="button" aria-label="关闭详情" data-action="close-detail" class="muted" style="padding:.25rem">' + icon("x", 22) + "</button></div>" +
    wordDetailHTML(word) + "</div></div>";
}
function resultTimingLabel(r, mode) {
  var label = reviewTimingLabel(UI.scheduled[r.word.id], todayStr(), true);
  if (label) return label;
  if (r.mastered) return "一个月后复习";
  if (r.mistakes > 0) return "已加入今日复习库";
  if (mode === "learn") return "明天复习";
  return "已排入复习";
}
function doneOverlayHTML() {
  var results = UI.doneResults.results, mode = UI.doneResults.mode;
  var clean = results.filter(function (r) { return r.mistakes === 0; }).length;
  var streak = streakDays(DB.studyDays);
  return '<div class="modal-back" role="dialog" aria-label="本组完成">' +
    '<div class="sheet settle-sheet' + (animDone ? " animate-sheet" : "") + '">' +
    '<div style="display:flex;flex-direction:column;align-items:center;text-align:center">' +
    '<div style="width:150px">' + settleBadgeSVG() + "</div>" +
    '<h2 class="settle-title" style="font-size:1.375rem;margin-top:.75rem">' +
    (mode === "learn" ? "今日学习计划完成！" : mode === "spell" ? "拼写完成！" : "本组复习完成！") + "</h2>" +
    settleStatsHTML() + coinGainHTML(UI.doneResults.coinGain) +
    '<p class="settle-summary">' +
    (mode === "learn" ? "新学" : mode === "spell" ? "拼写" : "复习") + " " + results.length + " 个词 · 一次答对 " + clean + " 个" +
    (streak > 0 ? " · 连续签到 " + streak + " 天" : "") + "</p></div>" +
    '<div style="margin-top:1.25rem">' + results.map(function (r) {
      return '<button type="button" data-action="open-word" data-id="' + esc(r.word.id) +
        '" style="display:flex;width:100%;align-items:center;justify-content:space-between;gap:1rem;padding:.625rem 0;text-align:left;border-bottom:1px solid #e8eae8">' +
        "<span><span style=\"font-weight:600;color:#1d1d1f\">" + esc(r.word.ko) + '</span><span style="margin-left:.5rem;font-size:.875rem;color:#8a8a8e">' +
        esc(r.word.meaning) + "</span></span>" +
        '<span style="flex-shrink:0;text-align:right"><span style="display:block;font-size:.75rem;color:' +
        (r.mistakes === 0 ? "#1f7a5c" : "#e5484d") + '">' +
        (r.mastered ? "熟词" : r.mistakes === 0 ? "一次答对" : "错 " + r.mistakes + " 次") + "</span>" +
        '<span style="display:block;font-size:.75rem;' +
        (!r.mastered && r.mistakes > 0 ? "font-weight:500;color:#e86a17" : "color:#8a8a8e") + '">' +
        resultTimingLabel(r, mode) + "</span></span></button>";
    }).join("") + "</div>" +
    '<button type="button" class="settle-ok" data-action="close-done" aria-label="妥了，回到首页" style="margin-top:1.5rem">妥了' + keyChip("↵") + "</button>" +
    "</div></div>";
}

/* ---------- study session ---------- */
/* 绿点三关：Learn 是 choice/context/final，Review 是
   judge（认识/模糊/不认识）/listen（听音频选意思）/spell（默写） */
var DOT_BIT = { choice: 1, context: 2, final: 4, judge: 1, listen: 2, spell: 4 };
/* 关卡记忆的唯一规则：下一关只由绿点数决定——0点第一关、1点第二关、
   2点第三关、3点完成。队列、恢复、重进、撤销都按这条校准，绝不把
   已有绿点的词再排回第一关（函数声明提升，存量数据清洗时也能用） */
function dotCount(mask) {
  mask = mask | 0;
  return ((mask & 1) ? 1 : 0) + ((mask & 2) ? 1 : 0) + ((mask & 4) ? 1 : 0);
}
function canonicalDots(mask) {
  var c = dotCount(mask);
  return c >= 3 ? 7 : c === 2 ? 3 : c === 1 ? 1 : 0;
}
function roundsFor(mode, spelling, index) {
  if (mode === "spell") return ["spell"];
  if (mode === "learn") return ["choice", "context", "final"];
  /* 复习前两关：第一关认识/模糊/不认识，第二关听音频选意思；
     第三关默写不在这里排——攒满十个过了前两关的词，统一默写
     （见 advance 里的 dictPool），默写全对奖励 30 洛币 */
  return ["judge", "listen"];
}
/* Learn 队列校准：每个排队词的关卡按绿点数重定（2点→第三关），3点词
   视为已完成、移出队列并记入本组结果。keepCurrent 时当前题是刚答完的
   揭晓/详情页，保留原题（点继续后由 advance 按点数推下一关）；
   当前题是拼写插队时也保留，拼完自动回点数对应的那一关 */
function reconcileLearnQueue(s, keepCurrent) {
  if (s.mode !== "learn") return;
  var resultIds = {}, seen = {}, queue = [];
  s.results.forEach(function (r) { resultIds[r.word.id] = true; });
  s.queue.forEach(function (t, i) {
    var id = t.word.id;
    if (seen[id] || resultIds[id]) return;
    seen[id] = true;
    if (i === 0 && (keepCurrent || t.round === "spell")) { queue.push(t); return; }
    var count = dotCount(s.dots[id]);
    if (count >= 3) {
      s.sent[id] = true;
      var p = prog(id);
      if (!p || !p.nextReview) {
        UI.scheduled[id] = completeWord(t.word, s.mistakes[id] || 0, false, "learn");
      }
      s.results.push({ word: t.word, mistakes: s.mistakes[id] || 0, mastered: false });
      resultIds[id] = true;
      return;
    }
    queue.push({ word: t.word, round: s.rounds[id][count], roundIdx: count });
  });
  s.queue = queue;
}
function startSession(words, mode, opts) {
  opts = opts || {};
  var rounds = {};
  words.forEach(function (w, i) { rounds[w.id] = roundsFor(mode, settings().spellingEnabled, i); });
  var dots = {};
  words.forEach(function (w) {
    if (mode === "review") {
      /* 复习绿点是本轮三关进度，从 0 开始亮，不动 Learn 的存档绿点 */
      dots[w.id] = 0;
      return;
    }
    var p = prog(w.id);
    dots[w.id] = canonicalDots(p ? p.dots || 0 : 0);
    if (p && p.dots !== dots[w.id]) saveDots(w, dots[w.id]);
  });
  var tasks = words.map(function (w) {
    return { word: w, round: rounds[w.id][0], roundIdx: 0 };
  });
  UI.session = {
    words: words, mode: mode, rounds: rounds,
    queue: tasks,
    mistakes: {}, results: [], phase: "answer",
    detailShown: {}, pendingAdvance: true,
    picked: null, lastCorrect: false, flipped: {}, showMore: false,
    dots: dots, judgeChoice: null,
    /* 复习默写：过了前两关的词先进 dictPool，攒满十个（或本组做完）
       自动整理成一组默写 dictGroup；dictRewardedKeys 防撤销重复领奖 */
    dictPool: [], dictGroup: null, dictRewardedKeys: {},
    spellInput: "", spellState: "idle", spellMine: "", hintLevel: 0,
    /* 输入框隔离：每题一个 spellKey，输入框 name/data-key 跟着换；
       prevSpellAnswer + spellFresh 防系统韩语键盘把上一题答案
       组合残留带进下一题（见 input 事件里的剥离） */
    spellKey: 1, prevSpellAnswer: "", spellFresh: true,
    tileMode: false, showKoKeyboard: true, koShift: false, hwMode: false,
    tiles: [], built: [], history: [], sent: {},
    options: [], optionsKey: "", autoplayKey: "", detailTab: "collocation",
    offset: opts.offset || 0, total: opts.total || words.length,
    orderMode: opts.orderMode || (mode === "learn" ? "lesson" : null),
    fromSettlement: !!opts.fromSettlement, fromCheckpoint: !!opts.fromCheckpoint
  };
  if (mode === "learn") {
    /* 重进 Learn 按绿点数定关：2点的词直接第三关，3点的词直接算完成；
       已有绿点的词排在新词前面先接着做。日常正常顺序保持队列原序，
       日常打乱顺序与选课学习组内随机 */
    reconcileLearnQueue(UI.session, false);
    var partial = UI.session.queue.filter(function (t) { return dotCount(dots[t.word.id]) > 0; });
    var fresh = UI.session.queue.filter(function (t) { return dotCount(dots[t.word.id]) === 0; });
    UI.session.queue = UI.session.orderMode === "normal"
      ? partial.concat(fresh)
      : shuffle(partial).concat(shuffle(fresh));
    if (UI.session.queue.length === 0) {
      if (UI.session.results.length > 0) { onSessionFinish(UI.session.results); return; }
      UI.session = null;
    }
  } else if (mode === "spell") {
    UI.session.queue = shuffle(tasks);
  }
  render();
}
function sess() { return UI.session; }
function curTask() { return sess() && sess().queue[0]; }
function snapshot() {
  var s = sess();
  s.history.push({
    queue: s.queue.slice(), mistakes: Object.assign({}, s.mistakes),
    results: s.results.slice(), dots: Object.assign({}, s.dots),
    dictPool: (s.dictPool || []).slice(),
    dictGroup: s.dictGroup ? JSON.parse(JSON.stringify(s.dictGroup)) : null
  });
  if (s.history.length > 50) s.history.shift();
}
function resetAnswerState() {
  var s = sess();
  /* 换题先把旧输入框清空并失焦，结束系统键盘的组合状态，
     免得上一题答案被输入法带进下一题（复习默写串答） */
  releaseSpellInput(s);
  s.prevSpellAnswer = s.spellMine || s.spellInput || "";
  s.spellKey = (s.spellKey || 0) + 1;
  s.spellFresh = true;
  s.phase = "answer"; s.picked = null; s.lastCorrect = false; s.flipped = {};
  s.showMore = false; s.judgeChoice = null; s.spellInput = ""; s.spellState = "idle"; s.spellMine = "";
  s.hintLevel = 0; s.built = []; s.koShift = false; s.detailTab = "collocation";
  clearHW();
}
/* 交卷/换题时释放输入框：先收实值，再清空+失焦断开输入法组合。
   只清 DOM 不动状态，判题用的 spellInput/spellMine 不受影响。 */
function releaseSpellInput(target) {
  var input = document.getElementById("spell-input");
  if (!input) return;
  if (target && input.dataset.spellKey &&
      Number(input.dataset.spellKey) !== (target.spellKey || 0)) return;
  try { input.value = ""; } catch (e) {}
  try { input.blur(); } catch (e) {}
  if (typeof spellComposing !== "undefined") spellComposing = false;
}
function addMistake(id) { var s = sess(); s.mistakes[id] = (s.mistakes[id] || 0) + 1; }
function lightDot(word, round, task) {
  var s = sess();
  var bit = DOT_BIT[round];
  if (!bit) return;
  if (s.mode === "learn") {
    /* 只亮当前关对应的点：abc 插队拼写不亮第三关的点 */
    var rounds = s.rounds[word.id] || [];
    if (rounds[dotCount(s.dots[word.id])] !== round) return;
  } else if (s.mode === "review") {
    if (round === "spell" && !(task && task.dict)) return;
    if (round !== "judge" && round !== "listen" && round !== "spell") return;
  } else return;
  /* 点数加一并统一成前缀掩码：亮2点就一定是前两点，下一关必是第三关 */
  s.dots[word.id] = canonicalDots((s.dots[word.id] || 0) | bit);
  if (s.mode === "learn") saveDots(word, s.dots[word.id]);
}
function resetDots(word) {
  var s = sess();
  if (s.mode !== "learn") return;
  s.dots[word.id] = 0;
  saveDots(word, 0);
}
function insertRandom(rest, t) {
  if (rest.length === 0) return [t];
  var at = 1 + Math.floor(Math.random() * rest.length);
  return rest.slice(0, at).concat([t], rest.slice(at));
}
/* 日常正常顺序下一关排到队尾，三关都按词表顺序轮转；
   打乱顺序、选课与复习保持原来的随机插队 */
function insertNext(rest, t) {
  return sess() && sess().orderMode === "normal" ? rest.concat([t]) : insertRandom(rest, t);
}
function ensureNextDifferent(rest, wordId) {
  if (rest.length < 2 || rest[0].word.id !== wordId) return rest;
  var idx = -1;
  for (var i = 0; i < rest.length; i++) if (rest[i].word.id !== wordId) { idx = i; break; }
  if (idx < 0) return rest;
  var next = rest.slice();
  var moved = next.splice(idx, 1)[0];
  next.unshift(moved);
  return next;
}
function recordFinishedWord(word, mastered) {
  var s = sess();
  var m = s.mistakes[word.id] || 0;
  if (s.mode !== "spell" && !s.sent[word.id]) {
    s.sent[word.id] = true;
    UI.scheduled[word.id] = completeWord(word, m, mastered, s.mode === "learn" ? "learn" : "review");
  }
  s.results = s.results.concat([{ word: word, mistakes: m, mastered: mastered }]);
}
function finishWord(word, mastered, rest) {
  var s = sess();
  recordFinishedWord(word, mastered);
  s.queue = rest;
  resetAnswerState();
  if (rest.length === 0) {
    stopSpeaking();
    onSessionFinish(s.results);
  } else render();
}
/* 复习默写：过了前两关的词攒进 dictPool，满十个（或前两关全做完）
   自动整理成一组默写排在最前面，后面的词等默完这组再继续 */
function startDictationGroup(rest, rewardNote) {
  var s = sess();
  var group = s.dictPool.splice(0, 10);
  s.dictGroup = { ids: group.map(function (w) { return w.id; }),
    total: group.length, done: 0, clean: true };
  s.queue = group.map(function (w) {
    return { word: w, round: "spell", roundIdx: 2, dict: true };
  }).concat(rest);
  resetAnswerState();
  render();
  notice((rewardNote ? rewardNote + " " : "") +
    "第三关默写：这 " + group.length + " 个词统一默" +
    (group.length === 10 ? "，全对奖励 30 洛币。" : "。"));
}
/* 一个词离开队列后决定下一步：还有默写组要开就开，
   队列空了就结算，不然继续下一题 */
function afterWordRemoved(rest, rewardNote) {
  var s = sess();
  if (s.mode === "review" && !s.dictGroup && s.dictPool.length &&
      (s.dictPool.length >= 10 || rest.length === 0)) {
    startDictationGroup(rest, rewardNote);
    return;
  }
  s.queue = rest;
  resetAnswerState();
  if (rest.length === 0) {
    stopSpeaking();
    onSessionFinish(s.results);
  } else {
    render();
    if (rewardNote) notice(rewardNote);
  }
}
function advance(correct) {
  var s = sess(), task = curTask();
  if (!task) return;
  var word = task.word;
  var rounds = s.rounds[word.id] || ["judge"];
  var rest = ensureNextDifferent(s.queue.slice(1), word.id);
  if (!correct) {
    if (s.mode === "learn" && task.round !== "spell") {
      resetDots(word);
      s.queue = insertNext(rest, { word: word, round: "choice", roundIdx: 0 });
    } else if (task.dict) {
      /* 默写错的词只在本组默写里重排，不混进后面的前两关队列 */
      var seg = 0;
      while (seg < rest.length && rest[seg].dict) seg++;
      var at = seg === 0 ? 0 : 1 + Math.floor(Math.random() * seg);
      s.queue = rest.slice(0, at).concat([task], rest.slice(at));
    } else {
      s.queue = insertNext(rest, task);
    }
    resetAnswerState();
    render();
    return;
  }
  lightDot(word, task.round, task);
  if (task.practice) {
    /* abc 插队拼写只是练一下，拼对回到原来那一关 */
    s.queue = [{ word: word, round: task.returnRound, roundIdx: task.returnIdx }].concat(rest);
    resetAnswerState();
    render();
    return;
  }
  if (s.mode === "learn") {
    /* 下一关由绿点数决定，不看当前题的序号：2点必进第三关，3点完成。
       拼写插队答对也回点数对应的那一关，不会掉回第一关 */
    var count = dotCount(s.dots[word.id]);
    if (count >= 3) {
      finishWord(word, false, rest);
    } else {
      s.queue = insertNext(rest, { word: word, round: rounds[count], roundIdx: count });
      resetAnswerState();
      render();
    }
    return;
  }
  if (s.mode === "review" && task.dict) {
    /* 第三关默写答对：记完成；一组默完且十个全对奖励 30 洛币 */
    var group = s.dictGroup;
    var rewardNote = "";
    if (group) {
      group.done++;
      if (group.done >= group.total) {
        var key = group.ids.slice().sort().join(",");
        if (group.total === 10 && group.clean && !s.dictRewardedKeys[key]) {
          s.dictRewardedKeys[key] = true;
          grantCoins(30, "review", "复习默写十个全对");
          rewardNote = "默写十个全对，奖励 30 洛币！";
        } else if (group.total === 10 && !group.clean) {
          rewardNote = "这组默写有错词，这次没有全对奖励。";
        }
        s.dictGroup = null;
      }
    }
    recordFinishedWord(word, false);
    afterWordRemoved(rest, rewardNote);
    return;
  }
  if (s.mode === "review" && task.roundIdx >= 1) {
    /* 第二关听音频选意思答对：先攒进默写池，满十个统一默写；
       设置里关了拼写练习就直接完成这个词 */
    if (settings().spellingEnabled === false) {
      recordFinishedWord(word, false);
      afterWordRemoved(rest);
    } else {
      s.dictPool.push(word);
      afterWordRemoved(rest);
    }
    return;
  }
  var nextIdx = task.roundIdx + 1;
  if (nextIdx >= rounds.length) {
    finishWord(word, false, rest);
  } else {
    s.queue = insertNext(rest, { word: word, round: rounds[nextIdx], roundIdx: nextIdx });
    resetAnswerState();
    render();
  }
}
function undo() {
  var s = sess();
  var prev = s.history.pop();
  if (!prev) return;
  s.queue = prev.queue; s.mistakes = prev.mistakes; s.results = prev.results;
  s.dictPool = (prev.dictPool || []).slice();
  s.dictGroup = prev.dictGroup ? JSON.parse(JSON.stringify(prev.dictGroup)) : null;
  if (prev.dots) {
    /* 绿点跟着一起撤销（Learn 同步落盘），队列再按点数校准：
       撤销后亮2点的词仍是第三关，不会和点数对不上 */
    s.dots = {};
    s.words.forEach(function (w) {
      s.dots[w.id] = canonicalDots(prev.dots[w.id] || 0);
      if (s.mode === "learn") {
        var p = prog(w.id);
        if ((p && p.dots !== s.dots[w.id]) || (!p && s.dots[w.id] > 0)) saveDots(w, s.dots[w.id]);
      }
    });
  }
  resetAnswerState();
  reconcileLearnQueue(s, false);
  if (s.queue.length === 0 && s.results.length > 0) { onSessionFinish(s.results); return; }
  render();
}
function markMastered() {
  var s = sess(), task = curTask();
  if (!task || s.mode === "spell") return;
  if (task.dict) { notice("默写这一组先默完，熟词标记在前两关用。"); return; }
  snapshot();
  var word = task.word;
  if (s.mode === "learn") { s.dots[word.id] = 7; saveDots(word, 7); }
  if (s.mode === "review") s.dots[word.id] = 7;
  var rest = s.queue.filter(function (t) { return t.word.id !== word.id; });
  if (s.mode === "review") {
    recordFinishedWord(word, true);
    afterWordRemoved(rest);
  } else {
    finishWord(word, true, rest);
  }
}
function jumpToSpell() {
  var s = sess(), task = curTask();
  if (!task) return;
  if (task.round === "spell") {
    var input = document.getElementById("spell-input");
    if (input) input.focus();
    return;
  }
  snapshot();
  var spellTask = { word: task.word, round: "spell", roundIdx: task.roundIdx,
    practice: true, returnRound: task.round, returnIdx: task.roundIdx };
  s.queue = [spellTask].concat(s.queue.slice(1));
  resetAnswerState();
  render();
}
function pickOption(opt) {
  var s = sess(), task = curTask();
  if (!task || s.phase !== "answer" || s.picked) return;
  var word = task.word;
  snapshot();
  s.picked = opt.id;
  s.flipped = {}; s.flipped[opt.id] = true; s.flipped[word.id] = true;
  if (opt.id === word.id) {
    s.lastCorrect = true;
    lightDot(word, task.round, task);
  } else {
    addMistake(word.id);
    s.lastCorrect = false;
    resetDots(word);
  }
  s.phase = "reveal";
  playFx(s.lastCorrect);
  speakKorean(word.ko, settings().rate);
  render();
}
function showAnswer() {
  var s = sess(), task = curTask();
  if (!task || s.phase !== "answer") return;
  var word = task.word;
  snapshot();
  s.picked = null;
  s.flipped = {}; s.flipped[word.id] = true;
  addMistake(word.id);
  s.lastCorrect = false;
  resetDots(word);
  s.phase = "reveal";
  playFx(false);
  speakKorean(word.ko, settings().rate);
  render();
}
function pickJudge(choice) {
  var s = sess(), task = curTask();
  if (!task || s.phase !== "answer") return;
  snapshot();
  s.judgeChoice = choice;
  if (choice !== "know") addMistake(task.word.id);
  /* 认识/模糊过第一关亮第一个绿点；不认识重排，不亮 */
  if (choice !== "forgot") lightDot(task.word, "judge", task);
  s.phase = "reveal";
  if (choice === "know") playFx(true);
  else if (choice === "forgot") playFx(false);
  speakKorean(task.word.ko, settings().rate);
  render();
}
function pickContext(know) {
  var s = sess(), task = curTask();
  if (!task || s.phase !== "answer") return;
  var word = task.word;
  snapshot();
  if (know) {
    s.lastCorrect = true;
    lightDot(word, task.round, task);
    s.phase = "reveal";
  } else {
    addMistake(word.id);
    s.lastCorrect = false;
    resetDots(word);
    s.pendingAdvance = false;
    s.phase = "detail";
  }
  playFx(know);
  speakKorean(word.ko, settings().rate);
  render();
}
function continueFromReveal() {
  var s = sess(), task = curTask();
  if (!task) return;
  var correct = task.round === "judge" ? s.judgeChoice !== "forgot" : s.lastCorrect;
  if (s.mode === "learn" && task.roundIdx === 0 && !s.detailShown[task.word.id]) {
    s.detailShown[task.word.id] = true;
    s.pendingAdvance = correct;
    s.phase = "detail";
    render();
    return;
  }
  advance(correct);
}
function nextFromDetail() { advance(sess().pendingAdvance); }
function submitSpell() {
  var s = sess(), task = curTask();
  if (!task || s.phase !== "answer") return;
  var word = task.word;
  /* 交卷以输入框里实际写的内容为准：系统键盘组合的最后一个音节
     可能在点 ✓ 失焦时才确认进输入框，状态里的旧值会少一个音节 */
  if (!s.tileMode) syncSpellInputFromDOM(s);
  var answer = s.tileMode ? s.built.join("") : s.spellInput;
  if (!answer.trim()) return;
  s.spellMine = answer;
  releaseSpellInput(s);
  snapshot();
  if (normalizeSpelling(answer) === normalizeSpelling(word.ko)) {
    if (s.hintLevel >= word.ko.replace(/\s/g, "").length) {
      addMistake(word.id);
      if (task.dict && s.dictGroup) s.dictGroup.clean = false;
    }
    lightDot(word, "spell", task);
    s.phase = "correct";
    playFx(true);
    speakKorean(word.ko, settings().rate);
    render();
    scheduleCorrectAdvance(s);
  } else {
    addMistake(word.id);
    if (task.dict && s.dictGroup) s.dictGroup.clean = false;
    s.spellState = "wrong";
    s.phase = "reveal";
    playFx(false);
    render();
  }
}
function giveUpSpell() {
  var s = sess(), task = curTask();
  if (!task || s.phase !== "answer") return;
  if (!s.tileMode) syncSpellInputFromDOM(s);
  s.spellMine = s.tileMode ? s.built.join("") : s.spellInput;
  releaseSpellInput(s);
  snapshot();
  addMistake(task.word.id);
  if (task.dict && s.dictGroup) s.dictGroup.clean = false;
  s.spellState = "gaveup";
  s.phase = "reveal";
  playFx(false);
  speakKorean(task.word.ko, settings().rate);
  render();
}
function spellHint() {
  var s = sess(), task = curTask();
  if (!task) return;
  /* 默写组里用了提示就不算全对，30 洛币只奖不用提示默对的 */
  if (task.dict && s.dictGroup) s.dictGroup.clean = false;
  var n = task.word.ko.replace(/\s/g, "").length;
  s.hintLevel = Math.min(s.hintLevel + 1, n);
  render();
}
function exitSession() {
  var s = sess();
  stopSpeaking();
  releaseSpellInput(s);
  UI.session = null;
  var gain = takeCoinPending();
  /* 中途退出时刚好学满十个，也弹一次默写邀请，不攒着丢掉 */
  var tenWords = s && s.mode === "learn" && !s.fromCheckpoint
    ? takeTenDictation() : null;
  if (tenWords) {
    UI.learnPlan = null;
    UI.spellCheckpoint = { words: tenWords, todayLearned: todayNewDone(),
      hasNext: false, coinGain: gain, ten: true };
    render();
    return;
  }
  if (s && !s.fromSettlement && !s.fromCheckpoint) {
    UI.learnPlan = null;
    UI.spellCheckpoint = null;
  }
  render();
  if (gain.length) notice(coinGainNotice(gain));
}

/* ---------- session snapshot: 后台留存 ----------
   会话状态（当前组词表与顺序、队列位置、当前词与当前关、选项顺序、
   三点进度、答错次数、拼写输入等）每次变化即存 localStorage；切后台 /
   页面被系统回收时强制落盘。重开时精确恢复离开时那个词那一关，
   不重新洗牌、不重置关卡。进度本身仍在 DB 里，这里只存"做到哪了"。 */
var SESSION_KEY = STORE_KEY + "-session";
function serTask(t) {
  return { id: t.word.id, round: t.round, roundIdx: t.roundIdx,
    dict: !!t.dict, practice: !!t.practice,
    returnRound: t.returnRound || null, returnIdx: t.returnIdx || 0 };
}
function serResult(r) { return { id: r.word.id, mistakes: r.mistakes || 0, mastered: !!r.mastered }; }
function deTask(o) {
  var w = o && WORD_BY_ID[o.id];
  if (!w || typeof o.round !== "string") return null;
  return { word: w, round: o.round, roundIdx: o.roundIdx | 0,
    dict: !!o.dict, practice: !!o.practice,
    returnRound: typeof o.returnRound === "string" ? o.returnRound : null,
    returnIdx: o.returnIdx | 0 };
}
function deResult(o) {
  var w = o && WORD_BY_ID[o.id];
  if (!w) return null;
  return { word: w, mistakes: o.mistakes | 0, mastered: !!o.mastered };
}
function deWords(ids) {
  if (!Array.isArray(ids)) return null;
  var out = [];
  for (var i = 0; i < ids.length; i++) {
    var w = WORD_BY_ID[ids[i]];
    if (!w) return null;
    out.push(w);
  }
  return out;
}
function plainObj(o) { return (o && typeof o === "object" && !Array.isArray(o)) ? o : {}; }
function saveSessionSnapshot() {
  try {
    /* 先把进度 DB（绿点）落盘再存快照，两边永远一致，
       恢复时按绿点数定关不会被旧快照带偏 */
    flushPersist();
    var s = sess();
    var snap = {
      v: 1, savedAt: Date.now(),
      view: UI.view, bookLesson: UI.bookLesson, grammarLesson: UI.grammarLesson,
      detailWordId: UI.detailWord ? UI.detailWord.id : null,
      showCalendar: !!UI.showCalendar, calendarCursor: UI.calendarCursor,
      scheduled: UI.scheduled || {},
      session: null, learnPlan: null, spellCheckpoint: null, write: null,
      settlement: null, doneResults: null
    };
    if (s) {
      var inputEl = document.getElementById("spell-input");
      /* 只在答题阶段、且是当前题输入框时才收实值；揭晓/答对
         阶段旧框的值不能把已清空的新题 spellInput 写回去 */
      if (inputEl && s.phase === "answer" &&
          (!inputEl.dataset.spellKey ||
           Number(inputEl.dataset.spellKey) === (s.spellKey || 0))) {
        s.spellInput = inputEl.value;
      }
      snap.session = {
        mode: s.mode,
        wordIds: s.words.map(function (w) { return w.id; }),
        rounds: s.rounds,
        queue: s.queue.map(serTask),
        mistakes: s.mistakes,
        results: s.results.map(serResult),
        phase: s.phase, detailShown: s.detailShown,
        pendingAdvance: s.pendingAdvance, picked: s.picked,
        lastCorrect: s.lastCorrect, flipped: s.flipped, showMore: s.showMore,
        dots: s.dots, judgeChoice: s.judgeChoice,
        dictPool: (s.dictPool || []).map(function (w) { return w.id; }),
        dictGroup: s.dictGroup || null,
        dictRewardedKeys: s.dictRewardedKeys || {},
        spellInput: s.spellInput, spellState: s.spellState, spellMine: s.spellMine || "", hintLevel: s.hintLevel,
        spellKey: s.spellKey || 1, prevSpellAnswer: s.prevSpellAnswer || "",
        tileMode: s.tileMode, showKoKeyboard: s.showKoKeyboard, koShift: s.koShift, hwMode: !!s.hwMode,
        tiles: s.tiles, built: s.built, sent: s.sent,
        options: (s.options || []).map(function (w) { return w.id; }),
        optionsKey: s.optionsKey, autoplayKey: s.autoplayKey, detailTab: s.detailTab,
        offset: s.offset, total: s.total, orderMode: s.orderMode || null,
        fromSettlement: s.fromSettlement, fromCheckpoint: s.fromCheckpoint,
        history: (s.history || []).slice(-20).map(function (h) {
          return {
            queue: h.queue.map(serTask), mistakes: h.mistakes,
            results: h.results.map(serResult), dots: h.dots || {},
            dictPool: (h.dictPool || []).map(function (w) { return w.id; }),
            dictGroup: h.dictGroup || null
          };
        })
      };
    }
    if (UI.learnPlan) {
      snap.learnPlan = {
        groups: UI.learnPlan.groups.map(function (g) { return g.map(function (w) { return w.id; }); }),
        idx: UI.learnPlan.idx, total: UI.learnPlan.total,
        orderMode: UI.learnPlan.orderMode || "lesson",
        baseToday: UI.learnPlan.baseToday,
        batch: (UI.learnPlan.batch || []).map(function (w) { return w.id; })
      };
    }
    if (UI.spellCheckpoint) {
      snap.spellCheckpoint = {
        words: UI.spellCheckpoint.words.map(function (w) { return w.id; }),
        todayLearned: UI.spellCheckpoint.todayLearned, hasNext: UI.spellCheckpoint.hasNext,
        coinGain: UI.spellCheckpoint.coinGain || [], ten: !!UI.spellCheckpoint.ten
      };
    }
    if (UI.settlement) {
      snap.settlement = {
        results: UI.settlement.results.map(serResult),
        todayLearned: UI.settlement.todayLearned, hasNext: UI.settlement.hasNext,
        showMeaning: !!UI.settlement.showMeaning, showList: !!UI.settlement.showList,
        coinGain: UI.settlement.coinGain || []
      };
    }
    if (UI.doneResults) {
      snap.doneResults = { results: UI.doneResults.results.map(serResult), mode: UI.doneResults.mode, coinGain: UI.doneResults.coinGain || [] };
    }
    /* 默写纸写一半刷新/切后台回来还在：题目顺序、已填答案、判分结果都存 */
    if (UI.write) {
      syncWriteAnswersFromDOM();
      snap.write = {
        lesson: UI.write.lesson, dir: UI.write.dir, order: UI.write.order,
        itemIds: UI.write.items.map(function (w) { return w.id; }),
        answers: UI.write.answers.slice(),
        graded: !!UI.write.graded,
        results: UI.write.results ? UI.write.results.slice() : null,
        correct: UI.write.correct | 0,
        showWrongOnly: !!UI.write.showWrongOnly,
        hwMode: !!UI.write.hwMode, focusIdx: UI.write.focusIdx | 0
      };
    }
    snap.writeDir = UI.writeDir;
    snap.writeOrder = UI.writeOrder;
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(snap));
  } catch (e) { /* 存不下就放弃快照，进度 DB 不受影响 */ }
}
var snapshotTimer = null;
function saveSessionSnapshotSoon() {
  if (snapshotTimer) return;
  snapshotTimer = setTimeout(function () { snapshotTimer = null; saveSessionSnapshot(); }, 250);
}
function scheduleCorrectAdvance(s) {
  /* 拼写答对后 750ms 自动下一词；若此刻在后台就等回前台再走，
     免得切出去再回来词已经换了 */
  setTimeout(function () {
    if (UI.session === s && s.phase === "correct" && document.visibilityState === "visible") advance(true);
  }, 750);
}
function restoreSessionSnapshot() {
  var raw = null;
  try { raw = window.localStorage.getItem(SESSION_KEY); } catch (e) { return; }
  if (!raw) return;
  var snap = null;
  try { snap = JSON.parse(raw); } catch (e) { return; }
  if (!snap || snap.v !== 1) return;
  if (["home", "book", "grammar", "favorites", "settings", "wallpaper", "dictation", "write"].indexOf(snap.view) >= 0) UI.view = snap.view;
  if (snap.writeDir === "kozh" || snap.writeDir === "zhko") UI.writeDir = snap.writeDir;
  if (snap.writeOrder === "shuffle" || snap.writeOrder === "pdf") UI.writeOrder = snap.writeOrder;
  if (snap.write && Array.isArray(snap.write.itemIds)) {
    var writeItems = deWords(snap.write.itemIds);
    if (writeItems && writeItems.length === snap.write.itemIds.length) {
      UI.write = {
        lesson: snap.write.lesson | 0,
        dir: snap.write.dir === "kozh" ? "kozh" : "zhko",
        order: snap.write.order === "shuffle" ? "shuffle" : "pdf",
        items: writeItems,
        answers: writeItems.map(function (_, i) {
          return (Array.isArray(snap.write.answers) && typeof snap.write.answers[i] === "string")
            ? snap.write.answers[i] : "";
        }),
        graded: !!snap.write.graded,
        results: (snap.write.graded && Array.isArray(snap.write.results) &&
          snap.write.results.length === writeItems.length)
          ? snap.write.results.map(Boolean) : null,
        correct: snap.write.correct | 0,
        confirmBlank: false, showWrongOnly: !!snap.write.showWrongOnly,
        hwMode: !!snap.write.hwMode && snap.write.dir !== "kozh",
        focusIdx: Math.min(Math.max(0, snap.write.focusIdx | 0),
          Math.max(0, writeItems.length - 1)),
        koShift: false, showKb: false
      };
      if (UI.write.graded && !UI.write.results) UI.write.graded = false;
    }
  }
  if (typeof snap.grammarLesson === "number" && GRAMMAR[snap.grammarLesson]) UI.grammarLesson = snap.grammarLesson;
  UI.bookLesson = typeof snap.bookLesson === "number" ? snap.bookLesson : null;
  UI.detailWord = snap.detailWordId ? (WORD_BY_ID[snap.detailWordId] || null) : null;
  UI.showCalendar = !!snap.showCalendar;
  UI.calendarCursor = plainObj(snap.calendarCursor).y ? snap.calendarCursor : null;
  if (!UI.showCalendar) UI.calendarCursor = UI.calendarCursor || null;
  UI.scheduled = plainObj(snap.scheduled);
  if (snap.learnPlan && Array.isArray(snap.learnPlan.groups)) {
    var groups = [], planOK = snap.learnPlan.groups.length > 0;
    for (var i = 0; i < snap.learnPlan.groups.length && planOK; i++) {
      var g = deWords(snap.learnPlan.groups[i]);
      if (!g || g.length === 0) planOK = false; else groups.push(g);
    }
    var idx = snap.learnPlan.idx | 0;
    if (planOK && idx >= 0 && idx < groups.length) {
      UI.learnPlan = {
        groups: groups, idx: idx,
        orderMode: ["normal", "shuffle", "lesson"].indexOf(snap.learnPlan.orderMode) >= 0
          ? snap.learnPlan.orderMode : "lesson",
        total: snap.learnPlan.total | 0, baseToday: snap.learnPlan.baseToday | 0,
        batch: deWords(snap.learnPlan.batch) || []
      };
    }
  }
  if (snap.spellCheckpoint) {
    var cpWords = deWords(snap.spellCheckpoint.words);
    if (cpWords && cpWords.length) {
      UI.spellCheckpoint = {
        words: cpWords, todayLearned: snap.spellCheckpoint.todayLearned | 0,
        hasNext: !!snap.spellCheckpoint.hasNext,
        coinGain: sanitizeCoinGain(snap.spellCheckpoint.coinGain),
        ten: !!snap.spellCheckpoint.ten
      };
    }
  }
  if (snap.settlement && Array.isArray(snap.settlement.results)) {
    UI.settlement = {
      results: snap.settlement.results.map(deResult).filter(Boolean),
      todayLearned: snap.settlement.todayLearned | 0,
      hasNext: !!snap.settlement.hasNext, showMeaning: !!snap.settlement.showMeaning, showList: !!snap.settlement.showList,
      coinGain: sanitizeCoinGain(snap.settlement.coinGain)
    };
  }
  if (snap.doneResults && Array.isArray(snap.doneResults.results)) {
    UI.doneResults = {
      results: snap.doneResults.results.map(deResult).filter(Boolean),
      mode: snap.doneResults.mode === "learn" ? "learn" : "review",
      coinGain: sanitizeCoinGain(snap.doneResults.coinGain)
    };
  }
  var o = snap.session;
  if (!o || ["learn", "review", "spell"].indexOf(o.mode) < 0) return;
  var words = deWords(o.wordIds);
  var queue = Array.isArray(o.queue) ? o.queue.map(deTask) : [];
  if (!words || words.length === 0 || queue.length === 0 || queue.indexOf(null) >= 0) return;
  var rounds = {};
  words.forEach(function (w, wi) {
    if (o.mode === "learn") { rounds[w.id] = ["choice", "context", "final"]; return; }
    if (o.mode === "review") { rounds[w.id] = ["judge", "listen"]; return; }
    var r = o.rounds && o.rounds[w.id];
    rounds[w.id] = (Array.isArray(r) && r.length && r.every(function (x) { return typeof x === "string"; }))
      ? r : roundsFor(o.mode, settings().spellingEnabled, wi);
  });
  /* 绿点取较新的一份：进度 DB 和快照谁后落盘听谁的（旧数据没时间戳时
     取点数多的一份），再写回 DB。之后队列按点数校准——快照里哪怕存着
     「2点却排第一关」的旧队列，恢复出来也必是第三关。
     复习绿点是本轮进度，只认快照，不和 Learn 存档绿点混 */
  var snapDots = plainObj(o.dots), dots = {};
  var hasDictState = Array.isArray(o.dictPool) || !!o.dictGroup;
  words.forEach(function (w) {
    if (o.mode === "review") {
      dots[w.id] = hasDictState ? canonicalDots(snapDots[w.id] || 0) : 0;
      return;
    }
    var p = prog(w.id);
    var dbMask = p ? canonicalDots(p.dots || 0) : null;
    var snapMask = canonicalDots(snapDots[w.id] || 0);
    var mask;
    if (dbMask === null) mask = snapMask;
    else if (p.dotsAt && snap.savedAt) mask = p.dotsAt >= snap.savedAt ? dbMask : snapMask;
    else mask = dotCount(dbMask) >= dotCount(snapMask) ? dbMask : snapMask;
    dots[w.id] = mask;
    if ((p && p.dots !== mask) || (!p && mask > 0)) saveDots(w, mask);
  });
  UI.session = {
    words: words, mode: o.mode, rounds: rounds, queue: queue,
    mistakes: plainObj(o.mistakes),
    results: (Array.isArray(o.results) ? o.results.map(deResult).filter(Boolean) : []),
    phase: ["answer", "reveal", "detail", "correct"].indexOf(o.phase) >= 0 ? o.phase : "answer",
    detailShown: plainObj(o.detailShown),
    pendingAdvance: o.pendingAdvance !== false,
    picked: typeof o.picked === "string" ? o.picked : null,
    lastCorrect: !!o.lastCorrect, flipped: plainObj(o.flipped), showMore: !!o.showMore,
    dots: dots,
    judgeChoice: typeof o.judgeChoice === "string" ? o.judgeChoice : null,
    dictPool: deWords(o.dictPool) || [],
    dictGroup: (o.dictGroup && Array.isArray(o.dictGroup.ids))
      ? { ids: o.dictGroup.ids.filter(function (id) { return WORD_BY_ID[id]; }),
          total: o.dictGroup.total | 0, done: o.dictGroup.done | 0,
          clean: o.dictGroup.clean !== false }
      : null,
    dictRewardedKeys: plainObj(o.dictRewardedKeys),
    spellInput: typeof o.spellInput === "string" ? o.spellInput : "",
    spellKey: (o.spellKey | 0) || 1,
    prevSpellAnswer: typeof o.prevSpellAnswer === "string" ? o.prevSpellAnswer : "",
    spellFresh: false,
    spellState: typeof o.spellState === "string" ? o.spellState : "idle",
    spellMine: typeof o.spellMine === "string" ? o.spellMine : "",
    hintLevel: o.hintLevel | 0,
    tileMode: !!o.tileMode, showKoKeyboard: o.showKoKeyboard !== false, koShift: !!o.koShift, hwMode: !!o.hwMode,
    tiles: Array.isArray(o.tiles) ? o.tiles.filter(function (x) { return typeof x === "string"; }) : [],
    built: Array.isArray(o.built) ? o.built.filter(function (x) { return typeof x === "string"; }) : [],
    sent: plainObj(o.sent),
    options: deWords(o.options) || [],
    optionsKey: typeof o.optionsKey === "string" ? o.optionsKey : "",
    autoplayKey: typeof o.autoplayKey === "string" ? o.autoplayKey : "",
    detailTab: typeof o.detailTab === "string" ? o.detailTab : "collocation",
    offset: o.offset | 0, total: (o.total | 0) || words.length,
    orderMode: ["normal", "shuffle", "lesson"].indexOf(o.orderMode) >= 0
      ? o.orderMode : (o.mode === "learn" ? "lesson" : null),
    fromSettlement: !!o.fromSettlement, fromCheckpoint: !!o.fromCheckpoint,
    history: (Array.isArray(o.history) ? o.history : []).map(function (h) {
      if (!h || !Array.isArray(h.queue)) return null;
      var q = h.queue.map(deTask);
      if (q.length === 0 || q.indexOf(null) >= 0) return null;
      var hDots = plainObj(h.dots), histDots = {};
      words.forEach(function (w) {
        histDots[w.id] = canonicalDots(
          hDots[w.id] !== undefined ? hDots[w.id] : dots[w.id]);
      });
      if (o.mode === "learn") {
        /* 撤销栈里的队列同样按点数定关，撤销后不会回到第一关 */
        var seenH = {};
        q = q.map(function (t, ti) {
          if (seenH[t.word.id]) return null;
          seenH[t.word.id] = true;
          if (ti === 0 && t.round === "spell") return t;
          var c = dotCount(histDots[t.word.id]);
          if (c >= 3) return null;
          return { word: t.word, round: rounds[t.word.id][c], roundIdx: c };
        }).filter(Boolean);
        if (q.length === 0) return null;
      }
      return {
        queue: q, mistakes: plainObj(h.mistakes), dots: histDots,
        dictPool: deWords(h.dictPool) || [],
        dictGroup: (h.dictGroup && Array.isArray(h.dictGroup.ids)) ? h.dictGroup : null,
        results: (Array.isArray(h.results) ? h.results.map(deResult).filter(Boolean) : [])
      };
    }).filter(Boolean)
  };
  if (o.mode === "review" && !hasDictState) {
    /* 旧版复习队列迁移：拼写任务进默写池，看词选义改听音频选义，
       绿点按所在关卡补亮 */
    var seenMig = {}, migQueue = [];
    UI.session.queue.forEach(function (t) {
      if (seenMig[t.word.id]) return;
      seenMig[t.word.id] = true;
      if (t.round === "spell") {
        UI.session.dots[t.word.id] = 3;
        UI.session.dictPool.push(t.word);
      } else if (t.round === "choice" || t.round === "listen") {
        UI.session.dots[t.word.id] = 1;
        migQueue.push({ word: t.word, round: "listen", roundIdx: 1 });
      } else {
        UI.session.dots[t.word.id] = 0;
        migQueue.push({ word: t.word, round: "judge", roundIdx: 0 });
      }
    });
    UI.session.queue = migQueue;
    UI.session.phase = "answer";
    UI.session.judgeChoice = null;
  }
  if (o.mode === "review" && UI.session.queue.length === 0 && UI.session.dictPool.length) {
    var migGroup = UI.session.dictPool.splice(0, 10);
    UI.session.dictGroup = { ids: migGroup.map(function (w) { return w.id; }),
      total: migGroup.length, done: 0, clean: true };
    UI.session.queue = migGroup.map(function (w) {
      return { word: w, round: "spell", roundIdx: 2, dict: true };
    });
    UI.session.phase = "answer";
  }
  /* 恢复校准：排队词一律按绿点数定关（2点→第三关，3点→完成移出）；
     当前题若是刚答完的揭晓/详情页则保留原题，点继续后按点数推进 */
  reconcileLearnQueue(UI.session, UI.session.phase !== "answer");
  if (UI.session.queue.length === 0) {
    var doneResults = UI.session.results;
    if (doneResults.length > 0) { onSessionFinish(doneResults); return; }
    UI.session = null;
    return;
  }
  if (UI.session.phase === "correct") scheduleCorrectAdvance(UI.session);
}
function clearSessionState() {
  UI.session = null; UI.learnPlan = null; UI.spellCheckpoint = null;
  UI.settlement = null; UI.doneResults = null; UI.scheduled = {};
  try { window.localStorage.removeItem(SESSION_KEY); } catch (e) {}
}

/* ---------- session flow (groups / checkpoint / settlement) ---------- */
function startLearn(words, orderMode) {
  if (words.length === 0) { notice("新词已经全部学完了，去 Review 复习吧"); return; }
  UI.doneResults = null; UI.settlement = null; UI.spellCheckpoint = null; UI.scheduled = {};
  var groups = [];
  for (var i = 0; i < words.length; i += 10) groups.push(words.slice(i, i + 10));
  UI.learnPlan = { groups: groups, idx: 0, total: words.length,
    orderMode: ["normal", "shuffle"].indexOf(orderMode) >= 0 ? orderMode : "lesson",
    baseToday: todayNewDone(), batch: [] };
  startSession(groups[0], "learn", { offset: 0, total: words.length, orderMode: UI.learnPlan.orderMode });
}
function startLearnLesson(lesson) {
  var words = WORDS.filter(function (w) {
    var p = prog(w.id);
    return w.lesson === lesson && !(p && p.nextReview);
  });
  if (words.length === 0) { notice("第" + lesson + "课的新词已经学完了，可以点「复习这一课」"); return; }
  startLearn(partialFirst(words), "lesson");
}
function startReviewLesson(lesson) {
  var words = WORDS.filter(function (w) {
    var p = prog(w.id);
    return w.lesson === lesson && p && p.nextReview;
  }).sort(function (a, b) { return prog(a.id).nextReview < prog(b.id).nextReview ? -1 : 1; });
  if (words.length === 0) { notice("第" + lesson + "课还没学过，先点「学这一课」吧"); return; }
  UI.doneResults = null; UI.scheduled = {};
  startSession(words.slice(0, 50), "review");
}
function startReview(words) {
  if (words.length === 0) { notice("现在没有到期的复习词，先去 Learn 学新词吧"); return; }
  UI.doneResults = null; UI.scheduled = {};
  startSession(words.slice(0, 50), "review");
}
function continueLearn(hasNext) {
  UI.settlement = null; UI.spellCheckpoint = null;
  var plan = UI.learnPlan;
  if (plan && hasNext) {
    var idx = plan.idx + 1;
    var offset = plan.groups.slice(0, idx).reduce(function (n, g) { return n + g.length; }, 0);
    plan.idx = idx;
    startSession(plan.groups[idx], "learn", { offset: offset, total: plan.total, orderMode: plan.orderMode });
  } else {
    UI.learnPlan = null;
    UI.session = null;
    render();
  }
}
/* 每学满十个新词：DB.tenPending 凑满 10 个就弹一次
   「恭喜您学习了十个单词，是否默写这十个单词」，选默写进
   拼写会话（看释义听发音默这十个，手写/键盘都能用），
   选稍后继续下一组/回首页。弹过的十个立刻从队列移除并
   落盘，刷新、重进、撤销都不会重复弹同一批。 */
function takeTenDictation() {
  if (settings().spellingEnabled === false) return null;
  if (!Array.isArray(DB.tenPending) || DB.tenPending.length < 10) return null;
  var ids = DB.tenPending.slice(0, 10);
  var words = ids.map(function (id) { return WORD_BY_ID[id]; }).filter(Boolean);
  DB.tenPending = DB.tenPending.slice(10);
  persist();
  flushPersist();
  return words.length >= 2 ? words : null;
}
function onSessionFinish(results) {
  tickStudyClock();
  var s = sess();
  var mode = s.mode, fromCheckpoint = s.fromCheckpoint, offset = s.offset;
  /* 本组学习中发的洛币在结算/拼写检查点统一提示，只提示一次 */
  var coinGain = (mode === "spell" && fromCheckpoint) ? [] : takeCoinPending();
  if (mode === "spell" && fromCheckpoint) {
    UI.session = null;
    continueLearn(UI.spellCheckpoint ? UI.spellCheckpoint.hasNext : false);
    return;
  }
  UI.session = null;
  if (mode === "spell") {
    render();
    if (coinGain.length) notice(coinGainNotice(coinGain));
    return;
  }
  if (mode === "learn" && UI.learnPlan) {
    var plan = UI.learnPlan;
    var todayLearned = plan.baseToday + offset + results.length;
    var hasNext = plan.idx + 1 < plan.groups.length;
    var tenWords = takeTenDictation();
    if (tenWords) {
      plan.batch = [];
      UI.spellCheckpoint = { words: tenWords, todayLearned: todayLearned,
        hasNext: hasNext, coinGain: coinGain, ten: true };
    } else {
      UI.settlement = { results: results, todayLearned: todayLearned, hasNext: hasNext, showMeaning: false, showList: false, coinGain: coinGain };
    }
    render();
  } else if (mode === "learn") {
    /* 不在学习计划里学满十个（生词本里先学掉等）也弹一次 */
    var tenWords2 = takeTenDictation();
    if (tenWords2) {
      UI.spellCheckpoint = { words: tenWords2, todayLearned: todayNewDone(),
        hasNext: false, coinGain: coinGain, ten: true };
      render();
    } else {
      UI.doneResults = { results: results, mode: mode, coinGain: coinGain };
      render();
    }
  } else {
    UI.doneResults = { results: results, mode: mode, coinGain: coinGain };
    render();
  }
}

/* ---------- study rendering ---------- */
function contextExampleHTML(word, showTranslation) {
  var ex = exampleOf(word);
  if (!ex) return '<div class="example-card"><p class="muted" style="margin:0">例句暂不可用</p></div>';
  return '<div class="example-card">' +
    '<p class="example-ko">' + boldTarget(ex.ko, word) + "</p>" +
    '<div style="margin-top:.75rem;display:flex;align-items:center;gap:.5rem">' +
    speakerBtn(ex.ko, "朗读例句 (S)") + speakerBtn(ex.ko, "慢速朗读例句", true) + keyChip("S") + "</div>" +
    (showTranslation ? '<p class="example-zh animate-pop">' + esc(ex.zh) + "</p>" : "") +
    "</div>";
}
var KO_ROW1 = "ㅂㅈㄷㄱㅅㅛㅕㅑㅐㅔ".split("");
var KO_ROW2 = "ㅁㄴㅇㄹㅎㅗㅓㅏㅣ".split("");
var KO_ROW3 = "ㅋㅌㅊㅍㅠㅜㅡ".split("");
var KO_SHIFTED = { "ㅂ": "ㅃ", "ㅈ": "ㅉ", "ㄷ": "ㄸ", "ㄱ": "ㄲ", "ㅅ": "ㅆ", "ㅐ": "ㅒ", "ㅔ": "ㅖ" };
function koreanKeyboardHTML() {
  var s = UI.dict || (UI.view === "write" ? UI.write : null) || sess();
  function letterKey(jamo) {
    var shown = s.koShift ? (KO_SHIFTED[jamo] || jamo) : jamo;
    return '<button type="button" class="kb-key" aria-label="韩语按键 ' + shown +
      '" data-action="ko-key" data-jamo="' + shown + '">' + shown + "</button>";
  }
  return '<div class="ko-kb' + studyPopClass() + '" role="group" aria-label="韩语键盘">' +
    '<div class="kb-row">' + KO_ROW1.map(letterKey).join("") + "</div>" +
    '<div class="kb-row indent">' + KO_ROW2.map(letterKey).join("") + "</div>" +
    '<div class="kb-row">' +
    '<button type="button" class="kb-fn' + (s.koShift ? " on" : "") + '" aria-label="双辅音切换 (Shift)" aria-pressed="' +
    s.koShift + '" data-action="ko-shift">' + icon("shift", 22, s.koShift) + "</button>" +
    KO_ROW3.map(letterKey).join("") +
    '<button type="button" class="kb-fn" aria-label="退格" data-action="ko-back">' + icon("del", 22) + "</button></div>" +
    '<div class="kb-row">' +
    '<button type="button" class="kb-fn" aria-label="清空输入" data-action="ko-clear">清空</button>' +
    '<button type="button" class="kb-fn kb-space" aria-label="空格" data-action="ko-space">空格</button>' +
    "</div></div>";
}
var similarCache = {};
function similarWordsOf(word) {
  if (similarCache[word.id]) return similarCache[word.id];
  var out = WORDS.filter(function (w) {
    return w.id !== word.id && w.pos === word.pos &&
      w.meaning.split("").some(function (ch) { return ch >= "一" && word.meaning.indexOf(ch) >= 0; });
  }).slice(0, 6);
  similarCache[word.id] = out;
  return out;
}
function detailPageHTML(word) {
  var s = sess();
  var ex = exampleOf(word);
  var fav = isFavorite(word.id);
  var meanings = word.meaning.split(/[，,、；;]/).map(function (m) { return m.trim(); }).filter(Boolean);
  var lessonWords = lessonWordsOf(word.lesson).filter(function (w) { return w.id !== word.id; });
  var similar = similarWordsOf(word);
  var tab = s.detailTab;
  var tabBody = "";
  if (tab === "collocation") {
    tabBody = collocationRowsHTML(word, "1.125rem");
  } else if (tab === "lesson") {
    tabBody = '<div style="display:flex;flex-wrap:wrap;gap:.625rem 1.25rem">' + lessonWords.map(function (w) {
      return '<button type="button" aria-label="播放 ' + esc(w.ko) + ' 发音" data-action="speak" data-text="' + esc(w.ko) +
        '" style="text-align:left;font-size:1.125rem"><span class="dashed">' + esc(w.ko) + "</span>" +
        '<span class="small" style="margin-left:.5rem;opacity:.75">' + esc(w.meaning) + "</span></button>";
    }).join("") + "</div>";
  } else {
    tabBody = similar.length ? similar.map(function (w) {
      return '<p style="margin:0 0 .75rem;font-size:1.125rem">' +
        '<button type="button" class="dashed" aria-label="播放 ' + esc(w.ko) + ' 发音" data-action="speak" data-text="' +
        esc(w.ko) + '" style="text-align:left;font-size:1.125rem">' + esc(w.ko) + "</button>" +
        '<span style="margin-left:.75rem;opacity:.85">' + esc(POS_ABBR[w.pos] || w.pos) + " " + esc(w.meaning) + "</span></p>";
    }).join("") : '<p class="muted" style="margin:0">词书里暂无近义词</p>';
  }
  var tabs = [["collocation", "词组搭配"], ["lesson", "同课词"], ["similar", "近义"]];
  return '<div class="study-col' + studyPopClass() + '" style="padding-top:5vh">' +
    '<div style="display:flex;align-items:center;gap:.25rem">' +
    '<button type="button" aria-label="播放 ' + esc(word.ko) + ' 发音" data-action="speak" data-text="' + esc(word.ko) +
    '" class="big-word" style="text-align:left">' + esc(word.ko.split("").join("·").replace(/· ·/g, " ")) + "</button>" +
    '<span style="margin-top:1rem">' + passDots(s.dots[word.id] || 0) + "</span>" +
    "</div>" +
    '<div class="word-meta">' + speakerBtn(word.ko, "播放 " + word.ko + " 发音") +
    '<span class="muted">/' + esc(romanize(word.ko)) + '/</span>' +
    '<span class="small muted">第' + word.lesson + "课</span></div>" +
    '<p style="margin:1.5rem 0 0;display:flex;flex-wrap:wrap;align-items:baseline;gap:.25rem 1rem;font-size:1.25rem">' +
    '<span class="muted" style="font-size:1rem">' + esc(POS_ABBR[word.pos] || word.pos) + "</span>" +
    meanings.map(function (m) { return '<span class="dashed">' + esc(m) + "</span>"; }).join("") + "</p>" +
    '<div class="example-card" style="margin-top:2rem">' +
    (ex
      ? '<p class="example-ko">' + boldTarget(ex.ko, word) + "</p>" +
        '<p class="example-zh">' + esc(ex.zh) + "</p>" +
        '<div style="margin-top:.75rem;display:flex;justify-content:flex-end">' +
        '<button type="button" aria-label="朗读例句 (S)" data-action="speak" data-text="' + esc(ex.ko) +
        '" class="pill pill-glass" style="padding:.375rem .75rem;min-height:36px">' + icon("volume", 16) + keyChip("S") + "</button></div>"
      : '<p class="muted" style="margin:0">例句暂不可用</p>') +
    "</div>" +
    '<div class="detail-tabs-card"><div style="flex:1">' + tabBody + "</div>" +
    '<div style="margin-top:1.5rem;display:flex;flex-wrap:wrap;align-items:center;gap:.5rem">' +
    tabs.map(function (t) {
      return '<button type="button" class="tab-btn' + (tab === t[0] ? " on" : "") + '" aria-label="页签 ' + t[1] +
        '" data-action="detail-tab" data-tab="' + t[0] + '">' + t[1] + "</button>";
    }).join("") +
    '<span class="keychip" style="margin-left:0">J / K</span><span style="flex:1"></span>' +
    '<button type="button" aria-label="' + (fav ? "移出生词本 (N)" : "加入生词本 (N)") + '" data-action="fav" data-id="' +
    esc(word.id) + '" class="muted" style="display:flex;align-items:center;border-radius:999px;padding:.375rem .5rem;' +
    (fav ? "color:var(--accent)" : "") + '">' + icon("notebook", 17) + keyChip("N") + "</button>" +
    '<button type="button" aria-label="同课词典 (D)" data-action="detail-tab" data-tab="lesson" class="pill pill-glass" style="padding:.375rem .75rem;min-height:36px">' +
    icon("book", 16) + keyChip("D") + "</button>" +
    "</div></div></div>";
}
/* 复习关卡标签：第一关认识/模糊/不认识，第二关听音频选意思，
   第三关十个一组统一默写（显示本组进度） */
function reviewRoundChip(s, task) {
  if (s.mode !== "review") return "";
  var label = task.round === "judge" ? "复习 · 第一关"
    : task.round === "listen" ? "复习 · 第二关"
    : task.dict && s.dictGroup
      ? "复习 · 第三关默写 " + (s.dictGroup.done + 1) + "/" + s.dictGroup.total +
        (s.dictGroup.total === 10 ? " · 全对 +30 洛币" : "")
      : "复习 · 拼写练习";
  return '<span class="round-chip">' + esc(label) + "</span>";
}
function studyHTML() {
  var s = sess(), task = curTask();
  if (!task) return "";
  var word = task.word, phase = s.phase, round = task.round;
  /* 复习时过了前两关、等默写的词也算进度，顶部数字不倒退 */
  var completed = s.results.length + (s.dictPool ? s.dictPool.length : 0) +
    (s.dictGroup ? s.dictGroup.total - s.dictGroup.done : 0);
  var fav = isFavorite(word.id);
  var rate = settings().rate;
  var spellPanel = round === "spell" && phase === "answer" && !s.tileMode &&
    (s.hwMode || s.showKoKeyboard);
  var html = '<div class="screen" style="background:' + fogBg() + '">';
  html += '<div class="study-top"><div style="display:flex;align-items:center;gap:.5rem">' +
    '<button type="button" class="icon-btn" aria-label="退出本组" data-action="exit-session">' + icon("chevL", 22) + "</button>" +
    '<span class="small muted" style="font-weight:500">' + (completed + s.offset) + "/" + s.total + "</span></div>";
  if (s.words.length <= 30) {
    html += '<div class="progress-dots" aria-hidden="true">' + s.words.map(function (w, i) {
      return '<i class="' + (i < completed ? "done" : i === completed ? "cur" : "") + '"></i>';
    }).join("") + "</div>";
  }
  html += '<div class="study-tools">' +
    '<button type="button" aria-label="撤销上一步 (Alt+Space)" data-action="undo">' + icon("undo", 18) + keyChip("Alt Space") + "</button>" +
    '<button type="button" aria-label="' + (fav ? "移出生词本 (C)" : "收藏到生词本 (C)") + '" data-action="fav" data-id="' +
    esc(word.id) + '">' + icon("star", 19, fav) + keyChip("C") + "</button>" +
    '<button type="button" aria-label="拼写这个词 (F)" data-action="jump-spell">' +
    '<span style="font-size:1rem;font-weight:600;text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:4px">abc</span>' +
    keyChip("F") + "</button>" +
    '<button type="button" aria-label="标记为熟词 (Del)" data-action="mastered">' +
    '<span style="font-size:1.125rem;font-weight:700;line-height:1">熟</span>' + keyChip("Del") + "</button>" +
    '<button type="button" class="icon-btn" aria-label="更多：查看例句" data-action="toggle-more">' + icon("more", 20) + "</button>" +
    "</div></div>";
  html += '<div class="study-body' + (spellPanel ? " compact-bottom" : "") + '">';
  if (phase === "detail") {
    html += detailPageHTML(word);
  } else if (round === "judge") {
    html += '<div class="study-col' + studyPopClass() + '" style="padding-top:10vh">' +
      reviewRoundChip(s, task) +
      '<div style="display:flex;align-items:center;gap:.25rem;margin-top:.75rem"><p class="big-word">' + esc(word.ko) + "</p>" +
      '<span style="margin-top:1rem">' + passDots(s.dots[word.id] || 0) + "</span></div>" +
      '<div class="word-meta">' + speakerBtn(word.ko, "播放 " + word.ko + " 发音") +
      '<span class="muted">/' + esc(romanize(word.ko)) + "/</span></div>";
    if (phase === "answer") {
      html += '<div class="blank-lines" aria-hidden="true"><i style="width:18rem;max-width:80vw"></i><i style="width:13rem;max-width:60vw"></i></div>';
    } else {
      html += '<div class="animate-pop" style="margin-top:2rem;max-width:36rem">' +
        '<p style="margin:0;font-size:1.25rem"><span class="small muted" style="margin-right:.5rem">' +
        esc(POS_ABBR[word.pos] || word.pos) + "</span>" + esc(word.meaning) + "</p>" +
        '<p class="small muted" style="margin:.25rem 0 0">第' + word.lesson + "课</p>" +
        '<div style="margin-top:1.25rem">' + exampleBlock(word) + "</div></div>";
    }
    html += "</div>";
  } else if (round === "choice" || round === "listen") {
    html += '<div class="study-col' + studyPopClass() + '">';
    if (round === "choice") {
      html += '<div style="display:flex;align-items:center;gap:.25rem"><p class="big-word">' + esc(word.ko) + "</p>" +
        (s.mode === "learn"
          ? '<span style="margin-top:1rem">' + passDots(s.dots[word.id] || 0) + "</span>"
          : '<button type="button" aria-label="更多：查看例句" data-action="toggle-more" class="muted" style="margin-top:.75rem">' +
            icon("moreV", 22) + "</button>") + "</div>" +
        '<div class="word-meta">' + speakerBtn(word.ko, "播放 " + word.ko + " 发音") +
        '<span class="muted">/' + esc(romanize(word.ko)) + "/</span></div>" +
        '<p class="small muted" style="margin-top:1.5rem">先回想词义再选择，想不起来「看答案」</p>';
    } else {
      html += (s.mode === "review" ? reviewRoundChip(s, task) : "") +
        '<p class="muted" style="margin:' + (s.mode === "review" ? ".75rem" : "0") +
        ' 0 0;font-size:1.125rem">听发音，选出正确释义</p>' +
        '<div style="margin-top:1rem;display:flex;align-items:center;gap:.75rem">' +
        '<button type="button" class="listen-btn" aria-label="播放发音" data-action="speak" data-text="' + esc(word.ko) + '">' +
        icon("volume", 30) + "</button>" + speakerBtn(word.ko, "慢速重播", true) +
        (s.mode === "review" ? passDots(s.dots[word.id] || 0) : "") + "</div>" +
        (phase !== "answer"
          ? '<p class="animate-pop" style="margin:1.25rem 0 0;font-size:2.25rem;font-weight:700">' + esc(word.ko) +
            '<span class="muted" style="margin-left:.75rem;vertical-align:middle;font-size:1rem;font-weight:400">/' +
            esc(romanize(word.ko)) + "/</span></p>"
          : "") +
        '<p class="small muted" style="margin-top:1.5rem">先回想词义再选择，想不起来「看答案」</p>';
    }
    if (s.showMore) {
      html += '<div class="animate-pop glass" style="margin-top:1.5rem;max-width:36rem;border-radius:1rem;padding:1rem">' +
        '<p class="small muted" style="margin:0 0 .5rem">第' + word.lesson + "课 · " +
        esc(POS_ABBR[word.pos] || word.pos) + " " + esc(word.meaning) + "</p>" + exampleBlock(word) + "</div>";
    }
    html += '<div style="margin-top:2rem;width:100%">' + s.options.map(function (opt, i) {
      var isCorrect = opt.id === word.id;
      var revealed = phase !== "answer" && !!s.flipped[opt.id];
      var cls = "option" + (revealed ? (isCorrect ? " right" : " wrong") : "") +
        (revealed && s.picked === opt.id && !isCorrect ? " animate-shake" : "");
      var inner = revealed
        ? '<span class="ko">' + esc(opt.ko) + '</span><span class="mean" style="opacity:.8">' +
          esc(POS_ABBR[opt.pos] || opt.pos) + " " + esc(opt.meaning) + "</span>"
        : '<span class="pos">' + esc(POS_ABBR[opt.pos] || opt.pos) + '</span><span class="mean">' + esc(opt.meaning) + "</span>";
      return '<div class="' + cls + '">' +
        '<button type="button" data-action="option" data-id="' + esc(opt.id) +
        '" aria-label="' + (revealed ? "播放 " + esc(opt.ko) + " 发音"
          : phase === "answer" ? "选项 " + (i + 1) + "：" + esc(opt.meaning)
          : "翻转选项 " + (i + 1) + " 查看对应单词") +
        '">' + inner + "</button>" +
        (!revealed ? '<span class="num">' + (i + 1) + "</span>" : "") +
        (revealed && isCorrect
          ? '<button type="button" class="fav-note" aria-label="' + (fav ? "移出生词本 (N)" : "加入生词本 (N)") +
            '" data-action="fav" data-id="' + esc(word.id) + '" style="' + (fav ? "color:var(--accent)" : "") + '">' +
            icon("notebook", 14) + keyChip("N") + "</button>"
          : "") +
        "</div>";
    }).join("") + "</div></div>";
  } else if (round === "context") {
    html += '<div class="study-col' + studyPopClass() + '">' +
      '<div style="display:flex;align-items:center;gap:.25rem"><p class="big-word">' + esc(word.ko) + "</p>" +
      '<span style="margin-top:1rem">' + passDots(s.dots[word.id] || 0) + "</span></div>" +
      '<div class="word-meta">' + speakerBtn(word.ko, "播放 " + word.ko + " 发音") +
      '<span class="muted">/' + esc(romanize(word.ko)) + "/</span></div>";
    if (phase === "answer") {
      html += '<div class="blank-lines" aria-hidden="true"><i style="width:18rem;max-width:80vw"></i><i style="width:13rem;max-width:60vw"></i></div>';
    } else {
      html += '<p class="animate-pop" style="margin:2rem 0 0;font-size:1.25rem"><span class="small muted" style="margin-right:.5rem">' +
        esc(POS_ABBR[word.pos] || word.pos) + "</span>" + esc(word.meaning) + "</p>";
    }
    html += contextExampleHTML(word, phase !== "answer");
    if (phase === "answer") {
      html += '<div class="hint-zone">' +
        '<button type="button" class="hint-btn" aria-label="提示一下：播放读音 (T)" data-action="speak" data-text="' + esc(word.ko) + '">' +
        icon("bulb", 24) + "</button>" +
        '<p class="small muted" style="margin:.5rem 0 0">提示一下' + keyChip("T") + "</p></div>";
    }
    html += "</div>";
  } else if (round === "final") {
    html += '<div class="study-col' + studyPopClass() + '">' +
      '<div style="display:flex;align-items:center;gap:.25rem"><p class="big-word">' + esc(word.ko) + "</p>" +
      '<span style="margin-top:1rem">' + passDots(s.dots[word.id] || 0) + "</span></div>" +
      '<div class="word-meta">' + speakerBtn(word.ko, "播放 " + word.ko + " 发音") +
      '<span class="muted">/' + esc(romanize(word.ko)) + "/</span></div>";
    if (phase === "answer") {
      html += '<div class="blank-lines" aria-hidden="true"><i style="width:18rem;max-width:80vw"></i><i style="width:13rem;max-width:60vw"></i></div>';
    } else {
      html += '<div class="animate-pop" style="margin-top:2rem;max-width:36rem">' +
        '<p style="margin:0;font-size:1.25rem"><span class="small muted" style="margin-right:.5rem">' +
        esc(POS_ABBR[word.pos] || word.pos) + "</span>" + esc(word.meaning) + "</p>" +
        '<div style="margin-top:1.25rem">' + exampleBlock(word) + "</div></div>";
    }
    html += "</div>";
  } else if (round === "spell") {
    var syllables = word.ko.replace(/\s/g, "").split("");
    var hintText = s.hintLevel > 0
      ? syllables.map(function (c, i) { return i < s.hintLevel ? c : "○"; }).join(" ") : "";
    html += '<div class="spell-col' + (spellPanel ? " spell-compact" : "") + studyPopClass() + '"><div class="spell-flex"><div style="display:flex;flex-direction:column;align-items:center">' +
      (s.mode === "review"
        ? '<div style="display:flex;align-items:center;gap:.75rem;margin-bottom:.75rem">' +
          reviewRoundChip(s, task) + passDots(s.dots[word.id] || 0) + "</div>"
        : "") +
      '<p style="margin:0;font-size:1.25rem"><span class="muted" style="margin-right:.5rem">' +
      esc(POS_ABBR[word.pos] || word.pos) + "</span>" + esc(word.meaning) +
      '<button type="button" aria-label="播放发音" data-action="speak" data-text="' + esc(word.ko) +
      '" style="margin-left:.75rem;display:inline-flex;border-radius:999px;background:rgba(0,0,0,.08);padding:.5rem;vertical-align:middle;min-height:36px">' +
      icon("volume", 16) + "</button></p>";
    if (phase === "answer") {
      if (!s.tileMode) {
        html += '<input id="spell-input" class="spell-input" name="spell-q' + (s.spellKey || 0) +
          '" data-spell-key="' + (s.spellKey || 0) + '" aria-label="输入韩语拼写" value="' + esc(s.spellInput) +
          '" placeholder="输入韩语拼写" lang="ko" enterkeyhint="done" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false"' +
          (s.hwMode ? ' inputmode="none"' : "") + " />";
      } else {
        html += '<div><div class="tile-box">' +
          (s.built.length === 0 ? '<span class="small muted">点下方音节拼出单词</span>' : "") +
          s.built.map(function (c, i) {
            return '<button type="button" class="tile-built" aria-label="移除音节 ' + esc(c) +
              '" data-action="tile-remove" data-i="' + i + '">' + esc(c) + "</button>";
          }).join("") + "</div>" +
          '<div style="margin-top:1.25rem;display:flex;flex-wrap:wrap;justify-content:center;gap:.5rem">' +
          s.tiles.map(function (c) {
            return '<button type="button" class="tile" aria-label="选择音节 ' + esc(c) +
              '" data-action="tile-pick" data-s="' + esc(c) + '">' + esc(c) + "</button>";
          }).join("") + "</div></div>";
      }
      if (hintText) {
        html += '<p class="muted" style="margin:1.5rem 0 0;font-size:1.5rem;letter-spacing:.3em">' + esc(hintText) + "</p>";
      }
      html += '<div style="margin-top:1.75rem;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:.5rem 1.5rem">' +
        (!s.tileMode
          ? '<button type="button" aria-pressed="' + (!s.hwMode && s.showKoKeyboard) + '" data-action="toggle-kb" class="small muted" style="display:flex;align-items:center;gap:.375rem;text-decoration:underline;text-underline-offset:4px">' +
            icon("keyboard", 16) + (!s.hwMode && s.showKoKeyboard ? "收起韩语键盘" : "打开韩语键盘") + "</button>" +
            '<button type="button" aria-pressed="' + !!s.hwMode + '" data-action="toggle-hw" class="small muted" style="display:flex;align-items:center;gap:.375rem;text-decoration:underline;text-underline-offset:4px">' +
            icon("pen", 16) + (s.hwMode ? "收起手写板" : "手写输入") + "</button>"
          : "") +
        '<button type="button" data-action="toggle-tile" class="small muted" style="text-decoration:underline;text-underline-offset:4px">' +
        (s.tileMode ? "切换到键盘输入" : "用音节拼图") + "</button></div>";
    } else {
      html += '<div class="animate-pop" style="margin-top:2.5rem">' +
        '<p style="margin:0;font-size:3rem;font-weight:700;color:' +
        (phase === "correct" ? "var(--accent)" : "var(--danger)") + '">' + esc(word.ko) + "</p>" +
        '<p class="muted" style="margin:.5rem 0 0">/' + esc(romanize(word.ko)) + "/</p>" +
        (phase === "reveal"
          ? '<p class="small muted" style="margin:.75rem 0 0">' +
            (s.spellState === "gaveup" ? "记住这个拼写，稍后会再考一次" : "拼写不对，稍后会再考一次") + "</p>" +
            spellMineHTML(s.spellMine || "", word.ko)
          : "") +
        '<div style="margin:1.5rem auto 0;max-width:36rem;text-align:left">' + exampleBlock(word) + "</div></div>";
    }
    html += "</div>";
    if (phase === "answer" && !s.tileMode && s.hwMode) html += handwritingHTML();
    else if (phase === "answer" && !s.tileMode && s.showKoKeyboard) html += koreanKeyboardHTML();
    html += "</div></div>";
  }
  html += "</div>";
  /* bottom controls：手写/键盘打开时进文档流，排在撤销/清空/退格下方不重叠 */
  html += '<div class="study-bottom' + (spellPanel ? " in-flow" : "") + '">';
  if (round === "judge" && phase === "answer") {
    html += '<div class="small muted" style="margin-bottom:2.5rem;text-align:center;line-height:1.6">' +
      "<p style=\"margin:0\">瞬间想起词义，选「认识」</p><p style=\"margin:0\">思考后想起词义，选「模糊」</p></div>" +
      '<div class="judge-row">' +
      '<button type="button" class="judge-btn" data-action="judge" data-choice="know"><span class="t">认识</span>' + keyChip("Q") +
      '<span class="bar" style="background:#0aa37e"></span></button>' +
      '<button type="button" class="judge-btn" style="text-align:center" data-action="judge" data-choice="fuzzy"><span class="t">模糊</span>' + keyChip("W") +
      '<span class="bar" style="background:#f5b921;margin-left:auto;margin-right:auto"></span></button>' +
      '<button type="button" class="judge-btn" style="text-align:right" data-action="judge" data-choice="forgot"><span class="t">不认识</span>' + keyChip("E") +
      '<span class="bar" style="background:#e5484d;margin-left:auto"></span></button></div>';
  } else if (round === "final" && phase === "answer") {
    html += '<p class="small muted" style="margin:0 0 2.5rem;text-align:center">本词最后一关😉：请在无提示的情况下判断</p>' +
      '<div class="judge-row">' +
      '<button type="button" class="judge-btn" data-action="context" data-know="1"><span class="t">认识</span>' + keyChip("Q") +
      '<span class="bar" style="background:#0aa37e"></span></button>' +
      '<button type="button" class="judge-btn" style="text-align:right" data-action="context" data-know="0"><span class="t">不认识</span>' + keyChip("E") +
      '<span class="bar" style="background:#e5484d;margin-left:auto"></span></button></div>';
  } else if (round === "context" && phase === "answer") {
    html += '<div class="judge-row">' +
      '<button type="button" class="judge-btn" data-action="context" data-know="1"><span class="t">认识</span>' + keyChip("Q") +
      '<span class="bar" style="background:#0aa37e"></span></button>' +
      '<button type="button" class="judge-btn" style="text-align:right" data-action="context" data-know="0"><span class="t">不认识</span>' + keyChip("E") +
      '<span class="bar" style="background:#e5484d;margin-left:auto"></span></button></div>';
  } else if (round === "spell" && phase === "answer") {
    html += '<div class="judge-row" style="align-items:flex-end">' +
      '<button type="button" class="round-btn" aria-label="放弃拼写 (Esc)" data-action="spell-giveup">' + icon("x", 22) + keyChip("Esc") + "</button>" +
      '<button type="button" class="round-btn" aria-label="提示 (Alt+T)" data-action="spell-hint">' + icon("bulb", 22) + keyChip("Alt T") + "</button>" +
      '<button type="button" class="round-btn" aria-label="确认提交 (回车)" data-action="spell-submit">' + icon("check", 22) + keyChip("↵") + "</button></div>";
  } else if ((round === "choice" || round === "listen") && phase === "answer") {
    html += '<div class="center-btn"><button type="button" class="continue-btn" data-action="show-answer">' +
      '<span class="t">看答案</span>' + keyChip("Space") + '<span class="bar" style="background:#e5484d"></span></button></div>';
  } else if (phase === "reveal") {
    html += '<div class="center-btn"><button type="button" class="continue-btn" data-action="continue">' +
      '<span class="t">继续</span>' + keyChip("Space") + '<span class="bar"></span></button></div>';
  } else if (phase === "detail") {
    html += '<div class="center-btn"><button type="button" class="continue-btn" data-action="next-detail">' +
      '<span class="t">下一词</span>' + keyChip("Space") + '<span class="bar"></span></button></div>';
  } else if (phase === "correct") {
    html += '<p class="animate-pop" style="margin:0;text-align:center;font-size:1.125rem;font-weight:500;color:var(--accent)">答对了</p>';
  }
  html += "</div></div>";
  return html;
}
var spellPoolCache = {};
function spellPoolOf(lesson) {
  if (spellPoolCache[lesson]) return spellPoolCache[lesson];
  var pool = lessonWordsOf(lesson).reduce(function (acc, w) {
    return acc.concat(w.ko.replace(/\s/g, "").split(""));
  }, []);
  spellPoolCache[lesson] = pool;
  return pool;
}
function prepareTask() {
  var s = sess(), task = curTask();
  if (!task) return;
  var word = task.word;
  /* 手写识别上下文：正在拼的词 + 已输入部分，候选排序时优先本词音节 */
  HW.context = task.round === "spell" ? word.ko : "";
  HW.typed = s.spellInput || "";
  var key = task.word.id + "|" + task.round + "|" + s.queue.length + "|" + s.results.length;
  if ((task.round === "choice" || task.round === "listen") && s.optionsKey !== key) {
    s.options = optionWords(word, WORDS);
    s.optionsKey = key;
  }
  /* warm the packs this task (and the next) will need, in idle time */
  prefetchText(word.ko);
  if (task.round === "context" || s.phase === "detail") prefetchWordAudio(word, s.phase === "detail");
  if (s.queue[1]) prefetchText(s.queue[1].word.ko);
  if (s.phase === "answer" && s.autoplayKey !== key) {
    s.autoplayKey = key;
    if (settings().autoPlay) {
      speakKorean(word.ko, settings().rate);
      if (task.round === "context") {
        var ex = exampleOf(word);
        if (ex) {
          var ko = ex.ko, rate = settings().rate, sessRef = s;
          setTimeout(function () {
            if (UI.session === sessRef && sessRef.phase === "answer") speakKoreanQueued(ko, rate);
          }, 700);
        }
      }
    }
    if (task.round === "spell") {
      var syllables = word.ko.replace(/\s/g, "").split("");
      var extras = shuffle(spellPoolOf(word.lesson)
        .filter(function (c) { return syllables.indexOf(c) < 0; })).slice(0, 2);
      s.tiles = shuffle(syllables.concat(extras));
    }
  }
}

/* ---------- checkpoint & settlement ---------- */
/* 结算徽章：自绘 SVG（环绕文字 + 麦穗 + 冰淇淋杯），同风格不复制原图 */
var settleBadgeSeq = 0;
function settleBadgeSVG() {
  var id = "sb" + (++settleBadgeSeq);
  var leaves = "";
  for (var side = 0; side < 2; side++) {
    for (var i = 0; i < 11; i++) {
      var t = i / 10;
      var deg = side === 0 ? 246 - t * 128 : 294 + t * 128;
      var ang = deg * Math.PI / 180;
      var r = 88;
      var x = 120 + r * Math.cos(ang), y = 120 - r * Math.sin(ang);
      var rot = side === 0 ? 66 - t * 118 : -66 + t * 118;
      var fill = i % 2 ? "#f3c9a8" : "#f6d9a0";
      leaves += '<ellipse cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" rx="11" ry="5" fill="' + fill +
        '" opacity=".85" transform="rotate(' + rot.toFixed(0) + " " + x.toFixed(1) + " " + y.toFixed(1) + ')"/>';
    }
  }
  var petals = "";
  for (var p = 0; p < 8; p++) {
    var pa = p * Math.PI / 4;
    petals += '<circle cx="' + (120 + 44 * Math.cos(pa)).toFixed(1) + '" cy="' + (122 + 44 * Math.sin(pa)).toFixed(1) +
      '" r="26" fill="#fde9dc"/>';
  }
  return '<svg class="settle-badge" viewBox="0 0 240 240" role="img" aria-label="学习计划完成徽章">' +
    "<defs>" +
    '<path id="' + id + '-ring" d="M120,120 m-106,0 a106,106 0 1,1 212,0 a106,106 0 1,1 -212,0"/>' +
    '<linearGradient id="' + id + '-scoop" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="#f9e7ba"/><stop offset="1" stop-color="#eec27a"/></linearGradient>' +
    '<linearGradient id="' + id + '-bowl" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="#f4f5f6"/><stop offset=".55" stop-color="#c9ced2"/><stop offset="1" stop-color="#9aa1a7"/></linearGradient>' +
    "</defs>" +
    '<text font-size="16.5" font-weight="700" letter-spacing="3.5" fill="#eebd63" opacity=".65">' +
    '<textPath href="#' + id + '-ring">LEARNING PLAN COMPLETED · LEARNING PLAN COMPLETED ·</textPath></text>' +
    leaves + petals +
    '<circle cx="120" cy="122" r="52" fill="#fde9dc"/>' +
    '<g>' +
    '<rect x="140" y="76" width="7" height="34" rx="3.5" fill="#d9a05f" transform="rotate(24 143 93)"/>' +
    '<rect x="150" y="80" width="7" height="30" rx="3.5" fill="#c98d47" transform="rotate(38 153 95)"/>' +
    '<circle cx="120" cy="104" r="27" fill="url(#' + id + '-scoop)"/>' +
    '<circle cx="102" cy="118" r="10" fill="url(#' + id + '-scoop)"/>' +
    '<circle cx="120" cy="122" r="11" fill="url(#' + id + '-scoop)"/>' +
    '<circle cx="138" cy="118" r="10" fill="url(#' + id + '-scoop)"/>' +
    '<ellipse cx="110" cy="94" rx="10" ry="6" fill="#fff6dd" opacity=".8" transform="rotate(-24 110 94)"/>' +
    '<path d="M84 126 h72 c-3 16 -16 26 -36 26 c-20 0 -33 -10 -36 -26 z" fill="url(#' + id + '-bowl)"/>' +
    '<rect x="116" y="152" width="8" height="12" fill="#aeb5ba"/>' +
    '<ellipse cx="120" cy="168" rx="20" ry="5" fill="#9aa1a7"/>' +
    "</g></svg>";
}
function coinGainHTML(gain) {
  if (!gain || !gain.length) return "";
  var total = gain.reduce(function (n, g) { return n + g.delta; }, 0);
  var why = gain.map(function (g) { return g.note + " +" + g.delta; }).join(" · ");
  return '<div class="coin-gain" role="status" aria-label="获得 ' + total + ' 洛币">' +
    '<span class="amt">' + coinIco(true) + "+" + total + ' <span style="font-size:1rem">洛币</span></span>' +
    '<span class="why">' + esc(why) + " · 余额 " + coinBalance() + "</span></div>";
}
function settleStatsHTML() {
  var st = todayStats();
  return '<div class="settle-stats">' +
    '<div class="settle-stat"><div class="n">' + st.words + "<small>词</small></div>" +
    '<div class="l">今日学习</div></div>' +
    '<div class="settle-divider"></div>' +
    '<div class="settle-stat"><div class="n">' + st.minutes + "<small>分钟</small></div>" +
    '<div class="l">今日时长</div></div></div>';
}
function checkpointHTML() {
  var cp = UI.spellCheckpoint;
  var ten = !!cp.ten;
  return '<div class="screen" role="dialog" aria-label="' +
    (ten ? "恭喜您学习了十个单词，是否默写这十个单词" : "拼写练习") +
    '" style="background:' + fogBg() + '">' +
    '<div class="animate-pop" style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0 1.5rem;text-align:center">' +
    '<p style="margin:0;font-size:3.75rem;font-weight:700;letter-spacing:.05em"><span style="text-decoration:underline;text-decoration-thickness:4px;text-underline-offset:8px">abc</span></p>' +
    (ten
      ? '<h2 style="margin:2rem 0 0;font-size:1.875rem;font-weight:700;line-height:1.5">恭喜您学习了十个单词</h2>' +
        '<p class="muted" style="margin:1rem 0 0;max-width:28rem;line-height:1.7">是否默写这十个单词？' +
        '看释义、听发音，把刚学的这十个词默出来，键盘和手写都能用。</p>'
      : '<h2 style="margin:2rem 0 0;font-size:1.875rem;font-weight:700">拼写练习</h2>' +
        '<p class="muted" style="margin:1rem 0 0;max-width:28rem;line-height:1.7">今日已学完 <strong style="color:var(--text)">' +
        cp.todayLearned + '</strong> 个词。要拼写刚学的这 <strong style="color:var(--text)">' + cp.words.length +
        "</strong> 个词吗？看释义、听发音，拼出韩语。</p>") + coinGainHTML(cp.coinGain) +
    '<p class="small muted" style="margin:.75rem 0 0">' +
    (cp.hasNext ? "默完或稍后再说，继续学下一组" : "默完或稍后再说，今天的新词就学完了") + "</p></div>" +
    '<div style="padding:0 1.5rem;padding-bottom:calc(2.5rem + max(env(safe-area-inset-bottom,0px),var(--bottom-padding,0px)))">' +
    '<div style="margin:0 auto;width:100%;max-width:28rem;display:flex;flex-direction:column;gap:.75rem">' +
    '<button type="button" data-action="checkpoint-spell" style="width:100%;border-radius:999px;background:var(--accent);color:var(--on-accent);padding:1rem;font-size:1.125rem;font-weight:600">' +
    (ten ? "默写这十个单词" : "开始拼写") +
    '<span class="keychip" style="border-color:rgba(255,255,255,.4);background:rgba(255,255,255,.2);color:inherit">↵</span></button>' +
    '<button type="button" data-action="checkpoint-skip" class="pill-glass" style="width:100%;border-radius:999px;padding:1rem;font-size:1.125rem;font-weight:500">' +
    (ten ? "稍后" : "跳过") +
    keyChip("Esc") + "</button></div></div></div>";
}
function settlementHTML() {
  var st = UI.settlement;
  var sorted = st.results.slice().sort(function (a, b) {
    return b.mistakes - a.mistakes || (a.word.ko < b.word.ko ? -1 : 1);
  });
  var wrong = st.results.filter(function (r) { return !r.mastered && r.mistakes > 0; }).length;
  var clean = st.results.filter(function (r) { return !r.mastered && r.mistakes === 0; }).length;
  var mastered = st.results.filter(function (r) { return r.mastered; }).length;
  var summary = [
    wrong > 0 ? "答错的 " + wrong + " 个已加入今日复习库，回首页点 Review 当场复习" : null,
    clean > 0 ? "答对的 " + clean + " 个明天出现在复习库" : null,
    mastered > 0 ? "熟词 " + mastered + " 个一个月后复习" : null,
    st.hasNext ? "还有下一组，点「妥了」继续" : null
  ].filter(Boolean).join(" · ");
  var list = st.showList ? '<div class="settle-list">' + sorted.map(function (r) {
      return '<div class="result-row"><span style="font-size:1.25rem;font-weight:600;color:#1d1d1f">' + esc(r.word.ko) +
        (st.showMeaning ? '<span style="margin-left:.75rem;font-size:1rem;font-weight:400;color:#8a8a8e">' + esc(r.word.meaning) + "</span>" : "") +
        '</span><span style="flex-shrink:0;text-align:right"><span style="display:block;color:#8a8a8e">' +
        (r.mastered ? "熟词" : '答错<span' + (r.mistakes > 0 ? ' style="color:#e5484d;font-weight:600"' : "") + ">" + r.mistakes + "</span>次") +
        '</span><span style="display:block;font-size:.875rem;' +
        (!r.mastered && r.mistakes > 0 ? "font-weight:500;color:#e86a17" : "color:#8a8a8e") + '">' +
        resultTimingLabel(r, "learn") + "</span></span></div>";
    }).join("") + "</div>" : "";
  return '<div class="screen settle-screen" role="dialog" aria-label="本组结算">' +
    '<div class="study-top">' +
    '<button type="button" class="icon-btn" aria-label="返回首页" data-action="settlement-back" style="color:#8a8a8e">' + icon("chevL", 24) + "</button>" +
    '<div style="display:flex;align-items:center;gap:.5rem">' +
    '<button type="button" aria-label="拼写本组单词 (F)" data-action="settlement-spell" style="display:flex;min-height:44px;align-items:center;gap:.375rem;padding:.5rem;font-size:1.125rem;font-weight:600;color:#3a3a3c">' +
    '<span style="text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:4px">abc</span>' + keyChip("F") + "</button>" +
    '<button type="button" class="icon-btn" aria-label="' + (st.showMeaning ? "隐藏释义" : "显示释义") +
    '" data-action="settlement-meaning" style="color:#8a8a8e">' + icon(st.showMeaning ? "eye" : "eyeOff", 24) + "</button></div></div>" +
    '<div class="settle-body"><div class="settle-inner animate-pop">' +
    '<div class="settle-badge-wrap">' + settleBadgeSVG() + "</div>" +
    '<h2 class="settle-title">' + (st.hasNext ? "这一组学完了！" : "今日学习计划完成！") + "</h2>" +
    settleStatsHTML() + coinGainHTML(st.coinGain) +
    (summary ? '<p class="settle-summary">' + esc(summary) + "</p>" : "") +
    '<div class="settle-tools">' +
    '<button type="button" class="settle-tool" aria-expanded="' + (st.showList ? "true" : "false") +
    '" data-action="settlement-list">' + (st.showList ? "收起答错次数" : "查看答错次数") +
    (wrong > 0 ? '<span style="color:#e5484d;font-weight:600">错 ' + wrong + " 词</span>" : "") + "</button>" +
    "</div>" + list +
    "</div></div>" +
    '<div class="settle-foot"><button type="button" class="settle-ok" data-action="settlement-continue" aria-label="' +
    (st.hasNext ? "妥了，继续下一组" : "妥了，回到首页") + '">妥了' + keyChip("↵") + "</button></div>" +
    "</div>";
}

/* ---------- render ---------- */
var appEl = document.getElementById("app");
var lastHTML = null, lastStudySig = "", lastPageKey = "", lastSheetKey = "";
var lastDetailId = null, lastCalendarOpen = false, lastDoneRef = null, lastCoinsOpen = false;
var toastEl = null, toastText = "";
function syncToast() {
  if (!UI.notice) {
    toastText = "";
    if (toastEl && toastEl.parentNode) toastEl.parentNode.removeChild(toastEl);
    return;
  }
  if (!toastEl) {
    toastEl = document.createElement("button");
    toastEl.type = "button";
    toastEl.dataset.action = "dismiss-notice";
  }
  if (toastText !== UI.notice) {
    toastText = UI.notice;
    toastEl.textContent = UI.notice;
    toastEl.className = "toast animate-pop";
  } else {
    /* 淡出途中被 render 刷到时保留 toast-out，别把快消失的提示又顶回来 */
    toastEl.className = "toast" + (toastEl.classList.contains("toast-out") ? " toast-out" : "");
  }
  if (toastEl.parentNode !== appEl) appEl.appendChild(toastEl);
}

/* ---------- 桌面小宠物 ----------
   装备形象变成站在界面底部的实体小宠物：自己蹦跳巡逻、转身、发呆、打瞌睡冒 Zzz；
   点它摸摸头冒爱心、双击转圈、长按/右键出菜单喂饼干；拎起来会倾斜摆动，
   松手带重力掉落弹跳（挤压拉伸 + 地面影子）；拖到边缘缩进探头、点它展开；
   答对庆祝连跳、答错摇头；× 或设置页开关可隐藏（位置/隐藏/缩进随 DB 持久保存）。 */
var PET_SIZE = 84;
var PET_PHRASES = [
  "안녕!（你好）", "파이팅!（加油）", "잘했어!（做得好）",
  "같이 공부하자!（一起学习吧）", "대단해!（太棒了）", "조금만 더!（再坚持一下）",
  "오늘도 힘내자!（今天也加油）", "한국어 재미있지?（韩语很有趣吧）"
];
var PET_REDUCED = false;
try { PET_REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
var petEl = null, petBody = null, petSig = null, petImg = null, petBubble = null, petShadow = null;
var petFx = null, petMenu = null, petCookie = null, petSleepBtn = null;
var petBubbleTimer = null, petDrag = null, petRAF = null, petLastT = 0;
var petMenuOpen = false, petMenuW = 0, petLastTap = 0, petLongTimer = null;
var P = null; /* 物理状态：位置/速度/倾斜/挤压/行为模式 */
function petClamp(v, max) { return Math.min(Math.max(0, v), Math.max(0, max)); }
function petFloorY() {
  var bp = 0;
  try {
    bp = parseFloat(getComputedStyle(document.documentElement)
      .getPropertyValue("--bottom-padding")) || 0;
  } catch (e) {}
  return Math.max(0, window.innerHeight - PET_SIZE - 88 - bp);
}
function petBusyUI() {
  return !!(UI.session || UI.detailWord || UI.showCalendar || UI.showCoins ||
    UI.doneResults || UI.settlement || UI.spellCheckpoint);
}
function petSay(text, ms) {
  if (!petBubble || petMenuOpen) return;
  petBubble.textContent = text;
  petBubble.classList.add("show");
  if (petBubbleTimer) clearTimeout(petBubbleTimer);
  petBubbleTimer = setTimeout(function () {
    if (petBubble) petBubble.classList.remove("show");
  }, ms || 2200);
}
function petSpawn(kind, count) {
  if (!petFx) return;
  var glyphs = { heart: "♥", star: "✦" };
  var colors = { heart: ["#ff5c8a", "#ff8fab", "#ffb3c6"], star: ["#f7b733", "#ffd166", "#ff9f45"] };
  for (var i = 0; i < count; i++) {
    var s = document.createElement("span");
    if (kind === "zzz") {
      s.className = "pet-zzz";
      s.textContent = "Z";
      s.style.fontSize = (13 + Math.random() * 9) + "px";
    } else if (kind === "crumb") {
      s.className = "pet-crumb";
      s.style.left = (34 + Math.random() * 16) + "px";
      s.style.top = (PET_SIZE - 16) + "px";
      s.style.setProperty("--dx", (Math.random() * 36 - 18) + "px");
    } else {
      s.className = "pet-particle";
      s.textContent = glyphs[kind] || "♥";
      s.style.left = (16 + Math.random() * 52) + "px";
      s.style.color = colors[kind][Math.floor(Math.random() * 3)];
      s.style.fontSize = (13 + Math.random() * 9) + "px";
      s.style.setProperty("--dx", (Math.random() * 92 - 46) + "px");
      s.style.setProperty("--rr", (Math.random() * 60 - 30) + "deg");
      s.style.animationDelay = (Math.random() * 0.14) + "s";
    }
    petFx.appendChild(s);
    (function (el) {
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 2600);
    })(s);
  }
}
function petSquash(sx, sy) { if (P) { P.sx = sx; P.sy = sy; P.sxv = 0; P.syv = 0; } }
function petTouch() { if (P) P.lastInteract = performance.now(); }
function petSavePos() {
  if (!P) return;
  var pet = ensurePet();
  pet.x = P.x / Math.max(1, window.innerWidth);
  pet.y = P.y / Math.max(1, window.innerHeight);
  persist(); flushPersist();
}
function petAria() {
  var av = equippedAvatar(), pet = ensurePet();
  if (!petEl || !av) return;
  petEl.setAttribute("aria-label", "小宠物「" + av.name + "」" +
    (pet.tucked ? "，已缩进屏幕边缘，点它展开"
      : "，点它摸摸头，双击转圈，长按喂饼干，拎起来拖动，拖到边缘会缩进去"));
}
function petInitState() {
  var pet = ensurePet();
  var x = pet.x === null ? window.innerWidth - PET_SIZE - 16
    : petClamp(pet.x * window.innerWidth, window.innerWidth - PET_SIZE);
  var y, mode;
  if (pet.tucked) {
    y = pet.y === null ? petFloorY()
      : petClamp(pet.y * window.innerHeight, window.innerHeight - PET_SIZE);
    mode = "tucked";
  } else {
    y = petFloorY() - (PET_REDUCED ? 0 : 150); /* 掉下来登场 */
    mode = PET_REDUCED ? "idle" : "air";
  }
  P = { x: x, y: y, vx: 0, vy: 0, rot: 0, rotV: 0, sx: 1, sy: 1, sxv: 0, syv: 0,
    dir: x > window.innerWidth / 2 ? -1 : 1, shownDir: 0, mode: mode,
    targetX: x, afterLand: "idle", celebrate: 0, spinT: -1, shakeT: 0, eatT: -1,
    grounded: mode === "idle", walkPause: 0, thinkAt: performance.now() + 2800,
    lastInteract: performance.now(), sleepUntil: 0, zzzAt: 0, lookUntil: 0,
    lookDir: 0, entered: mode !== "air", fxAt: 0 };
}
function petHop(vy, afterLand) {
  P.vy = vy; P.grounded = false; P.mode = "air"; P.afterLand = afterLand || "idle";
  petSquash(0.9, 1.14);
}
function petWake(say) {
  if (!P || P.mode !== "sleep") return;
  P.mode = "idle"; P.sleepUntil = 0;
  P.thinkAt = performance.now() + 2400;
  petSquash(0.9, 1.16); /* 伸懒腰 */
  if (say) petSay("잘 잤다!（睡得好香）");
}
function petSleep(until) {
  if (!P || P.mode === "drag" || P.mode === "tucked") return;
  P.mode = "sleep"; P.sleepUntil = until || 0; P.zzzAt = 0;
  petCloseMenu();
}
function petCelebrate() {
  petWake(false);
  petSpawn("star", 7); petSpawn("heart", 5);
  petSay("잘했어!（做得好）", 1900);
  if (PET_REDUCED) { petSquash(1.14, 0.88); return; }
  P.celebrate = 3;
  if (P.grounded) { P.celebrate = 2; petHop(-740, "celebrate"); }
  else P.afterLand = "celebrate";
}
function petSpin() {
  petWake(false);
  petSay("빙글빙글!（转圈圈）", 1600);
  petSpawn("star", 6);
  if (PET_REDUCED) { petSquash(1.12, 0.9); return; }
  P.spinT = 0;
  if (P.grounded) petHop(-620, "idle");
}
function petFeed() {
  petWake(false);
  if (!P || P.mode === "drag" || P.mode === "tucked") return;
  if (!P.grounded) { P.y = petFloorY(); P.vy = 0; P.grounded = true; }
  P.mode = "eat"; P.eatT = 0; P.eatBite = -1;
  petCookie.classList.add("show");
  petCookie.style.transform = "scale(1) translateY(0)";
  petSay("냠냠…（嚼嚼）", 1500);
}
function petPetHead() {
  petWake(false);
  petSpawn("heart", 6);
  petSay(PET_PHRASES[Math.floor(Math.random() * PET_PHRASES.length)]);
  if (P && P.grounded && P.mode !== "eat") petHop(-480, "idle");
  else petSquash(1.14, 0.88);
}
/* 答对庆祝连跳 + 星星爱心，答错摇头安慰（playFx 入口统一触发） */
function petReact(correct) {
  var pet = ensurePet();
  if (!petEl || !petEl.parentNode || !P || pet.hidden || pet.tucked || !equippedAvatar()) return;
  if (P.mode === "drag") return;
  petTouch();
  petCloseMenu();
  if (correct) petCelebrate();
  else {
    petWake(false);
    P.shakeT = 0.55;
    petSay("괜찮아, 다시 해 보자!（没关系，再试试）", 1900);
  }
}
function petTap() {
  var pet = ensurePet();
  petTouch();
  if (pet.tucked) { /* 缩进状态点它：探头展开，跳出来 */
    pet.tucked = null;
    if (P.y > petFloorY()) P.y = petFloorY();
    P.mode = "idle"; P.grounded = P.y >= petFloorY() - 1;
    petSavePos(); petAria();
    petSay("안녕!（你好）");
    petSpawn("heart", 4);
    if (P.grounded && !PET_REDUCED) petHop(-520, "idle");
    return;
  }
  if (P.mode === "sleep") { petWake(true); petSpawn("heart", 3); return; }
  var now = performance.now();
  if (now - petLastTap < 380) { petLastTap = 0; petSpin(); return; } /* 双击转圈 */
  petLastTap = now;
  petPetHead();
}
function petTuckOffset() {
  var pet = ensurePet(), o = { x: 0, y: 0 }, d = PET_SIZE * 0.6;
  if (pet.tucked === "left") o.x = -d;
  if (pet.tucked === "right") o.x = d;
  if (pet.tucked === "top") o.y = -d;
  if (pet.tucked === "bottom") o.y = d;
  return o;
}
function petCloseMenu() {
  petMenuOpen = false;
  if (petMenu) petMenu.classList.remove("show");
}
function petOpenMenu() {
  var pet = ensurePet();
  if (!petEl || !P || pet.tucked || pet.hidden) return;
  petTouch();
  if (petBubble) petBubble.classList.remove("show");
  if (petSleepBtn) petSleepBtn.textContent = P.mode === "sleep" ? "叫醒它" : "哄睡觉";
  petMenuOpen = true;
  petMenu.classList.add("show");
  petEl.classList.toggle("menu-below", P.y < 180);
  /* 菜单居中于宠物，但不许探出屏幕 */
  petMenuW = petMenu.offsetWidth || 250;
  var left = PET_SIZE / 2 - petMenuW / 2;
  left = Math.max(-P.x + 8, Math.min(left, window.innerWidth - P.x - petMenuW - 8));
  petMenu.style.left = left + "px";
}
function petThink(t) {
  /* 空闲大脑：巡逻 / 原地蹦 / 东张西望 / 发呆 / 偶尔小睡 */
  if (petMenuOpen || P.mode !== "idle") return;
  if (t - P.lastInteract > 45000 && !petBusyUI()) { petSleep(0); return; } /* 久不理打瞌睡 */
  if (t < P.thinkAt || PET_REDUCED) return;
  if (petBusyUI()) { P.thinkAt = t + 2000; return; } /* 学习/弹窗时安静坐着 */
  var r = Math.random();
  if (r < 0.52) {
    var maxX = Math.max(16, window.innerWidth - PET_SIZE - 8);
    var tx = 8 + Math.random() * (maxX - 8);
    if (Math.abs(tx - P.x) < 90) tx = P.x < window.innerWidth / 2 ? maxX : 8;
    P.targetX = tx;
    P.dir = tx > P.x ? 1 : -1;
    P.mode = "walk"; P.walkPause = 0.22; /* 先转身，再出发 */
    if (Math.random() < 0.1) petSay(PET_PHRASES[Math.floor(Math.random() * PET_PHRASES.length)], 1800);
  } else if (r < 0.68) {
    petHop(-540, "idle"); /* 原地蹦一下 */
    P.thinkAt = t + 2600 + Math.random() * 2600;
  } else if (r < 0.84) {
    P.lookDir = Math.random() < 0.5 ? -1 : 1; /* 东张西望 */
    P.dir = P.lookDir;
    P.lookUntil = t + 1500;
    P.thinkAt = t + 2400 + Math.random() * 2000;
  } else if (r < 0.9) {
    petSay("졸려…（好困）", 1600);
    petSleep(t + 6000 + Math.random() * 5000); /* 小睡一会儿自己醒 */
  } else {
    P.thinkAt = t + 3200 + Math.random() * 3200; /* 发呆 */
  }
}
function petLand(impact, t) {
  P.y = petFloorY();
  var sq = Math.min(0.3, impact / 2600);
  petSquash(1 + sq, 1 - sq * 0.92);
  if (P.celebrate > 0 && P.afterLand === "celebrate") {
    P.celebrate--;
    petSpawn("star", 4);
    petHop(-720, P.celebrate > 0 ? "celebrate" : "idle");
    return;
  }
  if (impact > 660 && P.afterLand === "idle" && !PET_REDUCED) {
    P.vy = -impact * 0.42; /* 摔得重就弹起来 */
    P.vx *= 0.72;
    P.grounded = false;
    if (impact > 900) petSpawn("star", 5);
    return;
  }
  P.vy = 0; P.vx = 0; P.grounded = true;
  if (P.afterLand === "walk") {
    P.mode = "walk"; P.walkPause = 0.09;
  } else {
    P.mode = "idle";
    P.thinkAt = t + 2200 + Math.random() * 2800;
    if (!P.entered) {
      P.entered = true;
      petSay("안녕!（你好）");
      petSpawn("heart", 5);
    }
    petSavePos();
  }
  P.afterLand = "idle";
}
function petStep(dt, t) {
  if (!P) return;
  var floor = petFloorY();
  /* 挤压拉伸弹簧：落地压扁、起跳拉长，都会弹回原形 */
  if (P.mode !== "drag") {
    P.sxv += ((1 - P.sx) * 190 - P.sxv * 11) * dt;
    P.syv += ((1 - P.sy) * 190 - P.syv * 11) * dt;
    P.sx += P.sxv * dt; P.sy += P.syv * dt;
  }
  if (petBusyUI() && P.mode === "walk") { P.mode = "idle"; P.thinkAt = t + 2000; }
  if (P.mode === "idle") {
    P.y = floor; P.grounded = true;
    petThink(t);
  } else if (P.mode === "walk") {
    P.y = floor; P.grounded = true;
    if (Math.abs(P.targetX - P.x) < 10) {
      P.mode = "idle";
      P.thinkAt = t + 2400 + Math.random() * 3000;
      petSavePos();
    } else {
      P.walkPause -= dt;
      if (P.walkPause <= 0) {
        P.dir = P.targetX > P.x ? 1 : -1;
        P.vx = P.dir * 118; /* 一蹦一蹦地走 */
        petHop(-430, "walk");
      }
    }
  } else if (P.mode === "air") {
    P.vy += 2400 * dt; /* 重力 */
    P.x += P.vx * dt;
    P.y += P.vy * dt;
    if (P.x < 0) { P.x = 0; P.vx = Math.abs(P.vx) * 0.55; }
    if (P.x > window.innerWidth - PET_SIZE) {
      P.x = window.innerWidth - PET_SIZE; P.vx = -Math.abs(P.vx) * 0.55;
    }
    if (P.y < 0) { P.y = 0; P.vy = Math.abs(P.vy) * 0.5; }
    if (Math.abs(P.vx) > 30) P.dir = P.vx > 0 ? 1 : -1;
    if (P.y >= floor && P.vy > 0) petLand(P.vy, t);
  } else if (P.mode === "drag") {
    var k = 1 - Math.exp(-dt * 17); /* 跟手但带一点软绵绵的滞后 */
    var nx = P.x + (petDrag.tx - P.x) * k;
    var ny = P.y + (petDrag.ty - P.y) * k;
    if (dt > 0) { P.vx = (nx - P.x) / dt; P.vy = (ny - P.y) / dt; }
    P.x = nx; P.y = ny;
    var speed = Math.hypot(P.vx, P.vy);
    var stretch = 1 + Math.min(0.17, speed / 4200);
    P.sy += (stretch - P.sy) * Math.min(1, dt * 12);
    P.sx += ((2 - stretch) - P.sx) * Math.min(1, dt * 12);
    if (Math.abs(P.vx) > 60) P.dir = P.vx > 0 ? 1 : -1;
  } else if (P.mode === "sleep") {
    P.y = floor; P.grounded = true;
    if (t > P.zzzAt) { petSpawn("zzz", 1); P.zzzAt = t + 1700; }
    if (P.sleepUntil && t > P.sleepUntil) { petWake(true); petTouch(); }
  } else if (P.mode === "eat") {
    P.y = floor; P.grounded = true;
    P.eatT += dt;
    var bite = Math.floor(P.eatT / 0.34);
    if (bite !== P.eatBite && bite <= 4) {
      P.eatBite = bite;
      petSquash(1.1, 0.9); /* 吧唧一口 */
      petSpawn("crumb", 3);
      var leftScale = [1, 0.78, 0.55, 0.32, 0][bite];
      petCookie.style.transform = "scale(" + leftScale + ") translateY(0)";
      if (bite === 4) petCookie.classList.remove("show");
    }
    if (P.eatT > 1.85) {
      P.mode = "idle"; P.eatT = -1;
      P.thinkAt = t + 2600;
      petSpawn("heart", 6);
      petSay("맛있어!（好吃）");
      petHop(-500, "idle");
    }
  }
  /* 倾斜：拎着摆动、飞行顺势、睡觉歪头、摇头、转圈 */
  if (P.spinT >= 0) {
    P.spinT += dt / 0.62;
    var e = 1 - Math.pow(1 - Math.min(1, P.spinT), 3);
    P.rot = 360 * e; P.rotV = 0;
    if (P.spinT >= 1) { P.spinT = -1; P.rot = 0; }
  } else if (P.shakeT > 0) {
    P.shakeT -= dt;
    P.rot = Math.sin(P.shakeT * 42) * 8 * Math.max(0, P.shakeT / 0.55);
    P.rotV = 0;
  } else {
    var target = 0, stiff = 95, damp = 12;
    var pet = ensurePet();
    if (P.mode === "drag") {
      target = Math.max(-28, Math.min(28, -P.vx * 0.04 + (petDrag.grabDX - 42) * 0.1));
      stiff = 150; damp = 13;
    } else if (P.mode === "air") target = Math.max(-16, Math.min(16, P.vx * 0.018));
    else if (P.mode === "walk") target = P.dir * 4;
    else if (P.mode === "sleep") target = 9;
    else if (P.mode === "eat") target = 6 + Math.sin(P.eatT * 18) * 4;
    else if (P.mode === "tucked")
      target = pet.tucked === "left" ? 7 : pet.tucked === "right" ? -7 : 0;
    else target = Math.sin(t / 1400) * 1.7 + (t < P.lookUntil ? P.lookDir * 6 : 0);
    P.rotV += ((target - P.rot) * stiff - P.rotV * damp) * dt;
    P.rot += P.rotV * dt;
  }
}
function petRender(t) {
  if (!P || !petEl) return;
  var off = petTuckOffset();
  petEl.style.transform = "translate3d(" + (P.x + off.x) + "px," + (P.y + off.y) + "px,0)";
  var breatheX = 1, breatheY = 1;
  if (P.mode === "sleep") { breatheY = 1 + Math.sin(t / 950) * 0.028; breatheX = 1 - Math.sin(t / 950) * 0.014; }
  else if (P.mode === "idle" || P.mode === "tucked") {
    breatheY = 1 + Math.sin(t / 640) * 0.018;
    breatheX = 1 - Math.sin(t / 640) * 0.01;
  }
  petBody.style.transform = "rotate(" + P.rot + "deg) scale(" +
    (P.sx * breatheX) + "," + (P.sy * breatheY) + ")";
  if (P.shownDir !== P.dir) {
    P.shownDir = P.dir;
    petImg.style.transform = "scaleX(" + P.dir + ")"; /* 转身 */
  }
  /* 地面影子留在地板上：跳得越高影子越小越淡 */
  var above = Math.max(0, petFloorY() - P.y);
  var ss = Math.max(0.32, 1 - above / 430);
  petShadow.style.transform = "translateY(" + above + "px) scale(" + ss + "," + ss + ")";
  petShadow.style.opacity = String(0.35 + 0.65 * ss);
  var pet = ensurePet();
  petEl.classList.toggle("tucked", !!pet.tucked);
  petEl.classList.toggle("walking", P.mode === "walk" ||
    (P.mode === "air" && P.afterLand === "walk"));
  petEl.classList.toggle("airborne", P.mode === "air" || P.mode === "drag");
  petEl.classList.toggle("sleeping", P.mode === "sleep");
  petEl.classList.toggle("bubble-below", P.y < 150);
  petEl.classList.toggle("bubble-left", P.x < 130);
  if (petMenuOpen && petMenuW) {
    /* 菜单打开期间宠物若还在滑行，菜单始终钳在视口内 */
    var ml = PET_SIZE / 2 - petMenuW / 2;
    ml = Math.max(-P.x + 8, Math.min(ml, window.innerWidth - P.x - petMenuW - 8));
    petMenu.style.left = ml + "px";
  }
}
function petSpawnFx() {
  var av = equippedAvatar();
  if (!av || !petFx || PET_REDUCED) return;
  var kind = av.p || "star";
  var s = document.createElement("span");
  s.className = "av-p " + kind;
  s.textContent = { note: "♪", heart: "♥", zzz: "Z", star: "✦" }[kind] || "";
  s.style.left = (6 + Math.random() * 80) + "%";
  s.style.setProperty("--sway", (Math.random() * 30 - 15) + "px");
  if (kind === "star") {
    s.style.top = (Math.random() * 46) + "%";
    s.style.animationDuration = (1.5 + Math.random()) + "s";
  } else if (kind === "petal" || kind === "leaf" || kind === "snow") {
    s.style.top = "-6px";
    s.style.animationDuration = (2.4 + Math.random() * 1.4) + "s";
  } else {
    s.style.bottom = "2px";
    s.style.animationDuration = (2 + Math.random() * 1.2) + "s";
  }
  petFx.appendChild(s);
  setTimeout(function () { if (s.parentNode) s.parentNode.removeChild(s); }, 4200);
}
function petLoop(t) {
  petRAF = requestAnimationFrame(petLoop);
  if (!petEl || !petEl.parentNode || !P) { petRAF = null; return; }
  var dt = Math.min(0.033, Math.max(0.001, (t - petLastT) / 1000 || 0.016));
  petLastT = t;
  petStep(dt, t);
  if (t > P.fxAt) {
    P.fxAt = t + 650 + Math.random() * 750;
    var petNow = ensurePet();
    if (!petNow.tucked && P.mode !== "drag" && P.mode !== "sleep" && !petBusyUI())
      petSpawnFx();
  }
  petRender(t);
}
function petStartLoop() {
  if (!petRAF) { petLastT = performance.now(); petRAF = requestAnimationFrame(petLoop); }
}
function petStopLoop() {
  if (petRAF) cancelAnimationFrame(petRAF);
  petRAF = null;
}
function createPet() {
  petEl = document.createElement("div");
  petEl.className = "pet";
  petEl.setAttribute("role", "button");
  petEl.setAttribute("tabindex", "0");
  petShadow = document.createElement("div");
  petShadow.className = "pet-shadow";
  petBody = document.createElement("div");
  petBody.className = "pet-body";
  petSig = document.createElement("div");
  petSig.className = "pet-sig";
  petImg = document.createElement("img");
  petImg.alt = "";
  petImg.draggable = false;
  petSig.appendChild(petImg);
  petBody.appendChild(petSig);
  petCookie = document.createElement("div");
  petCookie.className = "pet-cookie";
  petCookie.innerHTML =
    '<svg viewBox="0 0 40 40" width="36" height="36" aria-hidden="true">' +
    '<circle cx="20" cy="20" r="17" fill="#e2a65a" stroke="#b97a35" stroke-width="2.5"/>' +
    '<circle cx="14" cy="15" r="3" fill="#7a4a21"/><circle cx="25" cy="12" r="2.4" fill="#7a4a21"/>' +
    '<circle cx="27" cy="24" r="3.2" fill="#7a4a21"/><circle cx="15" cy="27" r="2.4" fill="#7a4a21"/>' +
    '<circle cx="20" cy="19" r="2" fill="#7a4a21"/></svg>';
  petFx = document.createElement("div");
  petFx.className = "pet-fx";
  petBubble = document.createElement("div");
  petBubble.className = "pet-bubble";
  petBubble.setAttribute("aria-live", "polite");
  petMenu = document.createElement("div");
  petMenu.className = "pet-menu";
  petMenu.innerHTML =
    '<button type="button" data-pet-act="feed">喂饼干</button>' +
    '<button type="button" data-pet-act="pet">摸摸头</button>' +
    '<button type="button" data-pet-act="spin">转个圈</button>' +
    '<button type="button" data-pet-act="sleep">哄睡觉</button>';
  petSleepBtn = petMenu.querySelector('[data-pet-act="sleep"]');
  petEl.appendChild(petShadow);
  petEl.appendChild(petBody);
  petEl.appendChild(petCookie);
  petEl.appendChild(petFx);
  petEl.appendChild(petBubble);
  petEl.appendChild(petMenu);
  petMenu.addEventListener("pointerdown", function (e) { e.stopPropagation(); });
  petMenu.addEventListener("click", function (e) {
    var btn = e.target.closest ? e.target.closest("[data-pet-act]") : null;
    if (!btn) return;
    e.stopPropagation();
    var act = btn.getAttribute("data-pet-act");
    petCloseMenu();
    petTouch();
    if (act === "feed") petFeed();
    else if (act === "pet") petPetHead();
    else if (act === "spin") petSpin();
    else if (act === "sleep") {
      if (P.mode === "sleep") { petWake(true); petSpawn("heart", 3); }
      else { petSay("졸려…（好困）", 1500); petSleep(0); }
    }
  });
  document.addEventListener("pointerdown", function (e) {
    if (petMenuOpen && petEl && !petEl.contains(e.target)) petCloseMenu();
  });
  petEl.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); petTap(); }
  });
  petEl.addEventListener("contextmenu", function (e) {
    e.preventDefault();
    petOpenMenu();
  });
  petEl.addEventListener("pointerdown", function (e) {
    if (petMenu.contains(e.target)) return;
    if (!P) return;
    var off = petTuckOffset();
    petDrag = { id: e.pointerId, startX: e.clientX, startY: e.clientY,
      grabDX: e.clientX - (P.x + off.x), grabDY: e.clientY - (P.y + off.y),
      tx: P.x, ty: P.y, moved: false, menuOpened: false };
    try { petEl.setPointerCapture(e.pointerId); } catch (err) {}
    if (petLongTimer) clearTimeout(petLongTimer);
    petLongTimer = setTimeout(function () { /* 长按出互动菜单 */
      if (petDrag && !petDrag.moved) { petDrag.menuOpened = true; petOpenMenu(); }
    }, 480);
  });
  petEl.addEventListener("pointermove", function (e) {
    if (!petDrag || e.pointerId !== petDrag.id || !P) return;
    if (!petDrag.moved &&
        Math.hypot(e.clientX - petDrag.startX, e.clientY - petDrag.startY) < 7) return;
    if (!petDrag.moved) {
      petDrag.moved = true;
      petDrag.menuOpened = false;
      if (petLongTimer) clearTimeout(petLongTimer);
      petCloseMenu();
      petTouch();
      petWake(false);
      var pet = ensurePet();
      if (pet.tucked) { /* 缩进状态往外拽：按可见位置展开，不跳位 */
        var off = petTuckOffset();
        P.x += off.x; P.y += off.y;
        pet.tucked = null;
        petAria();
      }
      P.mode = "drag"; P.grounded = false; P.celebrate = 0; P.spinT = -1;
      if (petCookie) petCookie.classList.remove("show");
      petSquash(0.92, 1.12); /* 被拎起来啦 */
    }
    petDrag.tx = Math.max(-30, Math.min(e.clientX - petDrag.grabDX,
      window.innerWidth - PET_SIZE + 30));
    petDrag.ty = Math.max(-30, Math.min(e.clientY - petDrag.grabDY,
      window.innerHeight - PET_SIZE + 30));
    e.preventDefault();
  });
  function petRelease(e, cancelled) {
    if (!petDrag || e.pointerId !== petDrag.id || !P) return;
    var moved = petDrag.moved, menuOpened = petDrag.menuOpened;
    petDrag = null;
    if (petLongTimer) clearTimeout(petLongTimer);
    if (menuOpened) return; /* 长按菜单已打开，这次抬手不算点击 */
    if (!moved) { if (!cancelled) petTap(); return; }
    petTouch();
    var pet = ensurePet(), W = window.innerWidth, H = window.innerHeight;
    var speed = Math.hypot(P.vx, P.vy), side = null;
    if (P.x <= 14) side = "left";
    else if (P.x >= W - PET_SIZE - 14) side = "right";
    else if (P.y <= 14) side = "top";
    else if (P.y >= H - PET_SIZE - 14 && speed < 300) side = "bottom";
    if (side) { /* 贴到边缘松手：缩进去探头 */
      if (side === "left") P.x = 0;
      if (side === "right") P.x = W - PET_SIZE;
      if (side === "top") P.y = 0;
      if (side === "bottom") P.y = H - PET_SIZE;
      pet.tucked = side;
      P.mode = "tucked"; P.vx = 0; P.vy = 0;
      petSquash(1.1, 0.92);
      petSavePos(); petAria();
      return;
    }
    pet.tucked = null;
    P.mode = "air"; P.afterLand = "idle"; P.grounded = false;
    P.vx = Math.max(-950, Math.min(950, P.vx)); /* 甩出去的初速度 */
    P.vy = Math.max(-1050, Math.min(950, P.vy));
    if (P.y >= petFloorY() && Math.abs(P.vy) < 240) {
      P.y = petFloorY(); P.vy = 0; P.vx = 0; P.grounded = true; P.mode = "idle";
      P.thinkAt = performance.now() + 2400;
      petSquash(1.16, 0.86);
      petSavePos();
    }
    petAria();
  }
  petEl.addEventListener("pointerup", function (e) { petRelease(e, false); });
  petEl.addEventListener("pointercancel", function (e) { petRelease(e, true); });
}
function syncPet() {
  var av = equippedAvatar();
  var pet = ensurePet();
  if (!av || pet.hidden) {
    if (petEl && petEl.parentNode) petEl.parentNode.removeChild(petEl);
    petStopLoop();
    petCloseMenu();
    P = null; /* 下次出现重新掉下来登场 */
    return;
  }
  if (!petEl) createPet();
  if (!P) petInitState();
  var petSrc = av.pet || av.src;
  if (petSig) petSig.className = "pet-sig sig sig-" + (av.fx || "sway");
  if (petImg.getAttribute("src") !== petSrc) {
    var first = !petImg.getAttribute("src");
    petImg.src = petSrc;
    if (!first && !pet.tucked && P.mode !== "drag") {
      petTouch(); petWake(false);
      petSpawn("heart", 6);
      petSay("짜잔!（当当）");
      if (P.grounded && !PET_REDUCED) petHop(-560, "idle");
    }
  }
  petAria();
  if (petEl.parentNode !== appEl) appEl.appendChild(petEl);
  petStartLoop();
}
window.addEventListener("resize", function () {
  if (!P) return;
  var pet = ensurePet();
  P.x = petClamp(P.x, window.innerWidth - PET_SIZE);
  if (pet.tucked === "right") P.x = window.innerWidth - PET_SIZE;
  if (pet.tucked === "bottom") P.y = window.innerHeight - PET_SIZE;
  if (P.grounded && P.mode !== "tucked") P.y = petFloorY();
  petCloseMenu();
});
function render() {
  applyBgTone();
  tickStudyClock();
  var s0 = sess(), task0 = curTask();
  var studySig = (s0 && task0)
    ? s0.mode + "|" + task0.word.id + "|" + task0.round + "|" + s0.phase + "|" +
      s0.queue.length + "|" + s0.results.length
    : "";
  studyPop = studySig !== lastStudySig;
  animDetail = !(UI.detailWord && lastDetailId === UI.detailWord.id);
  animCalendar = !(UI.showCalendar && lastCalendarOpen);
  animCoins = !(UI.showCoins && lastCoinsOpen);
  animDone = !(UI.doneResults && lastDoneRef === UI.doneResults);
  animUpdateNotice = !(shouldShowUpdateNotice() && lastUpdateNoticeOpen);
  var pageKey = UI.session ? "study|" + studySig
    : UI.settlement ? "settlement"
    : UI.spellCheckpoint ? "checkpoint"
    : UI.view + "|" + UI.bookLesson + "|" + UI.grammarLesson;
  var sheetKey = shouldShowUpdateNotice() ? "update-notice"
    : UI.detailWord ? "detail|" + UI.detailWord.id
    : UI.showCalendar ? "calendar"
    : UI.showCoins ? "coins"
    : UI.doneResults ? "done" : "";
  var html;
  if (UI.session) {
    prepareTask();
    html = studyHTML();
  } else if (UI.spellCheckpoint) {
    html = checkpointHTML();
  } else if (UI.settlement) {
    html = settlementHTML();
  } else if (UI.view === "home") {
    html = homeHTML();
  } else {
    var titles = { book: "词书", grammar: "语法区", dictation: "听写", write: "默写", admin: "站长后台", favorites: "生词本", settings: "设置", wallpaper: "背景", comments: "评论区", account: "个人主页", audioreview: "新发音试听" };
    var body = UI.view === "admin" ? adminHTML()
      : UI.view === "dictation" ? dictationHTML()
      : UI.view === "write" ? writeHTML()
      : UI.view === "grammar" ? grammarHTML()
      : UI.view === "book" ? bookHTML()
      : UI.view === "favorites" ? favoritesHTML()
      : UI.view === "wallpaper" ? wallpaperHTML()
      : UI.view === "comments" ? commentsHTML()
      : UI.view === "audioreview" ? audioReviewHTML()
      : UI.view === "account" ? accountHTML()
      : settingsHTML();
    html = pageHTML(titles[UI.view], body);
  }
  if (UI.doneResults && !UI.session) html += doneOverlayHTML();
  if (UI.detailWord) html += detailModalHTML(UI.detailWord);
  if (UI.showCalendar) html += calendarHTML();
  if (UI.showCoins) html += coinsModalHTML();
  if (showFirstPick()) html += firstPickHTML();
  if (shouldShowUpdateNotice()) html += updateNoticeHTML();
  var samePage = pageKey === lastPageKey, sameSheet = sheetKey === lastSheetKey;
  lastStudySig = studySig; lastPageKey = pageKey; lastSheetKey = sheetKey;
  lastDetailId = UI.detailWord ? UI.detailWord.id : null;
  lastCalendarOpen = UI.showCalendar;
  lastCoinsOpen = UI.showCoins;
  lastDoneRef = UI.doneResults;
  lastUpdateNoticeOpen = shouldShowUpdateNotice();
  if (html === lastHTML) { syncToast(); syncWebUpdateBanner(); syncPet(); syncIosInstall(); saveSessionSnapshot(); return; }
  /* keep scroll where it was when re-rendering the same page/sheet
     (favorite toggles, tab switches) instead of jumping to the top */
  var pageScroll = appEl.querySelector(".scroll, .study-body");
  var sheetScroll = appEl.querySelector(".sheet");
  var pageTop = pageScroll ? pageScroll.scrollTop : 0;
  var sheetTop = sheetScroll ? sheetScroll.scrollTop : 0;
  appEl.innerHTML = html;
  lastHTML = html;
  if (samePage && pageTop) {
    var ps = appEl.querySelector(".scroll, .study-body");
    if (ps) ps.scrollTop = pageTop;
  }
  if (sameSheet && sheetTop) {
    var ss = appEl.querySelector(".sheet");
    if (ss) ss.scrollTop = sheetTop;
  }
  syncToast();
  syncWebUpdateBanner();
  syncPet();
  syncIosInstall();
  initHWPad();
  armNavTrapIfNeeded();
  /* spell input: keep value + focus behaviour */
  var s = sess();
  if (s && curTask() && curTask().round === "spell" && s.phase === "answer" && !s.tileMode && !s.hwMode) {
    var input = document.getElementById("spell-input");
    if (input) {
      if (document.activeElement !== input && window.matchMedia("(pointer: fine)").matches) {
        setTimeout(function () { var el = document.getElementById("spell-input"); if (el) el.focus(); }, 60);
      }
    }
  }
  /* 每次状态变化渲染后即落盘会话快照，切后台被回收也能原样恢复 */
  saveSessionSnapshot();
}

/* ---------- export single-file offline version ---------- */
function blobToDataURL(blob) {
  return new Promise(function (resolve, reject) {
    var reader = new FileReader();
    reader.onload = function () { resolve(reader.result); };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}
function downloadBlob(blob, filename) {
  var url = URL.createObjectURL(blob);
  var a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
}
/* v1.21 起代码/样式拆在 assets/ 独立文件里（index.html 只留壳和相对
   路径引用）；导出单文件离线版时把这些文件读回来内联进导出的 HTML，
   再把发音/图片/音乐换成 data URL，导出文件照常一个文件离线能学。 */
var CODE_PATHS = ["assets/native-bridge.js", "assets/app.css", "assets/cover.js",
  "assets/data.js", "assets/ko-new-review.js", "assets/ko-ex-audio.js",
  "assets/app.js"];
function exportStandalone() {
  if (UI.exporting) return;
  UI.exporting = true;
  render();
  var fetches = ASSET_PATHS.map(function (path) {
    return fetch(path).then(function (r) {
      if (!r.ok) throw new Error(path);
      return r.blob();
    }).then(blobToDataURL).then(function (dataUrl) { return { path: path, dataUrl: dataUrl }; });
  });
  var codeFetches = CODE_PATHS.map(function (path) {
    return fetch(path).then(function (r) {
      if (!r.ok) throw new Error(path);
      return r.text();
    }).then(function (text) { return { path: path, text: text }; });
  });
  Promise.all([Promise.all(fetches), Promise.all(codeFetches)]).then(function (both) {
    var assets = both[0], codes = both[1];
    var clone = document.documentElement.cloneNode(true);
    var appEl = clone.querySelector("#app");
    if (appEl) appEl.innerHTML = "";
    /* 单文件离线版没有同目录的 manifest / 启动图，去掉免得指向空文件 */
    clone.querySelectorAll('link[rel="manifest"],link[rel="apple-touch-startup-image"]')
      .forEach(function (n) { n.remove(); });
    /* 代码/样式文件内联回去：<script src>/<link href> 换成内联内容 */
    codes.forEach(function (c) {
      var isCss = c.path.slice(-4) === ".css";
      var node = clone.querySelector(isCss
        ? 'link[href="' + c.path + '"]' : 'script[src="' + c.path + '"]');
      if (!node) return;
      var inline = document.createElement(isCss ? "style" : "script");
      inline.textContent = c.text
        .split("../assets/").join("assets/")
        .split("<\/script").join("<\\/script");
      node.parentNode.replaceChild(inline, node);
    });
    var html = "<!doctype html>\n" + clone.outerHTML;
    assets.forEach(function (a) { html = html.split(a.path).join(a.dataUrl); });
    var seed = JSON.stringify(DB).replace(/</g, "\\u003c");
    html = html.replace("<!--SEED-->", "<script>window.__SEED_STATE__=" + seed + ";<\/script>");
    var blob = new Blob([html], { type: "text/html;charset=utf-8" });
    downloadBlob(blob, "韩语单词-离线版.html");
    UI.exporting = false;
    render();
    notice("已打包好（约 " + (blob.size / 1048576).toFixed(1) +
      " MB）：下载的文件用电脑或手机浏览器打开就能离线学，当前进度已带进去。");
  }).catch(function () {
    UI.exporting = false;
    render();
    notice("打包失败：没能读取背景图或发音文件，请刷新页面后重试。");
  });
}
function exportBackup() {
  var blob = new Blob([JSON.stringify(DB, null, 2)], { type: "application/json" });
  downloadBlob(blob, "韩语单词-进度备份-" + todayStr() + ".json");
  notice("进度备份已导出，换设备时在设置里导入它。");
}
function importBackupFile(file) {
  var reader = new FileReader();
  reader.onload = function () {
    try {
      var parsed = JSON.parse(String(reader.result));
      if (!parsed || typeof parsed !== "object" || !parsed.progress) throw new Error("bad");
      DB = sanitizeState(parsed);
      persist();
      clearSessionState();
      UI.view = "home";
      render();
      notice("进度已导入，欢迎回来。");
    } catch (e) {
      notice("导入失败：这个文件不是韩语单词的进度备份。");
    }
  };
  reader.readAsText(file);
}

/* ---------- 自选背景图：压缩后存进本机设置 ---------- */
function drawWallpaperCanvas(img, maxDim) {
  /* img 可能是 Image（naturalWidth）或 ImageBitmap（width） */
  var iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
  var scale = Math.min(1, maxDim / Math.max(iw, ih));
  var canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(iw * scale));
  canvas.height = Math.max(1, Math.round(ih * scale));
  var ctx = canvas.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas;
}
function compressWallpaper(img) {
  /* 本地存储只有几 MB：先按 1440px 存，太大就逐级缩小，保证存得下 */
  var steps = [[1440, 0.82], [1024, 0.72], [768, 0.65]];
  var out = "";
  for (var i = 0; i < steps.length; i++) {
    out = drawWallpaperCanvas(img, steps[i][0]).toDataURL("image/jpeg", steps[i][1]);
    if (out.length <= 1600000) break;
  }
  return out;
}
function wallpaperToneOf(img) {
  var canvas = drawWallpaperCanvas(img, 24);
  var data = canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height).data;
  var sum = 0, count = 0;
  for (var i = 0; i < data.length; i += 4) {
    sum += 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
    count++;
  }
  return count && sum / count < 120 ? "dark" : "light";
}
function handleWallpaperFile(file) {
  if (!file || UI.wallpaperUploading) return;
  if (file.type && file.type.indexOf("image/") !== 0) {
    notice("请选择图片文件，照片或截图都可以。");
    return;
  }
  if (file.size > 30 * 1024 * 1024) {
    notice("这张图太大了（超过 30MB），换一张小一点的试试。");
    return;
  }
  UI.wallpaperUploading = true;
  UI.confirmDeleteWallpaper = false;
  render();
  function fail() {
    UI.wallpaperUploading = false;
    render();
    notice("这张图没能读出来，换一张试试（相册里的 JPG / PNG 截图最稳）。");
  }
  function apply(img) {
    try {
      var prev = { wallpaper: DB.settings.wallpaper, customWallpaper: DB.settings.customWallpaper,
        customWallpaperTone: DB.settings.customWallpaperTone,
        customWallpaperName: DB.settings.customWallpaperName };
      /* 压缩成 JPEG 再存 localStorage，原图几 MB 存不下也用不着 */
      DB.settings.customWallpaper = compressWallpaper(img);
      DB.settings.customWallpaperTone = wallpaperToneOf(img);
      DB.settings.customWallpaperName =
        (file.name || "").replace(/\.[^.]*$/, "").trim().slice(0, 12) || "我的背景";
      DB.settings.wallpaper = "custom";
      persist();
      flushPersist();
      UI.wallpaperUploading = false;
      if (!storeOK) {
        DB.settings.wallpaper = prev.wallpaper;
        DB.settings.customWallpaper = prev.customWallpaper;
        DB.settings.customWallpaperTone = prev.customWallpaperTone;
        DB.settings.customWallpaperName = prev.customWallpaperName;
        persist();
        flushPersist();
        render();
        notice("这张图存不下：这台设备的本地空间不够，换一张小一点的试试。");
      } else {
        render();
        notice("已换成你的图片背景，刷新或重开都还在。");
      }
    } catch (e) { fail(); }
  }
  /* 先把字节读进内存再解图：APK 相册返回的临时授权直接喂 Image
     有时读不到（和导入音乐同一个坑） */
  readFileBytes(file).then(function (bytes) {
    var blob = new Blob([bytes], { type: file.type || "image/jpeg" });
    var url = URL.createObjectURL(blob);
    var img = new Image();
    img.onload = function () { apply(img); URL.revokeObjectURL(url); };
    img.onerror = function () {
      URL.revokeObjectURL(url);
      /* 有些手机照片（HEIC 等）Image 读不了，createImageBitmap 还能试一次，
         顺带按 EXIF 方向摆正，避免背景横过来 */
      if (window.createImageBitmap) {
        createImageBitmap(blob, { imageOrientation: "from-image" })
          .catch(function () { return createImageBitmap(blob); })
          .then(function (bmp) { apply(bmp); if (bmp.close) bmp.close(); })
          .catch(fail);
      } else fail();
    };
    img.src = url;
  }).catch(fail);
}

/* ---------- 上传账号头像：方形裁切（对标 QQ/微信），512px 存本机+云端 ---------- */
function compressProfileAvatar(img) {
  var iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
  var side = Math.min(iw, ih);
  var sx = (iw - side) / 2, sy = (ih - side) / 2;
  var steps = [[512, 0.86], [384, 0.82], [320, 0.78]];
  var out = "";
  for (var i = 0; i < steps.length; i++) {
    var canvas = document.createElement("canvas");
    canvas.width = canvas.height = steps[i][0];
    var ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, steps[i][0], steps[i][0]);
    ctx.drawImage(img, sx, sy, side, side, 0, 0, steps[i][0], steps[i][0]);
    out = canvas.toDataURL("image/jpeg", steps[i][1]);
    if (out.length <= 220000) break;
  }
  return out;
}
function handleProfileAvatarFile(file) {
  if (!file || UI.avatarUploading) return;
  if (AUTH.status !== "in") { notice("先登录，再上传头像。"); return; }
  if (file.type && file.type.indexOf("image/") !== 0) {
    notice("请选择图片文件，照片或截图都可以。");
    return;
  }
  if (file.size > 30 * 1024 * 1024) {
    notice("这张图太大了（超过 30MB），换一张小一点的试试。");
    return;
  }
  UI.avatarUploading = true;
  render();
  function fail() {
    UI.avatarUploading = false;
    render();
    notice("这张图没能读出来，换一张试试（相册里的 JPG / PNG 最稳）。");
  }
  function apply(img) {
    try {
      var value = compressProfileAvatar(img);
      UI.avatarUploading = false;
      if (!validProfileAvatar(value)) { fail(); return; }
      setProfileAvatar(value);
    } catch (e) { fail(); }
  }
  readFileBytes(file).then(function (bytes) {
    var blob = new Blob([bytes], { type: file.type || "image/jpeg" });
    var url = URL.createObjectURL(blob);
    var img = new Image();
    img.onload = function () { apply(img); URL.revokeObjectURL(url); };
    img.onerror = function () {
      URL.revokeObjectURL(url);
      if (window.createImageBitmap) {
        createImageBitmap(blob, { imageOrientation: "from-image" })
          .catch(function () { return createImageBitmap(blob); })
          .then(function (bmp) { apply(bmp); if (bmp.close) bmp.close(); })
          .catch(fail);
      } else fail();
    };
    img.src = url;
  }).catch(fail);
}

/* ---------- actions ---------- */
function handleAction(action, el) {
  var s = sess();
  switch (action) {
    case "nav":
      if (el.dataset.view !== "audioreview") stopAudioReview();
      UI.view = el.dataset.view;
      if (UI.view === "account") {
        UI.nicknameDraft = AUTH.status === "in"
          ? accountNicknameValue(AUTH.username, AUTH.nickname) : "";
        UI.nicknameError = "";
      }
      UI.bookLesson = null;
      UI.confirmReset = false;
      UI.confirmDeleteWallpaper = false;
      render();
      if (UI.view === "comments") { loadComments(); loadUsersList(); }
      /* 主页/评论/设置/账号都显示 UID，进哪页都向云端核对一次
         （20 秒节流），保证几处永远是同一个最新 UID */
      if (["home", "comments", "settings", "account"].indexOf(UI.view) >= 0) {
        refreshUidFromCloud();
      }
      if (UI.view === "account") { refreshAuth(); loadUsersList(); }
      if (UI.view === "admin") loadAdmin();
      break;
    case "auth-mode":
      UI.authMode = el.dataset.mode === "register" ? "register" : "login";
      UI.authError = "";
      render();
      break;
    case "auth-logout": logoutAccount(); break;
    case "profile-avatar-pick": setProfileAvatar("preset:" + el.dataset.id); break;
    case "profile-avatar-upload": {
      var af = document.getElementById("profile-avatar-file");
      if (af) af.click();
      break;
    }
    case "profile-nickname-save": submitNickname(); break;
    case "profile-nickname-resync": {
      var nickNow = accountNicknameValue(AUTH.username, AUTH.nickname);
      if (nickNow && !UI.nicknameBusy) {
        UI.nicknameBusy = true;
        render();
        syncNicknameToCloud(nickNow, null);
      } else if (!nickNow) notice("先起个昵称，再同步到云端。");
      break;
    }
    case "profile-avatar-resync":
      if (AUTH.avatar) setProfileAvatar(AUTH.avatar);
      else notice("先在下面选一个头像，或者上传自己的照片。");
      break;
    case "bgm-toggle": {
      var st = settings();
      st.bgmOn = !st.bgmOn;
      persist();
      if (st.bgmOn) bgmPlay(bgmCurrentId());
      else bgmPause();
      render();
      break;
    }
    case "bgm-playpause":
      if (bgmIsPlaying() || BGM.loading) { settings().bgmOn = false; persist(); bgmPause(); render(); }
      else { settings().bgmOn = true; persist(); bgmPlay(bgmCurrentId()); render(); }
      break;
    case "bgm-prev": bgmStep(-1); break;
    case "bgm-next": bgmStep(1); break;
    case "bgm-track": {
      settings().bgmOn = true;
      persist();
      bgmPlay(el.dataset.id);
      render();
      break;
    }
    case "bgm-mode":
      settings().bgmMode = el.dataset.mode === "loop" ? "loop" : "natural";
      persist();
      bgmApplyMode();
      render();
      break;
    case "bgm-import": {
      var bf = document.getElementById("bgm-file");
      if (bf) {
        /* 点开前再钉死一次：只选音频、绝不带 capture（带了会直达相机/相册）。
           安卓 APK 原生配合（主流程改 MainActivity）：onShowFileChooser 不能
           再写死 image/*，要读 fileChooserParams.getAcceptTypes() 按类型开——
           含 audio/* 就 Intent.setType("audio/*") 开音频/文件选择，含 image/*
           才开相册（头像/背景图），application/json 开文件选择（进度备份）。
           页面这边四个 file 框的 accept 已分别是 audio/*、image/*、
           image/*、application/json,.json，原生照 accept 分流即可。 */
        bf.accept = "audio/*";
        bf.removeAttribute("capture");
        bf.click();
      }
      break;
    }
    case "bgm-delete": bgmDeleteImported(el.dataset.id); break;
    case "bgm-selftest": bgmSelfTestImport(); break;
    case "dict-lesson": startDictation(Number(el.dataset.lesson)); break;
    case "dict-listen":
      if (dictCurrent()) speakKorean(dictCurrent().ko, settings().rate);
      break;
    case "dict-slow":
      if (dictCurrent()) speakKorean(dictCurrent().ko, Math.min(settings().rate, 0.6));
      break;
    case "dict-submit": submitDictation(false); break;
    case "dict-giveup": submitDictation(true); break;
    case "dict-next": nextDictation(); break;
    case "dict-exit": UI.dict = null; clearHW(); render(); break;
    case "write-dir":
      UI.writeDir = el.dataset.dir === "kozh" ? "kozh" : "zhko";
      render(); break;
    case "write-order":
      UI.writeOrder = el.dataset.order === "shuffle" ? "shuffle" : "pdf";
      render(); break;
    case "write-lesson":
      startWrite(Number(el.dataset.lesson), UI.writeDir, UI.writeOrder); break;
    case "write-submit": gradeWrite(); break;
    case "write-exit": UI.write = null; render(); break;
    case "write-again":
      if (UI.write) startWrite(UI.write.lesson, UI.write.dir, UI.write.order);
      break;
    case "write-shuffle":
      if (UI.write) startWrite(UI.write.lesson, UI.write.dir, "shuffle");
      break;
    case "write-flip":
      if (UI.write) startWrite(UI.write.lesson,
        UI.write.dir === "zhko" ? "kozh" : "zhko", UI.write.order);
      break;
    case "write-wrong-only":
      if (UI.write) { UI.write.showWrongOnly = !UI.write.showWrongOnly; render(); }
      break;
    case "write-kb":
      if (UI.write) {
        syncWriteAnswersFromDOM();
        UI.write.showKb = !UI.write.showKb;
        if (UI.write.showKb) { UI.write.hwMode = false; clearHW(); }
        render();
        var wInp = appEl.querySelector('.write-input[data-idx="' + UI.write.focusIdx + '"]');
        if (wInp && UI.write.showKb) wInp.focus();
      }
      break;
    case "write-hw":
      if (UI.write && UI.write.dir === "zhko" && !UI.write.graded) {
        syncWriteAnswersFromDOM();
        UI.write.hwMode = !UI.write.hwMode;
        if (UI.write.hwMode) {
          UI.write.showKb = false;
          buildHWTemplates();
          ensureHWChars(UI.write.items[UI.write.focusIdx].ko);
        } else clearHW();
        render();
        if (UI.write.hwMode) scrollWriteRow(UI.write.focusIdx);
      }
      break;
    case "audio-review-lesson":
      stopAudioReview();
      UI.audioReviewLesson = Number(el.dataset.lesson) || 1;
      render();
      break;
    case "audio-review-play": {
      var rw = WORD_BY_ID[el.dataset.id];
      if (rw) { stopAudioReview(); playAudioReviewWord(rw); }
      break;
    }
    case "audio-review-seq":
      if (UI.audioReviewSeq) { stopAudioReview(); render(); }
      else playAudioReviewLesson(UI.audioReviewLesson || 1);
      break;
    case "audio-review-mark": audioReviewToggleBad(el.dataset.id); break;
    case "audio-review-copy": {
      var badIds = audioReviewBad();
      if (!badIds.length) { notice("还没有标记有问题的词。"); break; }
      var text = badIds.map(function (id) {
        var w = WORD_BY_ID[id];
        return w ? ("第" + w.lesson + "课 " + w.ko + "（" + w.meaning + "）") : id;
      }).join("\n");
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(
          function () { notice("问题清单已复制，共 " + badIds.length + " 个词。"); },
          function () { notice("复制没成功，共标记了 " + badIds.length + " 个词。"); });
      } else notice("这个浏览器不能直接复制，共标记了 " + badIds.length + " 个词。");
      break;
    }
    case "admin-tab": adminState().tab = el.dataset.tab === "comments" ? "comments" : "users"; render(); break;
    case "admin-refresh": loadAdmin(); break;
    case "admin-delete-user-ask": adminState().confirmUser = el.dataset.user; adminState().confirmComment = ""; render(); break;
    case "admin-delete-user": adminDeleteUser(el.dataset.user); break;
    case "admin-delete-comment-ask": adminState().confirmComment = el.dataset.id; adminState().confirmUser = ""; render(); break;
    case "admin-delete-comment": adminDeleteComment(el.dataset.id); break;
    case "admin-cancel": adminState().confirmUser = ""; adminState().confirmComment = ""; render(); break;
    case "comments-refresh": loadComments(); loadUsersList(); break;
    case "comment-post": postComment(); break;
    case "comment-reply": {
      if (!requireLoginForComment()) break;
      UI.replyTo = { id: el.dataset.id, username: el.dataset.user,
        nickname: el.dataset.nick || "" };
      render();
      var cmtInput = document.getElementById("comment-input");
      if (cmtInput) cmtInput.focus();
      break;
    }
    case "comment-reply-cancel": UI.replyTo = null; render(); break;
    case "comment-like": toggleLike(el.dataset.id); break;
    case "comment-delete-ask": UI.deleteConfirmId = el.dataset.id; render(); break;
    case "comment-delete-cancel": UI.deleteConfirmId = ""; render(); break;
    case "comment-delete": deleteComment(el.dataset.id); break;
    case "checkin":
      if (DB.studyDays[todayStr()] && coinClaimedToday()) {
        var now = new Date();
        UI.calendarCursor = { y: now.getFullYear(), m: now.getMonth() };
        UI.showCalendar = true;
        render();
      } else {
        var granted = checkInToday();
        render();
        notice(granted
          ? "签到成功，+" + granted + " 洛币，余额 " + coinBalance() + "。连续 " + streakDays(DB.studyDays) + " 天。"
          : "签到成功，连续 " + streakDays(DB.studyDays) + " 天。");
      }
      break;
    case "open-coins":
    case "open-avatar-shop":
      UI.avatarConfirm = null;
      UI.showCoins = true; render(); break;
    case "close-coins": UI.showCoins = false; UI.avatarConfirm = null; render(); break;
    case "close-coins-back":
      if (el === eventTarget) { UI.showCoins = false; UI.avatarConfirm = null; render(); }
      break;
    case "avatar-pick":
      /* 免费首选（只限最初 4 个）和付费兑换都先二次确认，防误点选错/花错 */
      if (!avatarFreeEligible(avatarById(el.dataset.id)) &&
          coinBalance() < avatarPrice(avatarById(el.dataset.id))) {
        notice(claimOrBuyAvatar(el.dataset.id));
        break;
      }
      UI.avatarConfirm = el.dataset.id;
      render();
      break;
    case "avatar-cancel": UI.avatarConfirm = null; render(); break;
    case "avatar-first-pick": {
      var pickMsg = claimOrBuyAvatar(el.dataset.id);
      render();
      if (pickMsg) notice(pickMsg);
      break;
    }
    case "avatar-first-dismiss":
      ensureAvatars().pickDismissed = true;
      persist(); flushPersist();
      render();
      notice("没关系，想选的时候去设置「我的形象」，首次免费还在。");
      break;
    case "pet-toggle": {
      var petState = ensurePet();
      petState.hidden = !petState.hidden;
      if (!petState.hidden) petState.tucked = null;
      persist(); flushPersist();
      render();
      notice(petState.hidden ? "小宠物已隐藏，开关状态已记住。"
        : equippedAvatar() ? "小宠物回来了，在界面底部巡逻。"
        : "小宠物已打开，选好形象后它就会在界面底部巡逻陪你。");
      break;
    }
    case "avatar-confirm":
    case "avatar-equip": {
      var msg = claimOrBuyAvatar(el.dataset.id);
      UI.avatarConfirm = null;
      render();
      if (msg) notice(msg);
      break;
    }
    case "close-calendar": UI.showCalendar = false; render(); break;
    case "close-calendar-back":
      if (el === eventTarget) { UI.showCalendar = false; render(); }
      break;
    case "cal-move": {
      var c = UI.calendarCursor || { y: new Date().getFullYear(), m: new Date().getMonth() };
      var d = new Date(c.y, c.m + Number(el.dataset.d), 1);
      UI.calendarCursor = { y: d.getFullYear(), m: d.getMonth() };
      render();
      break;
    }
    case "learn": startDailyLearn(); break;
    case "set-daily-order":
      DB.settings.dailyOrder = el.dataset.order === "shuffle" ? "shuffle" : "normal";
      persist();
      flushPersist();
      render();
      break;
    case "review": startReview(dueWords()); break;
    case "learn-lesson": startLearnLesson(Number(el.dataset.lesson)); break;
    case "review-lesson": startReviewLesson(Number(el.dataset.lesson)); break;
    case "review-favorites":
      startReview(shuffle(WORDS.filter(function (w) { return isFavorite(w.id); })));
      break;
    case "grammar-lesson":
      UI.grammarLesson = Number(el.dataset.lesson) || 1;
      render();
      break;
    case "book-lesson":
      UI.bookLesson = el.dataset.lesson ? Number(el.dataset.lesson) : null;
      render();
      break;
    case "open-word": UI.detailWord = WORD_BY_ID[el.dataset.id]; prefetchWordAudio(UI.detailWord, true); render(); break;
    case "close-detail": UI.detailWord = null; render(); break;
    case "close-detail-back":
      if (el === eventTarget) { UI.detailWord = null; render(); }
      break;
    case "close-done": UI.doneResults = null; render(); break;
    case "fav": toggleFavorite(WORD_BY_ID[el.dataset.id]); break;
    case "phrase-fav": togglePhraseFav(el.dataset.id, Number(el.dataset.idx)); break;
    case "speak":
      speakKorean(el.dataset.text, el.dataset.slow ? Math.min(settings().rate, 0.6) : settings().rate);
      break;
    case "test-speak":
      speakKorean("안녕하세요", settings().rate);
      notice("测试发音：안녕하세요（你好），听到声音就说明发音正常。");
      break;
    case "pick-wallpaper": {
      var wpId = el.dataset.id;
      if (wpId === "custom" && !DB.settings.customWallpaper) break;
      DB.settings.wallpaper = wpId;
      UI.confirmDeleteWallpaper = false;
      persist();
      flushPersist();
      render();
      notice("背景已更换为「" + wallpaper().name + "」。");
      break;
    }
    case "upload-wallpaper": {
      var wf = document.getElementById("wallpaper-file");
      if (wf) wf.click();
      break;
    }
    case "delete-wallpaper": {
      if (!UI.confirmDeleteWallpaper) {
        UI.confirmDeleteWallpaper = true;
        render();
        break;
      }
      var wasActive = DB.settings.wallpaper === "custom";
      DB.settings.customWallpaper = "";
      DB.settings.customWallpaperTone = "";
      DB.settings.customWallpaperName = "";
      if (wasActive) DB.settings.wallpaper = "coast";
      UI.confirmDeleteWallpaper = false;
      persist();
      flushPersist();
      render();
      notice(wasActive ? "已删除你的图片背景，换回「海边小村」。" : "已删除你的图片背景。");
      break;
    }
    case "delete-wallpaper-cancel":
      UI.confirmDeleteWallpaper = false;
      render();
      break;
    case "toggle-setting":
      DB.settings[el.dataset.key] = !DB.settings[el.dataset.key];
      persist();
      /* 打开「答错震动」时当场震一下，让用户确认这台手机能震 */
      if (el.dataset.key === "vibrateOnWrong" && DB.settings.vibrateOnWrong) vibrateWrong();
      render();
      break;
    case "set-daily": DB.settings.dailyNew = Number(el.dataset.n); persist(); render(); break;
    case "set-rate": DB.settings.rate = Number(el.dataset.rate); persist(); render(); break;
    case "reset-ask": UI.confirmReset = true; render(); break;
    case "reset-cancel": UI.confirmReset = false; render(); break;
    case "reset-confirm":
      DB.progress = {}; DB.studyDays = {}; DB.phraseFavs = [];
      var keptMoveClaims = ensureCoins().moveRewardClaims || {};
      DB.coins = freshCoins(0);
      DB.coins.moveRewardClaims = keptMoveClaims; /* 清空进度不重发搬站补偿 */
      DB.avatars = freshAvatars(); UI.showCoins = false; UI.avatarConfirm = null;
      persist();
      clearSessionState();
      UI.confirmReset = false;
      render();
      notice("学习进度已清空，从头开始吧。");
      break;
    case "ios-install-open":
      if (deferredInstallPrompt) {
        deferredInstallPrompt["prompt"]();   /* 浏览器安装弹窗，非 window.prompt */
        deferredInstallPrompt.userChoice.then(function () { deferredInstallPrompt = null; });
      } else if (!isStandaloneApp()) {
        UI.showIosInstall = true;
        syncIosInstall();
      }
      break;
    case "ios-install-close": dismissIosInstall(); break;
    case "open-update-notice":
      UI.showUpdateNotice = true; render();
      claimMoveReward(); /* 打开公告顺带确认补偿到账状态 */
      break;
    case "close-update-notice": closeUpdateNotice(); break;
    case "close-update-notice-back":
      if (el === eventTarget) closeUpdateNotice();
      break;
      break;
    case "check-update": checkForUpdate(); break;
    case "web-update-refresh": refreshForWebUpdate(); break;
    case "web-update-dismiss":
      UI.webUpdateDismissed = UI.webUpdateVersion;
      syncWebUpdateBanner();
      break;
    case "export": exportStandalone(); break;
    case "export-backup": exportBackup(); break;
    case "import-backup": {
      var f = document.getElementById("backup-file");
      if (f) f.click();
      break;
    }
    case "dismiss-notice":
      UI.notice = "";
      noticeSeq++;
      if (UI.noticeTimer) clearTimeout(UI.noticeTimer);
      if (UI.noticeFadeTimer) clearTimeout(UI.noticeFadeTimer);
      syncToast();
      break;
    /* session */
    case "exit-session": exitSession(); break;
    case "undo": undo(); break;
    case "mastered": markMastered(); break;
    case "jump-spell": jumpToSpell(); break;
    case "toggle-more": s.showMore = !s.showMore; render(); break;
    case "option": {
      var opt = WORD_BY_ID[el.dataset.id];
      if (s.phase === "answer") pickOption(opt);
      else if (s.flipped[opt.id]) speakKorean(opt.ko, settings().rate);
      else if (s.lastCorrect) {
        /* 答对后锁定选项：再点错的选项不翻红、不判错，只保留已翻开的发音 */
        break;
      }
      else { s.flipped[opt.id] = true; render(); }
      break;
    }
    case "show-answer": showAnswer(); break;
    case "judge": pickJudge(el.dataset.choice); break;
    case "context": pickContext(el.dataset.know === "1"); break;
    case "continue": continueFromReveal(); break;
    case "next-detail": nextFromDetail(); break;
    case "detail-tab": s.detailTab = el.dataset.tab; render(); break;
    case "spell-submit": submitSpell(); break;
    case "spell-giveup": giveUpSpell(); break;
    case "spell-hint": spellHint(); break;
    case "toggle-kb": {
      var kbT = UI.dict || s;
      if (kbT.hwMode) { kbT.hwMode = false; kbT.showKoKeyboard = true; }
      else kbT.showKoKeyboard = !kbT.showKoKeyboard;
      render(); break;
    }
    case "toggle-hw": {
      var hwT = UI.dict || s;
      hwT.hwMode = !hwT.hwMode;
      if (hwT.hwMode) {
        buildHWTemplates();
        var hwCtx = hwContextNow();
        ensureHWChars(hwCtx.word);
      } else clearHW();
      render(); break;
    }
    case "hw-pick": {
      var hwCh = el.dataset.ch, hwCode = hwCh.charCodeAt(0);
      if (UI.view === "write" && UI.write && UI.write.hwMode &&
          UI.write.dir === "zhko" && !UI.write.graded) {
        var wPickIdx = UI.write.focusIdx;
        var wCur = UI.write.answers[wPickIdx] || "";
        UI.write.answers[wPickIdx] =
          (hwCh.length === 1 && hwCode >= 0x3131 && hwCode <= 0x3163)
            ? hangulKeyInput(wCur, hwCh) : wCur + hwCh;
        UI.write.confirmBlank = false;
        clearHW();
        render();
        saveSessionSnapshotSoon();
        break;
      }
      var pickT = UI.dict || s;
      pickT.spellInput = (hwCh.length === 1 && hwCode >= 0x3131 && hwCode <= 0x3163)
        ? hangulKeyInput(pickT.spellInput, hwCh) : pickT.spellInput + hwCh;
      clearHW();
      render();
      break;
    }
    case "hw-undo":
      if (HW.timer) { clearTimeout(HW.timer); HW.timer = null; }
      HW.strokes.pop(); HW.drawing = null;
      recognizeHW(); drawHW(); syncHWCands();
      break;
    case "hw-clear": clearHW(); drawHW(); syncHWCands(); break;
    case "hw-back": {
      if (UI.view === "write" && UI.write && UI.write.hwMode && !UI.write.graded) {
        var backIdx = UI.write.focusIdx;
        UI.write.answers[backIdx] = hangulBackspace(UI.write.answers[backIdx] || "");
        syncWriteInput(backIdx);
        var hwLabel = document.getElementById("write-hw-label");
        if (hwLabel) {
          var hwW2 = UI.write.items[backIdx];
          hwLabel.textContent = "手写第 " + (backIdx + 1) + " 题「" +
            (hwW2 ? hwW2.meaning : "") + "」" +
            (UI.write.answers[backIdx] ? "，已写：" + UI.write.answers[backIdx] : "") +
            "（点默写纸上任意一题可换题）";
        }
        break;
      }
      var backT = UI.dict || s;
      backT.spellInput = hangulBackspace(backT.spellInput);
      syncSpellInput();
      break;
    }
    case "toggle-tile": s.tileMode = !s.tileMode; render(); break;
    case "tile-pick": s.built = s.built.concat([el.dataset.s]); render(); break;
    case "tile-remove": s.built = s.built.filter(function (_, i) { return i !== Number(el.dataset.i); }); render(); break;
    case "ko-key": {
      if (UI.view === "write" && UI.write && !UI.write.graded) {
        var wIdx = UI.write.focusIdx;
        UI.write.answers[wIdx] = hangulKeyInput(UI.write.answers[wIdx] || "", el.dataset.jamo);
        var wShift = UI.write.koShift;
        UI.write.koShift = false;
        syncWriteInput(wIdx);
        if (wShift) { syncWriteAnswersFromDOM(); render(); refocusWriteInput(); }
        break;
      }
      var keyT = UI.dict || s;
      var wasShift = keyT.koShift;
      keyT.spellInput = hangulKeyInput(keyT.spellInput, el.dataset.jamo);
      keyT.koShift = false;
      syncSpellInput();
      if (wasShift) render();
      break;
    }
    case "ko-back": {
      if (UI.view === "write" && UI.write && !UI.write.graded) {
        var bIdx = UI.write.focusIdx;
        UI.write.answers[bIdx] = hangulBackspace(UI.write.answers[bIdx] || "");
        syncWriteInput(bIdx);
        break;
      }
      var kbBackT = UI.dict || s;
      kbBackT.spellInput = hangulBackspace(kbBackT.spellInput);
      syncSpellInput();
      break;
    }
    case "ko-space": {
      if (UI.view === "write" && UI.write && !UI.write.graded) {
        var spIdx = UI.write.focusIdx;
        var spVal = UI.write.answers[spIdx] || "";
        if (spVal && !spVal.endsWith(" ")) UI.write.answers[spIdx] = spVal + " ";
        syncWriteInput(spIdx);
        break;
      }
      var spT = UI.dict || s;
      if (spT.spellInput && !spT.spellInput.endsWith(" ")) spT.spellInput += " ";
      syncSpellInput();
      break;
    }
    case "ko-clear": {
      if (UI.view === "write" && UI.write && !UI.write.graded) {
        UI.write.answers[UI.write.focusIdx] = "";
        syncWriteInput(UI.write.focusIdx);
        break;
      }
      var clT = UI.dict || s; clT.spellInput = ""; syncSpellInput(); break;
    }
    case "ko-shift": {
      if (UI.view === "write" && UI.write) {
        syncWriteAnswersFromDOM();
        UI.write.koShift = !UI.write.koShift;
        render(); refocusWriteInput();
        break;
      }
      var shT = UI.dict || s; shT.koShift = !shT.koShift; render(); break;
    }
    /* checkpoint / settlement */
    case "checkpoint-spell":
      startSession(shuffle(UI.spellCheckpoint.words), "spell", { fromCheckpoint: true });
      break;
    case "checkpoint-skip": continueLearn(UI.spellCheckpoint.hasNext); break;
    case "settlement-back": UI.settlement = null; UI.learnPlan = null; render(); break;
    case "settlement-spell":
      startSession(UI.settlement.results.map(function (r) { return r.word; }), "spell", { fromSettlement: true });
      break;
    case "settlement-meaning": UI.settlement.showMeaning = !UI.settlement.showMeaning; render(); break;
    case "settlement-list": UI.settlement.showList = !UI.settlement.showList; render(); break;
    case "settlement-continue": continueLearn(UI.settlement.hasNext); break;
  }
}
var eventTarget = null;
/* 默写纸韩语键盘：把状态里的答案写回当前题输入框并更新已填数，
   不整页重渲染，免得光标和滚动位置跳走 */
function syncWriteInput(idx) {
  var input = appEl.querySelector('.write-input[data-idx="' + idx + '"]');
  if (input && UI.write) input.value = UI.write.answers[idx] || "";
  var filled = document.getElementById("write-filled");
  if (filled && UI.write && !UI.write.graded) {
    filled.textContent = "已填 " + writeFilledCount() + " / " + UI.write.items.length;
  }
}
function scrollWriteRow(idx) {
  setTimeout(function () {
    var row = appEl.querySelector('.write-row[data-row-idx="' + idx + '"]');
    if (row) row.scrollIntoView({ block: "start", behavior: "smooth" });
  }, 60);
}
function refocusWriteInput() {
  if (!UI.write) return;
  var input = appEl.querySelector('.write-input[data-idx="' + UI.write.focusIdx + '"]');
  if (input) input.focus();
}
function syncSpellInput() {
  var input = document.getElementById("spell-input");
  var target = UI.dict || sess();
  if (input && target) input.value = target.spellInput;
}
/* 反方向：把输入框当前实值收回状态。系统韩语键盘组合中的音节
   不一定逐键发 input 事件，失焦确认时也可能只改输入框的值；
   交卷 / 放弃 / 存快照前先收一次，判的才是用户真正写下的内容 */
function syncSpellInputFromDOM(target) {
  var input = document.getElementById("spell-input");
  if (!input || !target) return;
  /* 只收当前题输入框的实值：旧题输入框（key 对不上）的残留
     值绝不能写回新题状态，这是复习默写串答的根源之一 */
  if (input.dataset.spellKey &&
      Number(input.dataset.spellKey) !== (target.spellKey || 0)) return;
  target.spellInput = stripPrevAnswer(target, input.value, input);
}
/* 系统韩语键盘组合残留剥离：新题第一次输入时，若输入框里
   先冒出上一题的完整答案（输入法把上一题组合文本提交进了
   新框），把这段前缀剥掉，只留真正新打的内容。正常逐字
   打字第一次事件只有一两个字母，不会误伤真答案。 */
function stripPrevAnswer(target, value, inputEl) {
  if (!target || !target.spellFresh) return value;
  var prev = String(target.prevSpellAnswer || "").trim();
  if (!prev || prev.length < 2) { target.spellFresh = false; return value; }
  if (value === prev) {
    if (inputEl) inputEl.value = "";
    return "";
  }
  if (value.length > prev.length && value.indexOf(prev) === 0) {
    var rest = value.slice(prev.length);
    if (inputEl) inputEl.value = rest;
    target.spellFresh = false;
    return rest;
  }
  if (value) target.spellFresh = false;
  return value;
}
function spellInputIsCurrent(el) {
  var target = UI.dict || sess();
  if (!target) return false;
  if (el.dataset.spellKey &&
      Number(el.dataset.spellKey) !== (target.spellKey || 0)) return false;
  return true;
}
appEl.addEventListener("click", function (e) {
  if (Date.now() < suppressClickUntil) return;
  eventTarget = e.target;
  var el = e.target.closest ? e.target.closest("[data-action]") : null;
  if (!el) return;
  handleAction(el.dataset.action, el);
  /* 韩语按键等不触发 render 的输入也要进快照 */
  saveSessionSnapshotSoon();
});
appEl.addEventListener("mousedown", function (e) {
  if (!sess()) return;
  /* keep focus in the spelling input while tapping on-screen Korean keys */
  var el = e.target.closest ? e.target.closest("[data-action]") : null;
  if (el && /^(ko-|hw-)/.test(el.dataset.action)) e.preventDefault();
});
var searchRaf = 0;
appEl.addEventListener("input", function (e) {
  if (e.target.id === "book-search") {
    UI.search = e.target.value;
    if (searchRaf) return;
    var update = function () {
      searchRaf = 0;
      var box = document.getElementById("book-results");
      if (box) box.innerHTML = bookResultsHTML();
    };
    searchRaf = window.requestAnimationFrame ? requestAnimationFrame(update) : setTimeout(update, 16);
  } else if (e.target.classList && e.target.classList.contains("write-input") && UI.write) {
    var wIdx2 = Number(e.target.dataset.idx);
    if (wIdx2 >= 0 && wIdx2 < UI.write.answers.length) {
      UI.write.answers[wIdx2] = e.target.value;
      UI.write.confirmBlank = false;
      var filledEl = document.getElementById("write-filled");
      if (filledEl && !UI.write.graded) {
        filledEl.textContent = "已填 " + writeFilledCount() + " / " + UI.write.items.length;
      }
      saveSessionSnapshotSoon();
    }
  } else if (e.target.id === "spell-input" && (UI.dict || sess())) {
    if (!spellInputIsCurrent(e.target)) return;
    var spellT = UI.dict || sess();
    spellT.spellInput = stripPrevAnswer(spellT, e.target.value, e.target);
    saveSessionSnapshotSoon();
  } else if (e.target.id === "comment-input") {
    /* 只存草稿不重渲染，免得打字时光标跳走；按钮状态直接改 DOM */
    UI.commentDraft = e.target.value;
    var postBtn = document.getElementById("comment-post-btn");
    if (postBtn) postBtn.disabled = UI.commentBusy || !UI.commentDraft.trim();
    var countEl = document.getElementById("comment-count");
    if (countEl) countEl.textContent = UI.commentDraft.length + " / 500";
  } else if (e.target.id === "bgm-volume") {
    /* 拖动音乐响度只改背景音乐音量和数字（韩语发音不受影响），不整页重渲染免得滑杆断手 */
    var pct = Math.max(0, Math.min(100, parseInt(e.target.value, 10) || 0));
    settings().bgmVolume = pct / 100;
    bgmApplyVolume();
    var volLabel = document.getElementById("bgm-vol-label");
    if (volLabel) volLabel.textContent = pct + "%";
    persist();
  } else if (e.target.id === "nickname-input") {
    /* 只存草稿不重渲染，免得打字时光标跳走 */
    UI.nicknameDraft = e.target.value;
  } else if (e.target.id && e.target.id.indexOf("auth-") === 0) {
    var key = { "auth-id": "id", "auth-pw": "pw", "auth-pw2": "pw2" }[e.target.id];
    if (key) UI.authForm[key] = e.target.value;
  }
});
/* 系统韩语键盘组合状态：正在拼的音节还没确认时，回车只是确认
   这个音节，不能当交卷——以前没这层保护，最后一个音节没拼完
   就被判错（군인、국적 这类带终声的词最容易中招） */
var spellComposing = false;
appEl.addEventListener("compositionstart", function (e) {
  if (e.target.id === "spell-input" ||
      (e.target.classList && e.target.classList.contains("write-input"))) spellComposing = true;
});
appEl.addEventListener("compositionend", function (e) {
  if (e.target.id === "spell-input") {
    spellComposing = false;
    var target = UI.dict || sess();
    if (target && spellInputIsCurrent(e.target)) {
      target.spellInput = stripPrevAnswer(target, e.target.value, e.target);
    }
  } else if (e.target.classList && e.target.classList.contains("write-input") && UI.write) {
    spellComposing = false;
    var cIdx = Number(e.target.dataset.idx);
    if (cIdx >= 0 && cIdx < UI.write.answers.length) UI.write.answers[cIdx] = e.target.value;
  }
});
appEl.addEventListener("focusout", function (e) {
  if (e.target.id === "spell-input" ||
      (e.target.classList && e.target.classList.contains("write-input"))) spellComposing = false;
});
appEl.addEventListener("submit", function (e) {
  if (e.target.id === "auth-form") {
    e.preventDefault();
    submitAuth();
  } else if (e.target.id === "nickname-form") {
    e.preventDefault();
    var nickInput = document.getElementById("nickname-input");
    if (nickInput) UI.nicknameDraft = nickInput.value;
    submitNickname();
  } else if (e.target.id === "dict-form") {
    e.preventDefault();
    if (spellComposing) return; /* 回车先确认音节，确认完再交卷 */
    submitDictation(false);
  }
});
function handleFilePick(e) {
  if (e.target.id === "backup-file" && e.target.files && e.target.files[0]) {
    importBackupFile(e.target.files[0]);
  } else if (e.target.id === "wallpaper-file" && e.target.files && e.target.files[0]) {
    handleWallpaperFile(e.target.files[0]);
    e.target.value = "";
  } else if (e.target.id === "profile-avatar-file" && e.target.files && e.target.files[0]) {
    handleProfileAvatarFile(e.target.files[0]);
    e.target.value = "";
  } else if (e.target.id === "bgm-file" && e.target.files && e.target.files.length) {
    bgmImportFiles(e.target.files);
    e.target.value = "";
  }
}
appEl.addEventListener("change", handleFilePick);
/* 部分安卓 WebView 选完文件只发 input 不发 change，以前选了歌
   页面毫无反应、像没导入；两个事件都接，先到的把 value 清空，
   后到的看到空文件列表自然跳过，不会重复导入。 */
appEl.addEventListener("input", function (e) {
  if (e.target.id === "bgm-file") handleFilePick(e);
});
/* 电脑上把歌曲文件拖进页面直接导入（设置页/任意页都可） */
document.addEventListener("dragover", function (e) {
  if (e.dataTransfer && Array.prototype.indexOf.call(e.dataTransfer.types || [], "Files") >= 0) {
    e.preventDefault();
  }
});
document.addEventListener("drop", function (e) {
  if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) {
    e.preventDefault();
    bgmImportFiles(e.dataTransfer.files);
  }
});
appEl.addEventListener("focusin", function (e) {
  if (e.target.classList && e.target.classList.contains("write-input") && UI.write) {
    var newFocusIdx = Number(e.target.dataset.idx) || 0;
    var focusChanged = UI.write.focusIdx !== newFocusIdx;
    UI.write.focusIdx = newFocusIdx;
    if (UI.write.hwMode && focusChanged && !UI.write.graded) {
      /* 手写换题：高亮、题目标签、手写上下文跟着换，笔迹清掉 */
      syncWriteAnswersFromDOM();
      clearHW();
      ensureHWChars(UI.write.items[newFocusIdx].ko);
      render();
      scrollWriteRow(newFocusIdx);
      return;
    }
    if (UI.write.showKb) {
      var wEl = e.target;
      setTimeout(function () { wEl.scrollIntoView({ block: "center", behavior: "smooth" }); }, 60);
    }
  }
  if (e.target.id === "spell-input") {
    var el = e.target;
    setTimeout(function () { el.scrollIntoView({ block: "center", behavior: "smooth" }); }, 300);
  }
});

/* ---------- keyboard ---------- */
document.addEventListener("keydown", function (e) {
  var target = e.target;
  /* 上传背景卡片是 label，键盘回车/空格也要能打开相册 */
  if (target && target.closest && target.closest("label.wp-upload") &&
      (e.key === "Enter" || e.key === " ")) {
    e.preventDefault();
    var wf = document.getElementById("wallpaper-file");
    if (wf && !UI.wallpaperUploading) wf.click();
    return;
  }
  var typing = target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA");
  /* 默写纸里回车跳到下一题；韩语键盘组合中的回车只确认音节，不跳 */
  if (target && target.classList && target.classList.contains("write-input") &&
      e.key === "Enter" && !spellComposing && UI.write && !UI.write.graded) {
    e.preventDefault();
    var nextIdx = (Number(target.dataset.idx) || 0) + 1;
    var nextInput = appEl.querySelector('.write-input[data-idx="' + nextIdx + '"]');
    if (nextInput) { nextInput.focus(); nextInput.scrollIntoView({ block: "center", behavior: "smooth" }); }
    else gradeWrite();
    return;
  }
  var s = sess();
  if (s) {
    var task = curTask();
    if (!task) return;
    var word = task.word;
    if (e.altKey && e.code === "Space") { e.preventDefault(); undo(); return; }
    if (e.altKey && (e.key === "t" || e.key === "T")) {
      e.preventDefault();
      if (task.round === "spell") spellHint();
      return;
    }
    if (s.phase === "detail") {
      var dk = e.key.toLowerCase();
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); nextFromDetail(); }
      else if (dk === "s") { var ex = exampleOf(word); if (ex) speakKorean(ex.ko, settings().rate); }
      else if (dk === "n") toggleFavorite(word);
      else if (dk === "d") { s.detailTab = "lesson"; render(); }
      else if (dk === "j" || dk === "k") {
        var tabs = ["collocation", "lesson", "similar"];
        var idx = tabs.indexOf(s.detailTab);
        s.detailTab = tabs[(idx + (dk === "k" ? 1 : tabs.length - 1)) % tabs.length];
        render();
      }
      return;
    }
    if (s.phase === "reveal" && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault(); continueFromReveal(); return;
    }
    if (s.phase === "reveal" && (e.key === "n" || e.key === "N")) { toggleFavorite(word); return; }
    if (e.key === "Delete" && !typing) { markMastered(); return; }
    if (s.phase === "answer" && (task.round === "choice" || task.round === "listen") && e.key === " " && !typing) {
      e.preventDefault(); showAnswer(); return;
    }
    if (typing) {
      /* 输入法组合中：回车/Esc 是确认或取消正在拼的音节，不交卷 */
      if (e.isComposing || e.keyCode === 229 || spellComposing) return;
      if (e.key === "Enter") submitSpell();
      if (e.key === "Escape") giveUpSpell();
      return;
    }
    var k = e.key.toLowerCase();
    if (k === "c") toggleFavorite(word);
    else if (k === "f") jumpToSpell();
    else if (k === "s" && task.round === "context") {
      var ex2 = exampleOf(word);
      if (ex2) speakKorean(ex2.ko, settings().rate);
    }
    else if ((task.round === "context" || task.round === "final") && s.phase === "answer") {
      if (k === "q") pickContext(true);
      else if (k === "e") pickContext(false);
      else if (k === "t") speakKorean(word.ko, settings().rate);
    } else if (task.round === "judge" && s.phase === "answer") {
      if (k === "q") pickJudge("know");
      else if (k === "w") pickJudge("fuzzy");
      else if (k === "e") pickJudge("forgot");
    } else if ((task.round === "choice" || task.round === "listen") && s.phase === "answer" &&
               ["1", "2", "3", "4"].indexOf(k) >= 0) {
      var opt = s.options[Number(k) - 1];
      if (opt) pickOption(opt);
    } else if (task.round === "spell" && s.phase === "answer") {
      if (e.key === "Enter") submitSpell();
      if (e.key === "Escape") giveUpSpell();
    }
    return;
  }
  if (UI.spellCheckpoint) {
    if (e.key === "Enter") {
      startSession(shuffle(UI.spellCheckpoint.words), "spell", { fromCheckpoint: true });
    } else if (e.key === "Escape") continueLearn(UI.spellCheckpoint.hasNext);
    return;
  }
  if (UI.settlement) {
    if (e.key === "Enter") continueLearn(UI.settlement.hasNext);
    else if (e.key.toLowerCase() === "f") {
      startSession(UI.settlement.results.map(function (r) { return r.word; }), "spell", { fromSettlement: true });
    }
    return;
  }
  if (e.key === "Escape" && !typing) { goBack(); return; }
  if (UI.view === "home" && !UI.detailWord && !UI.showCalendar && !UI.showCoins &&
      !shouldShowUpdateNotice() && !typing) {
    if (e.key.toLowerCase() === "l") startDailyLearn();
    if (e.key.toLowerCase() === "r") startReview(dueWords());
  }
});


/* ---------- 返回上一页：历史栈 + 左滑手势 ----------
   手机上从边缘往里划（或安卓返回键）走的是浏览器历史：以前应用内
   没往历史栈里放东西，一划就直接退出到桌面。现在离开首页根层时
   往历史栈压一个哨兵条目，返回先被 popstate 接住，退一层应用内
   页面再把哨兵压回去；在首页根层不压，返回照常退出。
   应用内左滑（任意位置向左划、或左边缘向右划）走同一条 goBack，
   与返回键行为一致；系统手势与应用内手势同一次触发只退一层。 */
var navTrapArmed = false, lastBackAt = 0, suppressClickUntil = 0;
function atNavRoot() {
  return UI.view === "home" && !UI.session && !UI.settlement && !UI.spellCheckpoint &&
    !UI.detailWord && !UI.showCalendar && !UI.showCoins && !UI.doneResults && !showFirstPick() &&
    !shouldShowUpdateNotice();
}
function armNavTrapIfNeeded() {
  if (navTrapArmed || atNavRoot()) return;
  try {
    history.pushState({ hanBackTrap: 1 }, "");
    navTrapArmed = true;
  } catch (e) { /* 历史栈不可用时左滑手势仍可返回 */ }
}
function goBack() {
  if (shouldShowUpdateNotice()) { closeUpdateNotice(); return true; }
  if (showFirstPick()) {
    ensureAvatars().pickDismissed = true;
    persist(); flushPersist();
    render();
    return true;
  }
  if (UI.detailWord) { UI.detailWord = null; render(); return true; }
  if (UI.showCoins) {
    if (UI.avatarConfirm) UI.avatarConfirm = null;
    else UI.showCoins = false;
    render(); return true;
  }
  if (UI.showCalendar) { UI.showCalendar = false; render(); return true; }
  if (UI.doneResults) { UI.doneResults = null; render(); return true; }
  if (UI.session) { exitSession(); return true; }
  if (UI.spellCheckpoint) { continueLearn(UI.spellCheckpoint.hasNext); return true; }
  if (UI.settlement) { UI.settlement = null; UI.learnPlan = null; render(); return true; }
  if (UI.confirmReset) { UI.confirmReset = false; render(); return true; }
  if (UI.confirmDeleteWallpaper) { UI.confirmDeleteWallpaper = false; render(); return true; }
  if (UI.view === "book" && UI.bookLesson !== null) { UI.bookLesson = null; render(); return true; }
  if (UI.view !== "home") {
    UI.view = "home"; UI.bookLesson = null;
    UI.confirmReset = false; UI.confirmDeleteWallpaper = false;
    render(); return true;
  }
  return false;
}
window.addEventListener("popstate", function () {
  navTrapArmed = false;
  var now = Date.now();
  if (now - lastBackAt < 600) { armNavTrapIfNeeded(); return; }
  lastBackAt = now;
  if (goBack()) armNavTrapIfNeeded();
  else { try { history.back(); } catch (e) { /* 已在最外层，交给系统退出 */ } }
});
var swipeStart = null;
document.addEventListener("touchstart", function (e) {
  if (e.touches.length !== 1) { swipeStart = null; return; }
  var t = e.touches[0];
  if (e.target && e.target.closest && e.target.closest(".pet,.hw-pad,input,textarea,select")) {
    swipeStart = null; return;
  }
  swipeStart = { x: t.clientX, y: t.clientY, time: Date.now() };
}, { passive: true });
document.addEventListener("touchend", function (e) {
  if (!swipeStart || !e.changedTouches.length) { swipeStart = null; return; }
  var t = e.changedTouches[0];
  var dx = t.clientX - swipeStart.x, dy = t.clientY - swipeStart.y;
  var dt = Date.now() - swipeStart.time;
  var fromLeftEdge = swipeStart.x <= 28;
  swipeStart = null;
  if (dt > 700 || Math.abs(dy) > 64) return;
  var swipeBack = dx < -80 || (fromLeftEdge && dx > 64);
  if (!swipeBack) return;
  lastBackAt = Date.now();
  suppressClickUntil = Date.now() + 450;
  goBack();
}, { passive: true });
document.addEventListener("touchcancel", function () { swipeStart = null; }, { passive: true });


/* ---------- PWA / iPhone 添加到主屏幕 ----------
   manifest + apple-touch-icon + 全屏 meta 在 <head> 里；
   这里负责：iOS Safari 引导卡（可关闭记住）、service worker 注册、
   Cache API 预缓存兜底、Android 安装提示捕获。 */
var IOS_INSTALL_KEY = "hanyu-ios-install-dismissed-v1";
var iosInstallEl = null;
var iosInstallAutoReady = false;   /* 打开约 1.2 秒后才自动弹，不抢首屏 */
var deferredInstallPrompt = null;
function isStandaloneApp() {
  return !!(window.navigator.standalone ||
    (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches));
}
function isIosSafari() {
  var ua = window.navigator.userAgent || "";
  var ios = /iPhone|iPad|iPod/.test(ua) ||
    (window.navigator.platform === "MacIntel" && window.navigator.maxTouchPoints > 1);
  /* 只要 Safari 本体：Chrome/火狐/Edge 的 iOS 版和 App 内嵌浏览器没有
     「添加到主屏幕」，弹了也加不了 */
  var safari = /Safari\//.test(ua) &&
    !/CriOS|FxiOS|EdgiOS|OPiOS|OPT\/|YaBrowser|DuckDuckGo/.test(ua);
  return ios && safari;
}
function iosInstallDismissed() {
  try { return window.localStorage.getItem(IOS_INSTALL_KEY) === "1"; }
  catch (e) { return false; }
}
function dismissIosInstall() {
  UI.showIosInstall = false;
  try { window.localStorage.setItem(IOS_INSTALL_KEY, "1"); } catch (e) {}
  syncIosInstall();
}
function shouldShowIosInstall() {
  if (UI.showIosInstall) return !isStandaloneApp();
  return iosInstallAutoReady && isIosSafari() && !isStandaloneApp() &&
    !STANDALONE && /^https?:$/.test(window.location.protocol) &&
    !iosInstallDismissed() && UI.view === "home" && !UI.session &&
    !showFirstPick() && !shouldShowUpdateNotice();
}
var SHARE_ICON_SVG = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V4"/><polyline points="7.5 8.5 12 4 16.5 8.5"/><path d="M5 12v7a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19v-7"/></svg>';
var ADD_HOME_ICON_SVG = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3.5"/><path d="M12 8.5v7M8.5 12h7"/></svg>';
function syncIosInstall() {
  if (!shouldShowIosInstall()) {
    if (iosInstallEl && iosInstallEl.parentNode) iosInstallEl.parentNode.removeChild(iosInstallEl);
    return;
  }
  if (!iosInstallEl) {
    iosInstallEl = document.createElement("section");
    iosInstallEl.className = "ios-install";
    iosInstallEl.setAttribute("role", "dialog");
    iosInstallEl.setAttribute("aria-label", "添加到 iPhone 主屏幕");
    iosInstallEl.innerHTML =
      '<div class="ios-install-head">' +
      '<img class="ios-install-icon" src="assets/apple-touch-icon.png" alt="" />' +
      '<div><h2>把韩语单词加到主屏幕</h2>' +
      '<p class="ios-install-sub">全屏打开像 App 一样，没有地址栏</p></div>' +
      '<button type="button" class="ios-install-x" data-action="ios-install-close" aria-label="关闭，不再提示">' +
      icon("x", 20) + "</button></div>" +
      '<ol class="ios-steps">' +
      '<li><span class="ios-step-n">1</span><span class="ios-step-ic">' + SHARE_ICON_SVG +
      '</span><span>点 Safari 底部的「分享」按钮</span></li>' +
      '<li><span class="ios-step-n">2</span><span class="ios-step-ic">' + ADD_HOME_ICON_SVG +
      '</span><span>在菜单里选「添加到主屏幕」</span></li>' +
      '<li><span class="ios-step-n">3</span><span style="flex:1">点右上角「添加」，桌面就有「洛水韩语」新图标了（旧图标不会自动变，删掉旧的再加）</span></li>' +
      "</ol>" +
      '<button type="button" class="pill pill-accent ios-install-btn" data-action="ios-install-close">知道了</button>';
  }
  if (iosInstallEl.parentNode !== appEl) appEl.appendChild(iosInstallEl);
}
window.addEventListener("beforeinstallprompt", function (e) {
  e.preventDefault();
  deferredInstallPrompt = e;
});
window.addEventListener("appinstalled", function () {
  deferredInstallPrompt = null;
  dismissIosInstall();
});
/* 离线缓存：优先 service worker（assets/sw.js，尝试根作用域；
   托管不给根作用域时注册会失败，静默跳过），再用 Cache API
   把页面和图片预缓存一份兜底。单文件离线版 / 本地文件不跑。 */
function initOfflineCache() {
  if (STANDALONE || !/^https?:$/.test(window.location.protocol)) return;
  if ("serviceWorker" in window.navigator) {
    window.navigator.serviceWorker
      .register("assets/sw.js", { scope: "./" })
      .catch(function () {
        /* 托管不给根作用域：退回 assets/ 作用域，至少把预缓存清单
           （页面+图片+形象）填进 Cache API；完整离线拦截需要
           sw.js 位于站点根目录，见 assets/sw.js 头部说明 */
        return window.navigator.serviceWorker.register("assets/sw.js");
      })
      .catch(function () {});
  }
  if ("caches" in window) {
    var warm = ["./index.html", "assets/manifest.webmanifest", "assets/cover.webp",
      "assets/app.css", "assets/native-bridge.js", "assets/cover.js",
      "assets/data.js", "assets/ko-new-review.js", "assets/ko-ex-audio.js",
      "assets/app.js",
      "assets/apple-touch-icon.png", "assets/icon-192.png", "assets/icon-512.png"];
    window.caches.open("hanyu-pwa-v15").then(function (c) {
      warm.forEach(function (u) { c.add(u).catch(function () {}); });
    }).catch(function () {});
  }
}
setTimeout(function () { iosInstallAutoReady = true; syncIosInstall(); }, 1200);

/* ---------- init ---------- */
if (window.matchMedia) {
  var mq = window.matchMedia("(prefers-color-scheme: dark)");
  if (mq.addEventListener) mq.addEventListener("change", render);
}
/* 切后台 / 被系统回收前强制落盘：进度 + 会话快照一起存，
   回来（哪怕页面已被重载）还是离开时那个词、那一关 */
function flushAllState() { tickStudyClock(); flushPersist(); saveSessionSnapshot(); }
setInterval(tickStudyClock, 5000);
window.addEventListener("pagehide", flushAllState);
window.addEventListener("beforeunload", flushAllState);
document.addEventListener("freeze", flushAllState);
document.addEventListener("visibilitychange", function () {
  if (document.visibilityState === "hidden") {
    flushAllState();
    if (bgmIsPlaying() || BGM.loading) { BGM.resumeOnShow = true; bgmPause(); }
  } else {
    var s = sess();
    if (s && s.phase === "correct") scheduleCorrectAdvance(s);
    if (BGM.resumeOnShow && settings().bgmOn) {
      BGM.resumeOnShow = false;
      bgmPlay(bgmCurrentId(), true);
    }
    /* iPhone 主屏幕版常驻后台不重载页面：切回来时再静默查一次新版 */
    silentCheckWebUpdate();
    refreshUidFromCloud();
    if (UI.moveReward.state === "error") claimMoveReward();
  }
});
/* 点按/按键/聚焦都刷新学习计时的活跃时间 */
document.addEventListener("pointerdown", studyForeground, { passive: true });
document.addEventListener("click", studyForeground, { passive: true });
document.addEventListener("keydown", studyForeground);
window.addEventListener("focus", studyForeground);
/* unlock audio on the first tap/keypress; also replays blocked autoplay */
document.addEventListener("pointerdown", unlockAudio, { passive: true });
document.addEventListener("touchstart", unlockAudio, { passive: true });
document.addEventListener("keydown", unlockAudio);
/* 重开先恢复上次会话（若有），再首渲染，直接回到离开时的画面 */
restoreSessionSnapshot();
render();
/* 打开就向云端核对 UID（主页也刷），本机旧 UID 不再露面 */
refreshUidFromCloud();
initOfflineCache();
/* 读回导入的本地音乐（IndexedDB），读完若已点按过页面就接着播 */
bgmLoadImported();
/* 上次登录过就稍后联网核对登录态，首页头像旁的 ID 以云端为准；
   没登录过不连云端，学习和离线使用完全不受影响。
   已登录的顺带自动领搬站补偿（每账号一次，领过自动跳过）。 */
if (cachedAccountId()) setTimeout(function () {
  refreshAuth();
  claimMoveReward();
}, 900);
/* 打开时静默查新版（稍等首屏/封面，不抢带宽）；有新版才出顶部提示条 */
setTimeout(silentCheckWebUpdate, 600);
window.addEventListener("pageshow", function (e) {
  if (e.persisted) {
    silentCheckWebUpdate(); refreshUidFromCloud();
    if (UI.moveReward.state === "error") claimMoveReward();
  }
});
