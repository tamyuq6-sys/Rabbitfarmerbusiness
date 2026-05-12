function resizeChartCanvas() {
  var canvas = document.getElementById("chart");
  var wrap = document.getElementById("chart-canvas-wrap");
  if (!canvas || !wrap) return false;
  var rect = wrap.getBoundingClientRect();
  var dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  var w = Math.max(1, Math.floor(rect.width));
  var h = Math.max(1, Math.floor(rect.height));
  if (w < 4 || h < 4) return false;
  var same = app._lastChartSize && app._lastChartSize.w === w && app._lastChartSize.h === h && app._lastChartDpr === dpr;
  if (!same) {
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    app._lastChartSize = { w: w, h: h };
    app._lastChartDpr = dpr;
  }
  app.chartLogicalW = w;
  app.chartLogicalH = h;
  app.chartDpr = dpr;
  return true;
}

/* AI生成代码开始 - Canvas利润曲线图表核心绘制引擎 */
function drawChart(d) {
  if (!resizeChartCanvas()) return;
  var canvas = document.getElementById("chart");
  var ctx = canvas.getContext("2d");
  var w = app.chartLogicalW;
  var h = app.chartLogicalH;
  var dpr = app.chartDpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  var p = Math.max(28, Math.min(40, Math.floor(w * 0.085)));
  ctx.strokeStyle = "#d9c9ac";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(p, h - p); ctx.lineTo(w - 8, h - p);
  ctx.moveTo(p, h - p); ctx.lineTo(p, 8);
  ctx.stroke();

  var maxX = 160;
  var minY = -300;
  var maxY = 320;
  var sx = function(x) { return p + (x / maxX) * (w - p - 12); };
  var sy = function(y) { return h - p - ((y - minY) / (maxY - minY)) * (h - p - 12); };

  ctx.strokeStyle = "rgba(180,150,110,.2)";
  for (var i = 1; i <= 4; i += 1) {
    var gx = p + ((w - p - 12) / 5) * i;
    ctx.beginPath(); ctx.moveTo(gx, 8); ctx.lineTo(gx, h - p); ctx.stroke();
  }
  for (var j = 1; j <= 4; j += 1) {
    var gy = 8 + ((h - p - 12) / 5) * j;
    ctx.beginPath(); ctx.moveTo(p, gy); ctx.lineTo(w - 8, gy); ctx.stroke();
  }

  ctx.setLineDash([5, 5]);
  ctx.strokeStyle = "#9fce7d";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(sx(0), sy(levels[app.level].targetProfit));
  ctx.lineTo(sx(maxX), sy(levels[app.level].targetProfit));
  ctx.stroke();
  ctx.setLineDash([]);

  app.chartTrails.forEach(function(tr) {
    var t0 = -tr.b;
    var t1 = tr.k * maxX - tr.b;
    ctx.strokeStyle = "rgba(255,150,66," + tr.alpha + ")";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(sx(0), sy(t0));
    ctx.lineTo(sx(maxX), sy(t1));
    ctx.stroke();
  });

  ctx.strokeStyle = "#f08a24";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  var y0 = -d.b;
  var y1 = d.k * maxX - d.b;
  ctx.moveTo(sx(0), sy(y0));
  ctx.lineTo(sx(maxX), sy(y1));
  ctx.stroke();

  chartDot(ctx, sx(d.x), sy(d.y), "#388e3c");
  chartLabel(ctx, "(" + Math.round(d.x) + "," + round2(d.y) + ")", sx(d.x) + 6, sy(d.y) - 8);

  if (app.chartSprint) {
    var sp = app.chartSprint.progress;
    var sxp = sx(d.x * sp);
    var syp = sy(d.k * (d.x * sp) - d.b);
    for (var k = 0; k < 5; k += 1) {
      var back = k * 6;
      chartDot(ctx, sxp - back, syp, "rgba(56,142,60," + (0.45 - k * 0.08) + ")");
    }
    chartDot(ctx, sxp, syp, "#1d7c2f");
  }

  if (Number.isFinite(d.x0)) {
    chartDot(ctx, sx(d.x0), sy(0), "#d95757");
    chartLabel(ctx, "x₀=" + d.x0, sx(d.x0) + 6, sy(0) - 8);
  }

  chartLabel(ctx, "利润 y", 6, 14);
  chartLabel(ctx, "销量 x", w - 44, h - 10);
}
/* AI生成代码结束 */

