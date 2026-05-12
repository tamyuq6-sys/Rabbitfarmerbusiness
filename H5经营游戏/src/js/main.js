document.getElementById("rabbit-start").src = rabbitPath;
document.getElementById("squirrel-start").src = squirrelPath;
document.getElementById("rabbit-start").onerror = function() { document.getElementById("rabbit-start").replaceWith(textAvatar("兔小果")); };
document.getElementById("squirrel-start").onerror = function() { document.getElementById("squirrel-start").replaceWith(textAvatar("松鼠")); };

var stage = document.querySelector(".stage");
stage.addEventListener("mousemove", function(e) {
  var rect = stage.getBoundingClientRect();
  var dx = ((e.clientX - rect.left) / rect.width - 0.5) * 18;
  var dy = ((e.clientY - rect.top) / rect.height - 0.5) * 14;
  stage.style.setProperty("--px", dx + "px");
  stage.style.setProperty("--py", dy + "px");
});
stage.addEventListener("mouseleave", function() {
  stage.style.setProperty("--px", "0px");
  stage.style.setProperty("--py", "0px");
});

if (typeof ResizeObserver !== "undefined") {
  var wrap = document.getElementById("chart-canvas-wrap");
  if (wrap) {
    var roRaf = 0;
    new ResizeObserver(function() {
      var level = document.getElementById("level");
      if (!level || !level.classList.contains("active")) return;
      if (roRaf) cancelAnimationFrame(roRaf);
      roRaf = requestAnimationFrame(function() {
        roRaf = 0;
        app._lastChartSize = null;
        app._lastChartDpr = null;
        var d = app.chartCurrent || app.last;
        if (d && typeof d.k === "number") drawChart(d);
      });
    }).observe(wrap);
  }
}

document.addEventListener("click", function(e) {
  var target = e.target;
  if (!(target instanceof HTMLElement)) return;
  if (target.tagName === "BUTTON" && target.id !== "audio-toggle") playSfx("click");
});

triggerCharacterEntry();
typewriteInScreen("start");

window.addEventListener('load', initRulesIntro);
window.addEventListener('load', initStartScreen);

initCozeMessaging();
initDragHandlers();

window.goto = goto;
window.startLevel = startLevel;
window.submitRound = submitRound;
window.buildResult = buildResult;
window.restart = restart;
window.toggleAudio = toggleAudio;
window.openCozeAI = openCozeAI;
window.closeCozeAI = closeCozeAI;
window.switchTab = switchTab;
window.openChannelPopup = openChannelPopup;
window.closeChannelPopup = closeChannelPopup;
window.submitChannelSettings = submitChannelSettings;
window.closeLossPopup = closeLossPopup;
