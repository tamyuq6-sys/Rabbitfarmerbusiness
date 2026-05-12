function initRulesIntro() {
  var rulesScreen = document.getElementById('rules');
  if (!rulesScreen) return;

  var overlay = document.createElement('div');
  overlay.className = 'intro-overlay';
  overlay.style.cssText = "position: absolute; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0, 0, 0, 0.6); z-index: 8; pointer-events: none; transition: opacity 0.3s ease;";
  rulesScreen.querySelector('.rules-intro').appendChild(overlay);

  var speechBubble = document.createElement('div');
  speechBubble.className = 'intro-speech-bubble';
  speechBubble.style.cssText = "position: absolute; background: white; color: #3b2a1f; padding: 12px 16px; border-radius: 12px; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2); font-size: 14px; max-width: 250px; z-index: 15; pointer-events: none; opacity: 0; transition: all 0.3s ease; word-wrap: break-word; white-space: normal; line-height: 1.4;";
  rulesScreen.querySelector('.rules-intro').appendChild(speechBubble);

  var introElements = [
    { el: '#event-text-sim', text: '市场氛围：每回合会有不同的市场环境，影响顾客购买行为' },
    { el: '#twist-tag-sim', text: '突发状况：随机事件会影响销量或成本，注意查看提示' },
    { el: '#chart-canvas-wrap-sim', text: '利润曲线：显示销量与利润的关系，帮助你分析经营状况' },
    { el: '#kpi-sim .cell:nth-child(1)', text: 'k值：边际利润，每多卖1单的利润' },
    { el: '#kpi-sim .cell:nth-child(2)', text: 'b值：固定成本，包括摊位、运输等费用' },
    { el: '#kpi-sim .cell:nth-child(3)', text: 'x₀：盈亏平衡点，销量需要达到这个值才开始盈利' },
    { el: '#kpi-sim .cell:nth-child(4)', text: '销量x：预测销量，由多种因素共同决定' },
    { el: '#kpi-sim .cell:nth-child(5)', text: '利润y：预估利润，y≥0时盈利' },
    { el: '#kpi-sim .cell:nth-child(6)', text: '口碑r：影响顾客信任度和销量' },
    { el: '.ledger-horizontal', text: '经营台账：显示各项收支明细，帮助你了解经营状况' },
    { el: '.ledger-horizontal .ledger-card:nth-child(1)', text: '预估收入：销量 × 单价' },
    { el: '.ledger-horizontal .ledger-card:nth-child(2)', text: '变动成本：销量 × 单位成本' },
    { el: '.ledger-horizontal .ledger-card:nth-child(3)', text: '总成本：变动成本 + 固定成本' },
    { el: '.tab-container .tab-title:nth-child(1)', text: '苹果种类：点击切换到苹果种类选择界面' },
    { el: '#price-chips-sim', text: '苹果种类：选择不同种类的苹果，影响销量和利润' },
    { el: '#price-chips-sim .game-card:nth-child(1)', text: '红富士苹果：中价苹果，销量稳定，价格7.0元' },
    { el: '#price-chips-sim .game-card:nth-child(2)', text: '花牛苹果：高价苹果，利润高但销量较少，价格11.0元' },
    { el: '#price-chips-sim .game-card:nth-child(3)', text: '维纳斯黄金苹果：premium苹果，利润最高但销量最少，价格13.0元' },
    { el: '.tab-container .tab-title:nth-child(2)', text: '包装策略：点击切换到包装策略选择界面' },
    { el: '#pack-chips-sim', text: '包装策略：选择不同的包装方式，影响成本和销量' },
    { el: '#pack-chips-sim .game-card:nth-child(1)', text: '塑料袋：成本最低，销量加成+0.05' },
    { el: '#pack-chips-sim .game-card:nth-child(2)', text: '普通纸盒包装：成本适中，销量加成+0.1' },
    { el: '#pack-chips-sim .game-card:nth-child(3)', text: '精致纸盒包装：成本最高，销量加成+0.2' },
    { el: '.sales-marketing-btn', text: '销售与营销：点击打开销售渠道和营销投入设置' },
    { el: '#channel-popup-sim', text: '手机弹窗：显示销售渠道和营销投入设置' },
    { el: '#channel-chips-sim', text: '销售渠道：选择不同的销售渠道，影响销量和固定成本' },
    { el: '#channel-chips-sim .game-card:nth-child(1)', text: '线下渠道：基础销售方式，无额外成本' },
    { el: '#channel-chips-sim .game-card:nth-child(2)', text: '线上渠道：扩大销售范围，固定成本+50元' },
    { el: '#channel-chips-sim .game-card:nth-child(3)', text: '直播渠道：高曝光度，固定成本+100元，销量加成+0.3' },
    { el: '#market-chips-sim', text: '营销投入：选择不同的营销投入级别，影响固定成本、销量和口碑' },
    { el: '#market-chips-sim .game-card:nth-child(1)', text: '0级营销：成本0元，无额外投入，固定成本不变' },
    { el: '#market-chips-sim .game-card:nth-child(2)', text: '1级营销：成本40元，固定成本+40元，销量加成+0.08，口碑+2/回合' },
    { el: '#market-chips-sim .game-card:nth-child(3)', text: '2级营销：成本80元，固定成本+80元，销量加成+0.15，口碑+3/回合' },
    { el: '.scene-container', text: '场景可视化：显示当前选择的苹果种类和包装方式' },
    { el: '.rules-actions .main-btn', text: '开始游戏：了解完所有界面元素后，点击进入剧情开始游戏' }
  ];

  var currentIndex = 0;

  function showNextIntro() {
    if (currentIndex >= introElements.length) {
      overlay.style.opacity = '0';
      speechBubble.style.opacity = '0';
      document.querySelectorAll('.intro-highlight').forEach(function(el) {
        el.classList.remove('intro-highlight');
      });
      setTimeout(function() {
        overlay.remove();
        speechBubble.remove();
      }, 300);
      return;
    }

    document.querySelectorAll('.intro-highlight').forEach(function(el) {
      el.classList.remove('intro-highlight');
    });

    var item = introElements[currentIndex];
    var el = item.el;
    var text = item.text;
    var element = document.querySelector(el);

    if (el === '.tab-container .tab-title:nth-child(2)' || el === '#pack-chips-sim' || el.startsWith('#pack-chips-sim .game-card')) {
      document.getElementById('apple-tab-sim').style.display = 'none';
      document.getElementById('pack-tab-sim').style.display = 'block';
      document.querySelectorAll('.tab-title').forEach(function(tab) { tab.classList.remove('active'); });
      document.querySelector('.tab-container .tab-title:nth-child(2)').classList.add('active');
      document.getElementById('channel-popup-sim').style.display = 'none';
    }
    if (el === '.tab-container .tab-title:nth-child(1)' || el === '#price-chips-sim' || el.startsWith('#price-chips-sim .game-card')) {
      document.getElementById('apple-tab-sim').style.display = 'block';
      document.getElementById('pack-tab-sim').style.display = 'none';
      document.querySelectorAll('.tab-title').forEach(function(tab) { tab.classList.remove('active'); });
      document.querySelector('.tab-container .tab-title:nth-child(1)').classList.add('active');
      document.getElementById('channel-popup-sim').style.display = 'none';
    }
    if (el === '#channel-popup-sim' || el === '#channel-chips-sim' || el.startsWith('#channel-chips-sim .game-card') || el === '#market-chips-sim' || el.startsWith('#market-chips-sim .game-card')) {
      document.getElementById('channel-popup-sim').style.display = 'flex';
    } else {
      document.getElementById('channel-popup-sim').style.display = 'none';
    }

    if (element) {
      overlay.style.opacity = '1';
      element.classList.add('intro-highlight');
      speechBubble.textContent = text;

      var rect = element.getBoundingClientRect();
      var introRect = rulesScreen.querySelector('.rules-intro').getBoundingClientRect();

      speechBubble.style.zIndex = '25';
      speechBubble.offsetHeight;

      var top = rect.top - introRect.top - 20 - speechBubble.offsetHeight;
      var left = rect.left - introRect.left + (rect.width - speechBubble.offsetWidth) / 2;

      if (el === '#event-text-sim') {
        top = rect.top - introRect.top + rect.height + 60;
        left = rect.left - introRect.left + (rect.width - speechBubble.offsetWidth) / 2 + 60;
        speechBubble.style.maxWidth = '200px';
        speechBubble.style.fontSize = '12px';
      } else if (el === '.tab-container .tab-title:nth-child(1)' || el === '.tab-container .tab-title:nth-child(2)' || el === '.sales-marketing-btn' || el === '#channel-popup-sim' || el === '#channel-chips-sim' || el.startsWith('#channel-chips-sim .game-card') || el === '#market-chips-sim' || el.startsWith('#market-chips-sim .game-card')) {
        top = rect.top - introRect.top + rect.height + 20;
        speechBubble.style.maxWidth = '200px';
        speechBubble.style.fontSize = '12px';
      } else if (el === '#price-chips-sim' || el === '#pack-chips-sim') {
        top -= 60;
        speechBubble.style.maxWidth = '250px';
        speechBubble.style.fontSize = '14px';
      } else {
        speechBubble.style.maxWidth = '250px';
        speechBubble.style.fontSize = '14px';
      }

      if (top < 20) {
        top = 20;
      }
      if (left < 20) {
        left = 20;
      }
      if (left + speechBubble.offsetWidth > introRect.width - 20) {
        left = introRect.width - speechBubble.offsetWidth - 20;
      }

      speechBubble.style.position = 'absolute';
      speechBubble.style.pointerEvents = 'none';
      speechBubble.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.3)';
      speechBubble.style.borderRadius = '12px';
      speechBubble.style.background = 'white';
      speechBubble.style.color = '#3b2a1f';
      speechBubble.style.maxWidth = '250px';
      speechBubble.style.wordWrap = 'break-word';
      speechBubble.style.whiteSpace = 'normal';
      speechBubble.style.padding = '12px 16px';
      speechBubble.style.fontSize = '14px';
      speechBubble.style.lineHeight = '1.4';

      speechBubble.className = 'intro-speech-bubble';
      if (el === '#event-text-sim' || el === '.tab-container .tab-title:nth-child(1)' || el === '.tab-container .tab-title:nth-child(2)' || el === '.sales-marketing-btn' || el === '#channel-popup-sim' || el === '#channel-chips-sim' || el.startsWith('#channel-chips-sim .game-card') || el === '#market-chips-sim' || el.startsWith('#market-chips-sim .game-card')) {
        speechBubble.classList.add('bottom');
        if (el === '.sales-marketing-btn') {
          speechBubble.classList.add('sales-btn');
        }
      } else {
        speechBubble.classList.add('top');
      }

      speechBubble.style.top = top + 'px';
      speechBubble.style.left = left + 'px';
      speechBubble.style.opacity = '1';

      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    currentIndex++;
  }

  var style = document.createElement('style');
  style.textContent = ".intro-highlight { animation: highlight 1s ease-in-out infinite alternate; position: relative; z-index: 9; } @keyframes highlight { 0% { box-shadow: 0 0 0 0 rgba(255, 215, 0, 0.8); transform: scale(1); } 100% { box-shadow: 0 0 0 15px rgba(255, 215, 0, 0); transform: scale(1.05); } } .intro-speech-bubble::after { content: ''; position: absolute; left: 50%; transform: translateX(-50%); width: 0; height: 0; border-left: 8px solid transparent; border-right: 8px solid transparent; } .intro-speech-bubble.top::after { bottom: -8px; border-top: 8px solid white; } .intro-speech-bubble.bottom::after { top: -8px; border-bottom: 8px solid white; } .intro-speech-bubble.sales-btn::after { left: 80%; }";
  document.head.appendChild(style);

  rulesScreen.addEventListener('click', showNextIntro);
  setTimeout(showNextIntro, 500);
}

