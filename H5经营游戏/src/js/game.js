function rollSceneForCurrentRound() {
  var twists = SCENE_TWISTS[app.level] || [];
  generateCrowd();
  if (twists.length) {
    var pick = twists[Math.floor(Math.random() * twists.length)];
    app.sceneBonus = { demand: pick.demand || 0, F: pick.F || 0, text: pick.text };
    showToast("突发：" + pick.text);
    playSfx("event");
  } else {
    app.sceneBonus = { demand: 0, F: 0, text: "" };
  }
}

/* AI生成代码开始 - 客户群体随机生成与市场氛围描述系统 */
function generateCrowd() {
  var availableGroups = [];
  var groupCount = 0;

  switch (app.level) {
    case 1:
      availableGroups = ['学生', '家庭', '白领'];
      groupCount = 2;
      break;
    case 2:
      availableGroups = ['老人', '学生', '家庭', '白领'];
      groupCount = 3;
      break;
    case 3:
      availableGroups = ['老人', '学生', '家庭', '白领', '企业'];
      groupCount = 3;
      break;
    default:
      availableGroups = ['老人', '学生', '家庭'];
      groupCount = 2;
  }

  var selectedGroups = [];
  while (selectedGroups.length < groupCount && availableGroups.length > 0) {
    var randomIndex = Math.floor(Math.random() * availableGroups.length);
    selectedGroups.push(availableGroups[randomIndex]);
    availableGroups.splice(randomIndex, 1);
  }

  var ratios = [];
  var totalRatio = 0;

  for (var i = 0; i < selectedGroups.length; i++) {
    var ratio;
    if (i === selectedGroups.length - 1) {
      ratio = 1 - totalRatio;
    } else {
      ratio = Math.random() * (1 - totalRatio) * 0.7;
      totalRatio += ratio;
    }
    ratios.push(Math.round(ratio * 100) / 100);
  }

  var sum = ratios.reduce(function(a, b) { return a + b; }, 0);
  var adjustedRatios = ratios.map(function(r) { return Math.round((r / sum) * 100) / 100; });

  adjustedRatios[adjustedRatios.length - 1] = 1 - adjustedRatios.slice(0, -1).reduce(function(a, b) { return a + b; }, 0);

  app.currentCrowd = selectedGroups.map(function(group, index) {
    return {
      type: group,
      ratio: adjustedRatios[index],
      name: customerGroups[group].name
    };
  });

  updateMarketAtmosphere();
}

function updateMarketAtmosphere() {
  if (!app.currentCrowd || app.currentCrowd.length === 0) {
    app.currentFlavour = "本回合正常经营。";
    return;
  }

  var atmosphereText = "据可靠消息，今天来集市的人里，";

  app.currentCrowd.forEach(function(group, index) {
    var percentage = Math.round(group.ratio * 100);
    var groupName = customerGroups[group.type].name;

    if (index === 0) {
      atmosphereText += percentage + "%是" + groupName;
    } else if (index === app.currentCrowd.length - 1) {
      atmosphereText += "，剩下的是" + groupName;
    } else {
      atmosphereText += "，" + percentage + "%是" + groupName;
    }
  });

  atmosphereText += "。";
  app.currentFlavour = atmosphereText;
}
/* AI生成代码结束 */

function showMatchHint() {
  if (!app.currentCrowd || app.currentCrowd.length === 0) return;

  var appleType = app.decision.appleType;
  var p = appleType.price;
  var pack = app.decision.pack;

  var mainGroup = app.currentCrowd[0];
  app.currentCrowd.forEach(function(group) {
    if (group.ratio > mainGroup.ratio) {
      mainGroup = group;
    }
  });

  var groupConfig = customerGroups[mainGroup.type];
  var priceMatch = false;
  var packMatch = false;

  if (mainGroup.type === '老人' && p < 5) {
    priceMatch = true;
  } else if (mainGroup.type === '学生' && p >= 5 && p <= 7) {
    priceMatch = true;
  } else if (mainGroup.type === '家庭' && p >= 5 && p <= 9) {
    priceMatch = true;
  } else if (mainGroup.type === '白领' && p > 10) {
    priceMatch = true;
  } else if (mainGroup.type === '企业') {
    priceMatch = true;
  }

  packMatch = groupConfig.packTypes.includes(pack);

  if (!priceMatch || !packMatch) {
    var hintText = "⚠️ 注意：";
    if (!priceMatch) {
      hintText += "价格可能不适合主要客户群体" + groupConfig.name + "；";
    }
    if (!packMatch) {
      hintText += "包装可能不适合主要客户群体" + groupConfig.name + "；";
    }
    showToast(hintText);
  }
}