function chartDot(ctx, x, y, c) {
  ctx.fillStyle = c;
  ctx.beginPath();
  ctx.arc(x, y, 4.5, 0, Math.PI * 2);
  ctx.fill();
}

function chartLabel(ctx, text, x, y) {
  var fs = Math.max(11, Math.min(13, Math.floor((app.chartLogicalW || 400) / 34)));
  ctx.fillStyle = "#4a3320";
  ctx.font = "600 " + fs + "px \"Microsoft YaHei\", \"PingFang SC\", sans-serif";
  ctx.fillText(text, x, y);
}

/* AI生成代码开始 - 图表动画系统（平滑过渡、冲刺动画、天平动画） */
function animateChartAndKpi(target) {
  if (!app.chartCurrent) {
    app.chartCurrent = Object.assign({}, target);
    updateKpi(target);
    drawChart(target);
    return;
  }
  app.chartTrails.push(Object.assign({}, app.chartCurrent, { alpha: 0.45 }));
  if (app.chartAnimFrame) cancelAnimationFrame(app.chartAnimFrame);
  var start = Object.assign({}, app.chartCurrent);
  var startTime = performance.now();
  var duration = 480;
  var smooth = function(t) { return 1 - Math.pow(1 - t, 3); };
  var tick = function(now) {
    var t = Math.min(1, (now - startTime) / duration);
    var e = smooth(t);
    var d = {
      k: lerp(start.k, target.k, e),
      b: lerp(start.b, target.b, e),
      x0: finiteLerp(start.x0, target.x0, e),
      x: lerp(start.x, target.x, e),
      y: lerp(start.y, target.y, e)
    };
    app.chartCurrent = d;
    app.chartTrails.forEach(function(tl) { tl.alpha *= 0.95; });
    app.chartTrails = app.chartTrails.filter(function(tl) { return tl.alpha > 0.03; });
    updateKpi(d);
    drawChart(d);
    if (t < 1) {
      app.chartAnimFrame = requestAnimationFrame(tick);
    } else {
      app.chartCurrent = Object.assign({}, target);
      updateKpi(target);
      drawChart(target);
    }
  };
  app.chartAnimFrame = requestAnimationFrame(tick);
}

function playSprintAnimation(d) {
  return new Promise(function(resolve) {
    var startAt = performance.now();
    var duration = 560;
    app.chartSprint = { progress: 0, targetX: d.x, targetY: d.y };
    var run = function(now) {
      if (!app.chartSprint) {
        resolve();
        return;
      }
      var t = Math.min(1, (now - startAt) / duration);
      if (t < 1) {
        app.chartSprint.progress = t;
        drawChart(app.chartCurrent || d);
        requestAnimationFrame(run);
      } else {
        app.chartSprint = null;
        drawChart(app.chartCurrent || d);
        resolve();
        return;
      }
    };
    requestAnimationFrame(run);
  });
}

function playProfitScaleAnimation(d) {
  var scaleBeam = document.getElementById('scale-beam');
  var leftPan = document.querySelector('.left-pan');
  var rightPan = document.querySelector('.right-pan');
  var scaleResult = document.getElementById('scale-result');

  if (!scaleBeam || !leftPan || !rightPan) return;

  scaleBeam.className = 'scale-beam';
  leftPan.className = 'scale-pan left-pan';
  rightPan.className = 'scale-pan right-pan';
  scaleResult.className = 'scale-result';

  setTimeout(function() {
    if (d.y > 0) {
      scaleBeam.classList.add('tilt-left');
      leftPan.classList.add('profit');
      scaleResult.className = 'scale-result profit';
      scaleResult.textContent = '💰 累计盈利 +' + Math.round(d.y);
      playSfx("good");
    } else if (d.y < 0) {
      scaleBeam.classList.add('tilt-right');
      rightPan.classList.add('loss');
      scaleResult.className = 'scale-result loss';
      scaleResult.textContent = '📉 累计亏损 ' + Math.round(d.y);
      playSfx("warn");
    } else {
      scaleBeam.classList.add('balance');
      scaleResult.className = 'scale-result';
      scaleResult.textContent = '⚖️ 累计平衡';
    }
  }, 300);
}
/* AI生成代码结束 */