function initStartScreen() {
  var startScreen = document.getElementById('start');
  var characterCard = document.getElementById('character-card');
  var rabbitBubble = document.getElementById('rabbit-bubble');
  var squirrelBubble = document.getElementById('squirrel-bubble');
  var startActions = document.getElementById('start-actions');

  if (!startScreen || !characterCard || !rabbitBubble || !squirrelBubble || !startActions) return;

  var step = 0;

  function nextStep() {
    step++;

    switch(step) {
      case 1:
        characterCard.style.opacity = '0';
        characterCard.style.transform = 'translate(-50%, -50%) scale(0.8)';
        setTimeout(function() {
          characterCard.style.display = 'none';
          squirrelBubble.style.opacity = '1';
          squirrelBubble.style.transform = 'translateY(0)';
        }, 300);
        break;

      case 2:
        squirrelBubble.style.opacity = '0';
        squirrelBubble.style.transform = 'translateY(-10px)';
        setTimeout(function() {
          squirrelBubble.style.display = 'none';
          rabbitBubble.style.opacity = '1';
          rabbitBubble.style.transform = 'translateY(0)';
        }, 300);
        break;

      case 3:
        rabbitBubble.style.opacity = '0';
        rabbitBubble.style.transform = 'translateY(-10px)';
        setTimeout(function() {
          rabbitBubble.style.display = 'none';
          startActions.style.opacity = '1';
          startActions.style.pointerEvents = 'auto';
        }, 300);
        break;
    }
  }

  characterCard.style.transition = 'all 0.3s ease';
  rabbitBubble.style.transition = 'all 0.3s ease';
  squirrelBubble.style.transition = 'all 0.3s ease';
  startActions.style.transition = 'all 0.3s ease';

  rabbitBubble.style.transform = 'translateY(-10px)';
  squirrelBubble.style.transform = 'translateY(-10px)';

  startScreen.addEventListener('click', nextStep);
}