function goto(id) {
  document.querySelectorAll(".screen").forEach(function(s) { s.classList.remove("active"); });
  document.getElementById(id).classList.add("active");
  triggerCharacterEntry();
  typewriteInScreen(id);
}

function startLevel(idx) {
  app.level = idx;
  app.round = 1;
  app._lastChartSize = null;
  app._lastChartDpr = null;
  app.sceneRollKey = "";
  app.sceneBonus = { demand: 0, F: 0, text: "" };
  app.currentFlavour = "";
  app.decision = { appleType: levels[idx].appleTypes[2], pack: levels[idx].packs[0], channel: levels[idx].channels[0], m: levels[idx].markets[0] };
  goto("level");
  rollSceneForCurrentRound();
  renderLevel();
  setTimeout(function() {
    updateScene();
  }, 100);
}

/* AI生成代码开始 - 核心数值计算引擎（利润函数y=kx-b的完整实现） */
function getDerived() {
  var cfg = levels[app.level];
  var base = cfg.base;

  var appleType = app.decision.appleType;
  var p = appleType.price;
  var c = appleType.cost;

  if (app.decision.pack === "精致纸盒包装") {
    c += 3.0;
  } else if (app.decision.pack === "普通纸盒包装") {
    c += 1.0;
  } else if (app.decision.pack === "塑料袋") {
    c += 0.5;
  }

  var channel = app.decision.channel;
  var F = base.F + app.decision.m * 40 + channels[channel].fixedCost;
  if (app.sceneBonus && app.sceneBonus.F) F += app.sceneBonus.F;

  var demandBonus = (app.sceneBonus && app.sceneBonus.demand) ? app.sceneBonus.demand : 0;

  var marketingCoefficient = 0;
  if (app.decision.m === 1) {
    marketingCoefficient = 0.15;
  } else if (app.decision.m === 2) {
    marketingCoefficient = 0.3;
  }

  var reputationCoefficient = 1.0;
  if (app.reputation >= 90) {
    reputationCoefficient = 1.3;
  } else if (app.reputation >= 70) {
    reputationCoefficient = 1.15;
  } else if (app.reputation >= 50) {
    reputationCoefficient = 1.0;
  } else if (app.reputation >= 30) {
    reputationCoefficient = 0.8;
  } else {
    reputationCoefficient = 0.5;
  }

  var totalSales = 0;
  var currentCrowd = app.currentCrowd || [];

  currentCrowd.forEach(function(group) {
    var groupBuyProbability = 0;

    var groupConfig = customerGroups[group.type];
    if (group.type === '老人' && p < 5) {
      groupBuyProbability += 0.8;
    } else if (group.type === '学生' && p >= 5 && p <= 7) {
      groupBuyProbability += 0.8;
    } else if (group.type === '家庭' && p >= 5 && p <= 9) {
      groupBuyProbability += 0.8;
    } else if (group.type === '白领' && p > 10) {
      groupBuyProbability += 0.8;
    } else if (group.type === '企业') {
      groupBuyProbability += 0.8;
    }

    var packType = packTypeMap[app.decision.pack];
    if (groupConfig.packTypes.includes(app.decision.pack)) {
      groupBuyProbability += 0.2;
    }

    groupBuyProbability = Math.min(groupBuyProbability, 1);

    var channelVolume = channels[channel].baseVolume;
    var groupVolume = channelVolume * group.ratio * groupBuyProbability * groupConfig.volumeMultiplier * reputationCoefficient * (1 + marketingCoefficient);

    totalSales += groupVolume;
  });

  totalSales += demandBonus;

  if (app.level === 2) {
    if (app.round === 1) {
      if (confirmOnce("l3r1", "是否接公益订单？确定=接单，取消=不接单")) {
        app._acceptWelfare = true;
        totalSales += 40;
        F += 30;
        if (p > 8) {
          var affordableApple = appleTypes.find(function(a) { return a.price <= 8; });
          if (affordableApple) {
            app.decision.appleType = affordableApple;
          }
        }
      } else {
        app._acceptWelfare = false;
        app.reputation -= 10;
      }
    }
    if (app.round === 2 && confirmOnce("l3r2", "是否举办品质说明会？确定=举办（+成本 +口碑 +需求）")) {
      F += 35; app.reputation += 10; totalSales += 10;
    }
  }

  var x = clamp(Math.floor(totalSales), 0, base.stock);
  var k = round2(p - c);
  var b = round2(F);
  var x0 = k > 0 ? Math.ceil(b / k) : Infinity;
  var R = round2(p * x);
  var C = round2(c * x + F);
  var y = round2(R - C);
  return { k: k, b: b, x0: x0, x: x, y: y, R: R, C: C, c: c };
}
/* AI生成代码结束 */

