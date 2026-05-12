/* AI生成代码开始 - 全局应用状态对象（包含游戏进度、音频、场景等核心状态） */
var app = {
  level: 0,
  round: 1,
  reputation: 60,
  totalProfit: 0,
  allRounds: [],
  decision: { p: 6, pack: "普通", channel: "线下", m: 0 },
  last: { k: 0, b: 0, x0: 0, x: 0, y: 0 },
  currentCrowd: [],
  chartCurrent: null,
  chartAnimFrame: null,
  chartTrails: [],
  chartSprint: null,
  chartLogicalW: 400,
  chartLogicalH: 240,
  chartDpr: 1,
  _lastChartSize: null,
  _lastChartDpr: null,
  typewriterTimer: null,
  audio: {
    enabled: false,
    bgmOn: false,
    ctx: null,
    masterGain: null,
    bgmTimer: null,
    bgmIndex: 0
  },
  sceneRollKey: "",
  sceneBonus: { demand: 0, F: 0, text: "" },
  currentFlavour: "",
  toastTimer: null
};
/* AI生成代码结束 */

var consecutiveProfit = 0;
var consecutiveLoss = 0;
var askOnce = {};

/* AI生成代码开始 - 通用工具函数集（数学计算、DOM操作、确认框等） */
function setText(id, t) { document.getElementById(id).innerText = t; }
function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
function round2(v) { return Math.round(v * 100) / 100; }
function lerp(a, b, t) { return a + (b - a) * t; }
function finiteLerp(a, b, t) {
  if (!Number.isFinite(a) && !Number.isFinite(b)) return Infinity;
  if (!Number.isFinite(a)) return b;
  if (!Number.isFinite(b)) return a;
  return lerp(a, b, t);
}

function confirmOnce(id, msg) {
  if (askOnce[id]) return askOnce[id];
  askOnce[id] = window.confirm(msg);
  return askOnce[id];
}

function textAvatar(label) {
  var d = document.createElement("div");
  d.style.width = "47%";
  d.style.height = "220px";
  d.style.borderRadius = "20px";
  d.style.display = "grid";
  d.style.placeItems = "center";
  d.style.fontWeight = "900";
  d.style.background = "linear-gradient(180deg,#fff5d4,#ffe6b4)";
  d.style.border = "2px dashed #cc9b4f";
  d.innerText = label;
  return d;
}
/* AI生成代码结束 */
