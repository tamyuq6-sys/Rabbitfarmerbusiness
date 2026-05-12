function openChannelPopup() {
  var popup = document.getElementById('channel-popup');
  popup.style.display = 'flex';
  setTimeout(function() {
    var cfg = levels[app.level];
    renderGameChips(document.getElementById("channel-chips"), cfg.channels, "channel");
    renderGameChips(document.getElementById("market-chips"), cfg.markets, "m");
  }, 100);
}

function closeChannelPopup() {
  document.getElementById('channel-popup').style.display = 'none';
}

function submitChannelSettings() {
  closeChannelPopup();
  submitRound();
}

function openLossPopup() {
  document.getElementById('loss-popup').style.display = 'flex';
}

function closeLossPopup() {
  document.getElementById('loss-popup').style.display = 'none';
  restart();
}

var COZE_WEB_SDK_ORIGIN = 'https://sdk.coze.site';
var cozeConfig = {
  token: '',
  projectId: ''
};
var cozeConfigLoaded = false;

async function fetchCozeConfig() {
  try {
    var response = await fetch('/api/coze-config');
    if (response.ok) {
      cozeConfig = await response.json();
      cozeConfigLoaded = true;
    }
  } catch (error) {
    console.error('获取Coze配置失败:', error);
    cozeConfigLoaded = true;
  }
}

function initCozeMessaging() {
  var cozeWebSDK = document.getElementById("coze-web-sdk");

  fetchCozeConfig();

  window.addEventListener('message', function(event) {
    if (event.origin !== COZE_WEB_SDK_ORIGIN) {
      return;
    }
    var data = event.data;
    if (data.type === 'IFRAME_READY') {
      if (!cozeConfig.token || !cozeConfig.projectId) {
        console.warn('Coze AI: 未配置 COZE_API_TOKEN 或 COZE_PROJECT_ID，AI对话功能不可用。请在 .env 文件中配置。');
        return;
      }
      cozeWebSDK.contentWindow.postMessage({
        type: 'INIT',
        payload: {
          token: cozeConfig.token,
          projectId: cozeConfig.projectId,
        }
      }, COZE_WEB_SDK_ORIGIN);
    }
    if (data.type === 'TOKEN_EXPIRED') {
      if (!cozeConfig.token) return;
      cozeWebSDK.contentWindow.postMessage({
        type: 'UPDATE_TOKEN',
        payload: {
          token: cozeConfig.token,
        }
      }, COZE_WEB_SDK_ORIGIN);
    }
  });
}

function openCozeAI() {
  var dialog = document.getElementById('coze-ai-dialog');
  dialog.classList.add('active');

  if (!cozeConfigLoaded) {
    fetchCozeConfig().then(function() {
      if (!cozeConfig.token || !cozeConfig.projectId) {
        showCozeUnavailableHint();
      }
    });
  } else if (!cozeConfig.token || !cozeConfig.projectId) {
    showCozeUnavailableHint();
  }
}

function showCozeUnavailableHint() {
  var iframeContainer = document.querySelector('.coze-ai-iframe-container');
  if (!iframeContainer) return;
  var existing = document.getElementById('coze-unavailable-hint');
  if (existing) return;
  var hint = document.createElement('div');
  hint.id = 'coze-unavailable-hint';
  hint.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;background:rgba(255,252,245,0.95);z-index:10;text-align:center;padding:20px;';
  hint.innerHTML = '<div style="font-size:48px;margin-bottom:16px;">🤖</div><div style="font-size:16px;font-weight:700;color:#7a4a22;margin-bottom:8px;">AI 对话功能暂未配置</div><div style="font-size:13px;color:#8a6238;line-height:1.6;">请在服务器 .env 文件中配置<br><b>COZE_API_TOKEN</b> 和 <b>COZE_PROJECT_ID</b><br>配置后重启服务器即可使用</div>';
  iframeContainer.appendChild(hint);
}

function closeCozeAI() {
  var dialog = document.getElementById('coze-ai-dialog');
  dialog.classList.remove('active');
}

function initDragHandlers() {
  var dialogContent = document.querySelector('.coze-ai-dialog-content');
  var dialogHeader = document.querySelector('.coze-ai-dialog-header');
  var isDragging = false;
  var dragOffsetX = 0;
  var dragOffsetY = 0;

  var phonePopupContainer = document.querySelector('.phone-popup-container');
  var phonePopupHeader = document.querySelector('.phone-popup-content .popup-header');
  var isPhoneDragging = false;
  var phoneDragOffsetX = 0;
  var phoneDragOffsetY = 0;

  if (!dialogHeader) return;

  dialogHeader.addEventListener('mousedown', function(e) {
    if (e.target.classList.contains('coze-ai-close-btn')) return;
    isDragging = true;
    var rect = dialogContent.getBoundingClientRect();
    dragOffsetX = e.clientX - rect.left;
    dragOffsetY = e.clientY - rect.top;
    dialogContent.style.transform = 'none';
    dialogContent.style.top = rect.top + 'px';
    dialogContent.style.left = rect.left + 'px';
  });

  document.addEventListener('mousemove', function(e) {
    if (!isDragging) return;
    var newTop = e.clientY - dragOffsetY;
    var newLeft = e.clientX - dragOffsetX;
    dialogContent.style.top = Math.max(0, newTop) + 'px';
    dialogContent.style.left = Math.max(0, newLeft) + 'px';
  });

  document.addEventListener('mouseup', function() {
    isDragging = false;
    isPhoneDragging = false;
  });

  dialogContent.addEventListener('mousedown', function(e) {
    if (e.target === dialogHeader || dialogHeader.contains(e.target)) return;
    var startX = e.clientX;
    var startY = e.clientY;
    var startWidth = dialogContent.offsetWidth;
    var startHeight = dialogContent.offsetHeight;

    function onMouseMove(e) {
      var deltaX = e.clientX - startX;
      var deltaY = e.clientY - startY;
      var newWidth = Math.max(300, startWidth + deltaX);
      var newHeight = Math.max(400, startHeight + deltaY);
      dialogContent.style.width = newWidth + 'px';
      dialogContent.style.height = newHeight + 'px';
    }

    function onMouseUp() {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    }

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  });

  if (phonePopupHeader && phonePopupContainer) {
    phonePopupHeader.addEventListener('mousedown', function(e) {
      if (e.target.classList.contains('close-btn')) return;
      isPhoneDragging = true;
      var rect = phonePopupContainer.getBoundingClientRect();
      phoneDragOffsetX = e.clientX - rect.left;
      phoneDragOffsetY = e.clientY - rect.top;
      phonePopupContainer.style.transform = 'none';
      phonePopupContainer.style.position = 'fixed';
      phonePopupContainer.style.top = rect.top + 'px';
      phonePopupContainer.style.left = rect.left + 'px';
    });

    document.addEventListener('mousemove', function(e) {
      if (!isPhoneDragging) return;
      var newTop = e.clientY - phoneDragOffsetY;
      var newLeft = e.clientX - phoneDragOffsetX;
      phonePopupContainer.style.top = Math.max(0, newTop) + 'px';
      phonePopupContainer.style.left = Math.max(0, newLeft) + 'px';
    });
  }
}
