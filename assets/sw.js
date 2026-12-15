/* 韩语单词 PWA 离线缓存
   部署说明：service worker 的作用域不能宽于它所在的目录。
   本文件放在 assets/ 下时，页面会尝试以根作用域注册（需要服务器回
   Service-Worker-Allowed: / 头）；若把整个站点自托管，把本文件移到
   站点根目录并把注册路径改成 sw.js，即可获得完整离线能力。
   注册失败时页面还会用 Cache API 预缓存同一批文件兜底。 */
var CACHE = "hanyu-pwa-v6";
var PRECACHE = [
  "../index.html",
  "app.css",
  "native-bridge.js",
  "cover.js",
  "cloudbase-sdk.js",
  "data.js",
  "app.js",
  "manifest.webmanifest",
  "apple-touch-icon.png",
  "avatar-bluecat.webp",
  "avatar-boxcat.webp",
  "avatar-boy.webp",
  "avatar-bunny.webp",
  "avatar-chick.webp",
  "avatar-flame.webp",
  "avatar-greencat.webp",
  "avatar-hanbok.webp",
  "avatar-jelly.webp",
  "avatar-nightcat.webp",
  "avatar-planet.webp",
  "avatar-pudding.webp",
  "avatar-redbow.webp",
  "avatar-sailor.webp",
  "avatar-sakura.webp",
  "avatar-snowbot.webp",
  "avatar-starry.webp",
  "avatar-yellow.webp",
  "cover.webp",
  "ko-fix-coex.mp3",
  "ko-fix-daehangno.mp3",
  "ko-fix-hoju.mp3",
  "ko-fix-jungguk.mp3",
  "ko-fix-monggo.mp3",
  "ko-fix-myeongdong.mp3",
  "ko-fix-peurangseu.mp3",
  "ko-fix-reosia.mp3",
  "favicon-32.png",
  "icon-192.png",
  "icon-512.png",
  "icon-maskable-512.png",
  "noto-serif-sc-credit.woff2",
  "pet-bluecat.png",
  "pet-boxcat.png",
  "pet-boy.png",
  "pet-bunny.png",
  "pet-chick.png",
  "pet-flame.png",
  "pet-greencat.png",
  "pet-hanbok.png",
  "pet-jelly.png",
  "pet-nightcat.png",
  "pet-planet.png",
  "pet-pudding.png",
  "pet-redbow.png",
  "pet-sailor.png",
  "pet-sakura.png",
  "pet-snowbot.png",
  "pet-starry.png",
  "pet-yellow.png",
  "wallpaper-autumn-thumb.webp",
  "wallpaper-autumn.webp",
  "wallpaper-hug-thumb.webp",
  "wallpaper-hug.jpg",
  "wallpaper-mist-mountains-thumb.webp",
  "wallpaper-mist-mountains.webp",
  "wallpaper-red-thread-thumb.webp",
  "wallpaper-red-thread.jpg",
  "wallpaper-sakura-thumb.webp",
  "wallpaper-sakura.webp",
  "wallpaper-sunset-lake-thumb.webp",
  "wallpaper-sunset-lake.webp",
  "wallpaper-thumb.webp",
  "wallpaper.webp"
];
self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return Promise.all(PRECACHE.map(function (u) {
        return c.add(u).catch(function () { /* 单个文件失败不拖垮整包 */ });
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});
self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        return k === CACHE ? null : caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});
self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  /* 账号/评论 API（/api/community）永远走网络，不进缓存 */
  if (url.pathname.indexOf("/api/") >= 0) return;
  if (req.mode === "navigate") {
    /* 页面：先网络拿新版，断网时回缓存的 index */
    e.respondWith(
      fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put("../index.html", copy); });
        return res;
      }).catch(function () {
        return caches.match("../index.html", { ignoreSearch: true });
      })
    );
    return;
  }
  /* 静态资源（含发音录音）：缓存优先，后台更新 */
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (hit) {
      var net = fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy); });
        }
        return res;
      }).catch(function () { return hit; });
      return hit || net;
    })
  );
});
