function showToast(msg) {
  var t = document.getElementById("game-toast");
  if (!t || !msg) return;
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(app.toastTimer);
  app.toastTimer = setTimeout(function() { t.classList.remove("show"); }, 3200);
}

function chipIcon(key, v) {
  if (key === "p") return "🍎";
  if (key === "pack") {
    if (v === "精致纸盒包装") return "✨";
    if (v === "普通纸盒包装") return "📦";
    if (v === "塑料袋") return "🛍️";
    return "📦";
  }
  if (key === "channel") {
    return ({ "线下": "🏪", "团购": "🛒", "直播": "📱" })[v] || "🏪";
  }
  if (key === "m") return "📢";
  return "⭐";
}

/* AI生成代码开始 - 游戏选择卡渲染系统（苹果种类/包装/渠道/营销的动态卡片生成） */
function renderGameChips(el, values, key) {
  el.innerHTML = "";
  values.forEach(function(v) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "game-card " + (app.decision[key] === v ? "active" : "");
    if (key === "appleType") {
      var img = document.createElement("img");
      img.src = v.image;
      img.style.width = "30px";
      img.style.height = "30px";
      img.style.objectFit = "contain";
      img.style.marginBottom = "2px";
      b.appendChild(img);
      var lab = document.createElement("span");
      lab.className = "gc-label";
      lab.textContent = v.name;
      b.appendChild(lab);
      var price = document.createElement("span");
      price.style.fontSize = "10px";
      price.style.color = "#7a4f28";
      price.style.marginTop = "2px";
      price.textContent = "¥" + v.price;
      b.appendChild(price);
    } else if (key === "pack") {
      var img2 = document.createElement("img");
      if (v === "塑料袋") {
        img2.src = "./src/plasticbag.png";
      } else if (v === "普通纸盒包装") {
        img2.src = "./src/putong.png";
      } else if (v === "精致纸盒包装") {
        img2.src = "./src/jingzhi.png";
      }
      img2.style.width = "30px";
      img2.style.height = "30px";
      img2.style.objectFit = "contain";
      img2.style.marginBottom = "2px";
      b.appendChild(img2);
      var lab2 = document.createElement("span");
      lab2.className = "gc-label";
      lab2.textContent = v;
      b.appendChild(lab2);
      var cost = document.createElement("span");
      cost.style.fontSize = "10px";
      cost.style.color = "#7a4f28";
      cost.style.marginTop = "2px";
      if (v === "塑料袋") {
        cost.textContent = "成本0.5元";
      } else if (v === "普通纸盒包装") {
        cost.textContent = "成本1元";
      } else if (v === "精致纸盒包装") {
        cost.textContent = "成本3元";
      }
      b.appendChild(cost);
    } else if (key === "m") {
      var icon = document.createElement("span");
      icon.className = "gc-icon";
      icon.textContent = chipIcon(key, v);
      var lab3 = document.createElement("span");
      lab3.className = "gc-label";
      lab3.textContent = "营销投入 " + v;
      b.appendChild(icon);
      b.appendChild(lab3);
      var cost2 = document.createElement("span");
      cost2.style.fontSize = "10px";
      cost2.style.color = "#7a4f28";
      cost2.style.marginTop = "2px";
      if (v === 0) {
        cost2.textContent = "成本0元";
      } else if (v === 1) {
        cost2.textContent = "成本40元，口碑+2";
      } else if (v === 2) {
        cost2.textContent = "成本80元，口碑+3";
      }
      b.appendChild(cost2);
      if (v > 0) {
        var risk = document.createElement("span");
        risk.style.fontSize = "9px";
        risk.style.color = "#d9534f";
        risk.style.marginTop = "2px";
        risk.textContent = "可能吸引额外群体，也可能亏本";
        b.appendChild(risk);
      }
    } else {
      var icon2 = document.createElement("span");
      icon2.className = "gc-icon";
      icon2.textContent = chipIcon(key, v);
      var lab4 = document.createElement("span");
      lab4.className = "gc-label";
      lab4.textContent = String(v);
      b.appendChild(icon2);
      b.appendChild(lab4);
    }
    b.onclick = function() {
      app.decision[key] = v;
      renderLevel();
      updateScene();
      if (key !== 'm') {
        showMatchHint();
      }
    };
    el.appendChild(b);
  });
}
/* AI生成代码结束 */

function updateKpi(d) {
  setText("k-val", round2(d.k));
  setText("b-val", round2(d.b));
  setText("x0-val", Number.isFinite(d.x0) ? Math.round(d.x0) : "∞");
  animateNumber("x-val", Math.round(d.x));
  animateNumber("y-val", round2(d.y));
  setText("r-val", app.reputation);
  document.getElementById("y-val").className = "v " + (d.y >= 0 ? "ok" : "danger");
  var el = document.getElementById("chart-formula");
  if (el) el.textContent = "y = " + round2(d.k) + "x − " + round2(d.b);
  updateLedger(d);
}

