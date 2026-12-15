/* 启动封面（v1.21 起拆为独立文件 assets/cover.js） */
/* 启动封面：脚本一执行就盖上，避免先闪首页；1.5 秒后淡出，点击跳过。
   封面 DOM 由脚本生成；导出单文件离线版时会把本文件代码内联回去，封面照常。 */
(function () {
  var splash = document.createElement("div");
  splash.id = "cover-splash";
  splash.setAttribute("role", "img");
  splash.setAttribute("aria-label", "洛水韩语 · 首尔大学韩国语单词");
  var blur = document.createElement("img");
  blur.className = "cover-blur";
  blur.alt = "";
  blur.src = "assets/cover.webp";
  var main = document.createElement("img");
  main.className = "cover-main";
  main.alt = "";
  main.src = "assets/cover.webp";
  splash.appendChild(blur);
  splash.appendChild(main);
  document.body.appendChild(splash);
  var done = false;
  function hideCover() {
    if (done) return;
    done = true;
    splash.classList.add("hide");
    setTimeout(function () {
      if (splash.parentNode) splash.parentNode.removeChild(splash);
    }, 500);
  }
  splash.addEventListener("pointerdown", hideCover);
  setTimeout(hideCover, 1500);
})();
