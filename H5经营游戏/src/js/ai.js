/* AI生成代码开始 - AI智能点评主函数（调用后端API获取个性化学习评价） */
async function runAIComment() {
  var data = buildAISummary();
  var box = document.getElementById("ai-content");
  var screen = document.getElementById("ai_comment");
  var loadingBubble = screen ? screen.querySelector(".bubble.small") : null;
  box.innerText = "";
  if (loadingBubble) {
    loadingBubble.style.display = "block";
  }
  try {
    var systemPrompt = '请你作为初中数学一次函数辅助教学点评师，针对学生在「苹果助农」经营游戏中的表现，结合客户群体匹配、盈亏平衡点、营销策略等核心逻辑，进行全面点评。点评需紧扣以下三个维度，语言通俗易懂，字数控制在200字以内：\n1. 一次函数掌握程度：重点点评学生是否理解 y=kx−b 在游戏中的深层含义。是否理解 k（单箱净利）与 b（固定投入）对利润的影响。是否掌握盈亏平衡点（x0=b/k）的概念。是否能根据目标客户群体调整策略从而改变销量 x。\n2. 经营建议（结合助农+函数）：结合游戏数据指出学生在「人群匹配」上的得失。运用函数原理给出建议。点评营销策略是否合理。\n3. 学习建议：针对短板给出建议。鼓励学生将「成本-销量-利润」的函数思维运用到生活决策中。';

    var userMessage = '以下是学生在苹果助农经营游戏中的表现数据，请据此进行点评：\n\n' + JSON.stringify(data, null, 2);

    var payload = {
      systemPrompt: systemPrompt,
      content: userMessage
    };

    var res = await fetch("/api/ai-comment", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    var responseData = await res.json();

    if (!res.ok || (responseData && responseData.isFallback)) {
      var errMsg = (responseData && responseData.message) || ('HTTP ' + res.status);
      var errDetail = '';
      if (responseData) {
        if (responseData.errorType) errDetail += '类型:' + responseData.errorType + ' ';
        if (responseData.code) errDetail += '代码:' + responseData.code + ' ';
        if (responseData.networkError) errDetail += '网络:' + JSON.stringify(responseData.networkError) + ' ';
        if (responseData.debug) errDetail += '调试:' + JSON.stringify(responseData.debug);
      }
      console.warn('[AI] API调用失败。HTTP=' + res.status + ' 错误=' + errMsg + ' 详情=' + errDetail);
      throw new Error('AI_FALLBACK: ' + errMsg + (errDetail ? ' | ' + errDetail : ''));
    }

    var aiResponse = "";
    if (responseData.output && responseData.output.length > 0) {
      var firstOutput = responseData.output[0];
      if (firstOutput.content && firstOutput.content.length > 0) {
        aiResponse = firstOutput.content[0].text || "";
      }
    }

    if (!aiResponse && responseData.choices && responseData.choices.length > 0) {
      aiResponse = responseData.choices[0].message && responseData.choices[0].message.content || "";
    }

    if (aiResponse) {
      if (loadingBubble) loadingBubble.style.display = "none";
      var plainText = aiResponse.replace(/[#*`\[\](){}]/g, '').trim();
      box.innerText = '[AI智能点评]\n' + plainText;
      console.log('[AI] 真实AI点评已显示，长度:', plainText.length);
      return;
    }

    throw new Error('AI_EMPTY_RESPONSE');
  } catch (e) {
    console.error("[AI] AI API error:", e.message);
    if (loadingBubble) loadingBubble.style.display = "none";
    var fallbackText = '\u26a0\ufe0f \u3010\u7cfb\u7edf\u9ed8\u8ba4\u70b9\u8bc4\u3011\uff08AI\u670d\u52a1\u6682\u65e0\u6cd5\u4f7f\u7528\uff09\n\n' + buildRuleComment(data);
    box.innerText = fallbackText;
  }
}
/* AI生成代码结束 */

function buildAISummary() {
  var validRounds = app.allRounds.filter(function(r) { return r && typeof r.y === 'number'; });
  if (validRounds.length === 0) {
    return { rounds: 0, totalProfit: 0, last: { k: 0, b: 0, x: 0, y: 0 }, worst: { k: 0, b: 0, x: 0, y: 0 }, reputation: app.reputation };
  }
  var totalProfit = validRounds.reduce(function(s, r) { return s + r.y; }, 0);
  var worst = validRounds.reduce(function(a, b) { return a.y < b.y ? a : b; }, validRounds[0]);
  return { rounds: validRounds.length, totalProfit: round2(totalProfit), last: validRounds[validRounds.length - 1], worst: worst, reputation: app.reputation };
}

/* AI生成代码开始 - Fallback规则点评引擎与成绩单生成系统 */
function buildRuleComment(data) {
  var last = data.last || { k: 0, b: 0, x: 0, y: 0 };
  var pass = data.totalProfit >= (levels[3] && levels[3].targetProfit || 0);
  var x0Str = "\u221e";
  if (last.k > 0) { x0Str = Math.ceil(last.b / last.k) + ""; }
  return [
    "\u3010\u6570\u5b66\u8bca\u65ad\u3011",
    "\u4f60\u6700\u540e\u4e00\u56de\u5408\u5efa\u7acb\u4e86 y = kx - b\uff0c\u5176\u4e2d k=" + last.k + "\uff0cb=" + last.b + "\u3002",
    last.k > 0 ? "\u76c8\u4e70\u70b9 x0=b/k\u2248" + round2(last.b / last.k) + "\uff0c\u5b9e\u9645\u81f3\u5c11\u5356\u5230 " + x0Str + " \u5355\u66f4\u7a33\u59a5\u3002" : "\u5f53\u524d k\u22640\uff0c\u65e0\u6cd5\u901a\u8fc7\u589e\u52a0\u9500\u91cf\u76c8\u5229\uff0c\u9700\u8981\u8c03\u6574\u5b9a\u4ef7\u6216\u964d\u4f4e\u6210\u672c\u3002",
    "",
    "\u3010\u7ecf\u8425\u5efa\u8bae\u3011",
    last.y < 0 ? "\u5f53\u524d\u56de\u5408\u4e8f\u635f\uff0c\u4f18\u5148\u63d0\u9ad8\u8fb9\u9645\u5229\u6da6 k\uff08\u63d0\u9ad8\u5355\u4ef7\u6216\u964d\u4f4e\u5355\u4f4d\u6210\u672c\uff09\uff0c\ue76c\u63a7\u5236\u56fa\u5b9a\u6210\u672c b\u3002" : "\u5f53\u524d\u56de\u5408\u76c8\u5229\uff0c\u5efa\u8bae\u5728\u7ef4\u6301\u9500\u91cf\u7684\u524d\u63d0\u4e0b\u7ee7\u7eed\u4f18\u5316 k\uff0c\ue76c\u907f\u514d\u4e0d\u5fc5\u8981\u7684\u56fa\u5b9a\u6295\u5165\u3002",
    "\u53ef\u4f18\u5148\u9009\u62e9\uff1a\u51b7\u94fe+\u56e2\u8d2d \u6216 \u7ebf\u4e0b+\u9002\u5ea6\u8425\u9500\uff0c\u6bd4\u8f83 x \u4e0e x0 \u7684\u5173\u7cfb\u518d\u63d0\u4ea4\u3002",
    "",
    "\u3010\u8fc1\u79fb\u5c0f\u9898\u3011",
    "\u67d0\u644a\u4f4d\u5229\u6da6\u51fd\u6570 y=2x-140\uff0c\u95ee\u81f3\u5c11\u5356\u591a\u5c11\u5355\u4e0d\u4e8f\uff1f\u7b54\u6848\uff1ax>=70",
    "",
    "\u3010\u4e00\u53e5\u9f13\u52b1\u3011",
    pass ? "\u4f60\u5df2\u7ecf\u5177\u5907\u628a\u4e00\u6b21\u51fd\u6570\u7528\u4e8e\u771f\u5b9e\u51b3\u7b56\u7684\u80fd\u529b\uff0c\u7ee7\u7eed\u51b2\u51fb\u66f4\u9ad8\u6536\u76ca\uff01" : "\u4f60\u7684\u5efa\u6a21\u65b9\u5411\u6b63\u786e\uff0c\u518d\u591a\u6bd4\u8f83\u51e0\u7ec4 k \u4e0e b\uff0c\u5c31\u80fd\u66f4\u5feb\u627e\u5230\u6700\u4f18\u7b56\u7565\u3002"
  ].join("\n");
}

function buildResult() {
  var validRounds = app.allRounds.filter(function(r) { return r && typeof r.y === 'number'; });
  var totalProfit = validRounds.reduce(function(s, r) { return s + r.y; }, 0);
  var nonLossRounds = validRounds.filter(function(r) { return r.y >= 0; }).length;
  var avgK = validRounds.length > 0 ? validRounds.reduce(function(s, r) { return s + r.k; }, 0) / validRounds.length : 0;
  var math = clamp(Math.round((avgK > 0 ? 25 : 5) + nonLossRounds * 5 + (validRounds.length >= 9 ? 10 : 0)), 0, 40);
  var strategy = clamp(Math.round((app.reputation / 100) * 20 + 10), 0, 30);
  var profit = clamp(Math.round((Math.max(0, totalProfit) / 260) * 30), 0, 30);
  var total = math + strategy + profit;
  var grade = total >= 90 ? "S" : total >= 80 ? "A" : total >= 70 ? "B" : total >= 60 ? "C" : "D";

  setText("score-math", math + "/40");
  setText("score-strategy", strategy + "/30");
  setText("score-profit", profit + "/30");
  setText("score-total", total + "\uff08" + grade + "\uff09");
  document.getElementById("result-summary").innerHTML =
    "<b>\u603b\u5229\u6da6\uff1a</b>" + round2(totalProfit) + "<br>" +
    " <b>\u975e\u4e8f\u635f\u56de\u5408\uff1a</b>" + nonLossRounds + "/9<br>" +
    " <b>\u6700\u7ec8\u53e3\u7891\uff1a</b>" + app.reputation + "<br>" +
    " <b>\u5b66\u4e60\u7ed3\u8bba\uff1a</b>\u76c8\u5229\u952e\u662f\u8ba9 <span class=\"mono\">k>0</span> \u4e14\u8ba9\u9884\u6d4b\u9500\u91cf <span class=\"mono\">x>=ceil(b/k)</span>\u3002";
  goto("result");
}
/* AI生成代码结束 */