function animateNumber(elementId, targetValue) {
  var element = document.getElementById(elementId);
  if (!element) return;

  targetValue = parseFloat(targetValue) || 0;
  var currentText = element.textContent;
  var currentValue = parseFloat(currentText) || 0;

  var difference = targetValue - currentValue;
  var duration = 1000;
  var startTime = performance.now();

  function updateNumber(currentTime) {
    var elapsed = currentTime - startTime;
    var progress = Math.min(elapsed / duration, 1);

    var easeOut = 1 - Math.pow(1 - progress, 3);

    var animatedValue;
    if (elementId === "x-val") {
      animatedValue = Math.round(currentValue + difference * easeOut);
    } else {
      animatedValue = (currentValue + difference * easeOut).toFixed(2);
    }

    element.textContent = animatedValue;

    if (progress < 1) {
      requestAnimationFrame(updateNumber);
    }
  }

  requestAnimationFrame(updateNumber);
}

function updateLedger(d) {
  if (!document.getElementById("ledger-revenue")) return;
  var V = round2(d.c * d.x);
  animateNumber("ledger-revenue", round2(d.R));
  animateNumber("ledger-variable", V);
  animateNumber("ledger-total", round2(d.C));
}

function switchTab(tabId) {
  document.querySelectorAll('.tab-content').forEach(function(content) {
    content.style.display = 'none';
  });
  document.querySelectorAll('.tab-title').forEach(function(title) {
    title.classList.remove('active');
  });
  document.getElementById(tabId).style.display = 'block';
  event.target.classList.add('active');
}

/* AI生成代码开始 - 打字机效果与场景可视化更新系统 */
function updateScene() {
  var appleType = app.decision.appleType;
  var packType = app.decision.pack;

  var sceneApple = document.getElementById('scene-apple');
  if (sceneApple) {
    sceneApple.innerHTML = '';
    if (appleType) {
      var img = document.createElement('img');
      img.src = appleType.image;
      img.alt = appleType.name;
      img.style.transition = 'all 0.3s ease';
      img.style.animation = 'fadeIn 0.5s ease';
      sceneApple.appendChild(img);
    }
  }

  var scenePackaging = document.getElementById('scene-packaging');
  if (scenePackaging) {
    scenePackaging.innerHTML = '';
    if (packType) {
      var img2 = document.createElement('img');
      if (packType === '塑料袋') {
        img2.src = './src/plasticbag.png';
      } else if (packType === '普通纸盒包装') {
        img2.src = './src/putong.png';
      } else if (packType === '精致纸盒包装') {
        img2.src = './src/jingzhi.png';
      }
      img2.alt = packType;
      img2.style.transition = 'all 0.3s ease';
      img2.style.animation = 'fadeIn 0.5s ease';
      scenePackaging.appendChild(img2);
    }
  }
}

function typewriteInScreen(id) {
  var screen = document.getElementById(id);
  if (!screen) return;
  var bubbles = screen.querySelectorAll("[data-typewrite]");
  if (!bubbles.length) return;
  var heroImgs = Array.from(screen.querySelectorAll(".hero img"));
  var chain = Promise.resolve();
  bubbles.forEach(function(el, idx) {
    var text = el.getAttribute("data-typewrite") || "";
    if (!text) return;
    chain = chain.then(function() {
      if (heroImgs.length) {
        heroImgs.forEach(function(i) { i.classList.remove("talking"); });
        heroImgs[idx % heroImgs.length].classList.add("talking");
      }
      return typeText(el, text, 10 + idx * 2);
    }).then(function() {
      if (heroImgs.length) heroImgs.forEach(function(i) { i.classList.remove("talking"); });
    });
  });
}

function typeText(el, text, speed) {
  speed = speed || 12;
  clearTimeout(app.typewriterTimer);
  el.classList.add("typing");
  el.textContent = "";
  return new Promise(function(resolve) {
    var i = 0;
    var step = function() {
      i += 1;
      el.textContent = text.slice(0, i);
      if (i < text.length) {
        app.typewriterTimer = setTimeout(step, speed);
      } else {
        el.classList.remove("typing");
        resolve();
      }
    };
    step();
  });
}
/* AI生成代码结束 */

function triggerCharacterEntry() {
  var chars = document.querySelectorAll(".hero img");
  chars.forEach(function(img) {
    img.classList.remove("entry");
    void img.offsetWidth;
    img.classList.add("entry");
  });
}

function setLevelSpeaker(which) {
}