function renderLevel() {
  var cfg = levels[app.level];
  document.getElementById("level-title").innerText = cfg.title;
  document.getElementById("round-title").innerText = "回合 " + app.round + "/3 · 留意突发";
  document.getElementById("level-progress").style.width = ((app.round - 1) / 3 * 100) + "%";
  var eventText = app.currentFlavour || "本回合正常经营。";
  var eventEl = document.getElementById("event-text");
  eventEl.setAttribute("data-typewrite", eventText);
  typeText(eventEl, eventText, 16);
  var twistEl = document.getElementById("twist-tag");
  if (twistEl && app.sceneBonus && app.sceneBonus.text) {
    twistEl.style.display = "block";
    twistEl.textContent = "⚡ 突发状况：" + app.sceneBonus.text + (app.sceneBonus.demand ? " （销量" + (app.sceneBonus.demand >= 0 ? "+" : "") + app.sceneBonus.demand + "）" : "") + (app.sceneBonus.F ? " （固定成本+" + app.sceneBonus.F + "）" : "");
  } else if (twistEl) {
    twistEl.style.display = "none";
  }

  renderGameChips(document.getElementById("price-chips"), cfg.appleTypes, "appleType");
  renderGameChips(document.getElementById("pack-chips"), cfg.packs, "pack");
  renderGameChips(document.getElementById("channel-chips"), cfg.channels, "channel");
  renderGameChips(document.getElementById("market-chips"), cfg.markets, "m");

  var d = getDerived();
  app.last = d;
  animateChartAndKpi(d);
  updateScene();
}

/* AI生成代码开始 - 回合结算与胜负判定系统（包含口碑计算和失败检测） */
async function submitRound() {
  var cfg = levels[app.level];
  var d = getDerived();
  app.last = d;
  if (d.k <= 0) {
    alert("当前边际利润 k<=0，基本无法盈利。请调整价格/成本策略。");
    playSfx("warn");
    return;
  }

  var extraSales = 0;
  if (app.decision.m > 0) {
    var triggerProbability = Math.min(0.5, app.reputation / 200);
    if (Math.random() < triggerProbability) {
      extraSales = 35;
      showToast("🎉 吸引了隐藏客户！额外销量+35");
    }
  }

  var finalSales = d.x + extraSales;
  var finalProfit = (d.k * finalSales) - d.b;
  var displayProfit = extraSales > 0 ? finalProfit : d.y;

  app.totalProfit += d.y;

  await playSprintAnimation(d);
  playSfx("settle");
  playProfitScaleAnimation(Object.assign({}, d, { y: app.totalProfit }));

  var reputationChange = 0;

  if (d.y >= 50) {
    reputationChange = Math.min(8, Math.floor(d.y / 10));
    consecutiveProfit++;
    consecutiveLoss = 0;
  } else if (d.y >= 0) {
    reputationChange = 2;
    consecutiveProfit++;
    consecutiveLoss = 0;
  } else if (d.y > -50) {
    reputationChange = -5;
    consecutiveProfit = 0;
    consecutiveLoss++;
  } else {
    reputationChange = -Math.min(10, Math.floor(Math.abs(d.y) / 10));
    consecutiveProfit = 0;
    consecutiveLoss++;
  }

  var appleType = app.decision.appleType;
  var p = appleType.price;
  if (p >= appleType.minPrice && p <= appleType.maxPrice) {
    reputationChange += 1;
  } else if (p > appleType.maxPrice * 1.1) {
    reputationChange -= 3;
  } else if (p < appleType.minPrice * 0.9) {
    reputationChange -= 2;
  }

  if (consecutiveProfit === 2) {
    reputationChange = Math.round(reputationChange * 1.5);
  } else if (consecutiveProfit >= 3) {
    reputationChange = Math.round(reputationChange * 2.0);
  } else if (consecutiveLoss === 2) {
    reputationChange = Math.round(reputationChange * 1.5);
  } else if (consecutiveLoss >= 3) {
    reputationChange = Math.round(reputationChange * 2.0);
  }

  if (app.decision.m === 1) {
    reputationChange += 2;
  } else if (app.decision.m === 2) {
    reputationChange += 3;
  }

  app.reputation = clamp(app.reputation + reputationChange, 0, 100);

  if (displayProfit >= cfg.targetProfit * 0.5) {
    showToast("💰 本回合利润可观！口碑" + (reputationChange > 0 ? '+' : '') + reputationChange);
    playSfx("good");
  } else if (displayProfit < 0) {
    showToast("📉 亏损了…下回合试试提价或降成本。口碑" + (reputationChange > 0 ? '+' : '') + reputationChange);
  } else {
    showToast("💡 本回合收支平衡，口碑" + (reputationChange > 0 ? '+' : '') + reputationChange);
  }

  if (app.reputation <= 0) {
    alert("口碑破产，挑战失败。请调整经营策略，重新挑战。");
    playSfx("fail");
    restart();
    return;
  }

  if (consecutiveLoss >= 3 && d.y < -100) {
    playSfx("fail");
    openLossPopup();
    return;
  }

  app.allRounds.push({ level: app.level, round: app.round, rep: app.reputation, decision: Object.assign({}, app.decision), k: d.k, b: d.b, x0: d.x0, x: d.x, y: d.y, R: d.R, C: d.C, c: d.c, extraSales: extraSales, finalSales: finalSales, finalProfit: finalProfit, twist: app.sceneBonus && app.sceneBonus.text });

  if (app.round < 3) {
    app.round += 1;
    rollSceneForCurrentRound();
    renderLevel();
    return;
  }

  var totalProfit = app.allRounds.filter(function(r) { return r.level === app.level; }).reduce(function(sum, r) { return sum + r.y; }, 0);
  if (totalProfit < 0 || app.reputation < 50) {
    alert("关卡累计亏损或口碑过低，挑战失败。请调整经营策略，重新挑战。");
    playSfx("fail");
    restart();
    return;
  }

  if (app.level < 3) {
    playSfx("win");
    startLevel(app.level + 1);
  } else {
    playSfx("win");
    goto("ai_comment");
    runAIComment();
  }
}
/* AI生成代码结束 */

function restart() {
  consecutiveProfit = 0;
  consecutiveLoss = 0;

  Object.keys(askOnce).forEach(function(k) { delete askOnce[k]; });
  app.level = 0;
  app.round = 1;
  app.reputation = 60;
  app.totalProfit = 0;
  app.allRounds = [];
  app._acceptWelfare = undefined;
  app.chartCurrent = null;
  app.chartTrails = [];
  app.chartSprint = null;
  app._lastChartSize = null;
  app._lastChartDpr = null;
  app.sceneRollKey = "";
  app.sceneBonus = { demand: 0, F: 0, text: "" };
  app.currentFlavour = "";
  if (app.chartAnimFrame) cancelAnimationFrame(app.chartAnimFrame);
  goto("start");
}
