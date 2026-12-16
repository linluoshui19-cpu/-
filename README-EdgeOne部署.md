# 洛水韩语 v1.27 · EdgeOne 部署说明（Blob 版，只走新站）

**v1.27 变化（发音定版，网页和 App 同步这一版）**

- 单词、例句、搭配、语法例句全部自己生成、同一个声音：
  单词 ko-new18-1..16.mp3（775 词，k/t/g 强收音 104 词尾音
  收住不发出来）+ 例句/搭配/语法例句 ko-ex-1..16.mp3
  （去重 2225 条逐条重新生成，索引 ko-ex-audio.js）。
  老师/教材原音与旧录音（ko-audio / ko-textbook / ko-rerun /
  ko-fix / ko-new-9..16）整套移除，播放不回退别人的语音。
- 版本同步：app.js WEB_VERSION 1.27、version.json
  versionName/webVersion 1.27、versionCode 28（上一版 APK
  1.25 / 27）、APK versionName 1.27 / versionCode 28
  （同签名覆盖安装）。发版仍是：部署整站 zip + 分片上传
  v1.27 APK（--version-name 1.27 --version-code 28）。
- 官方曲库新增 10 个白噪音环境音，导入本地音乐修复，
  没必要公示的信息隐藏（音乐授权折叠等）一并在这一版。


整站（页面 + 账号/评论云数据库）搬到 EdgeOne Makers
（GitHub 仓库 + EdgeOne 部署，域名 hanyu.qcxz.cn）。
账号评论存储用 **EdgeOne Blob**：免审批、免开通、免绑定，
`getStore("hanyu-community")` 首次调用自动建命名空间，
不用等 KV 审批。

**v1.24 变化（应用内更新）**

- 安卓 App 新增应用内更新（壳 UpdateChecker 重写）：启动静默查 /
  设置「检查更新」查新站 version.json，有新版弹原生更新窗，
  可选「应用内更新」或「浏览器下载」：选应用内就在 App 里
  下载安装不跳浏览器，选浏览器照旧打开下载页 update.html。
  应用内下载先读
  /api/download?meta=1 拿总大小/sha256，再用 Range 头按 2MiB
  一段逐段拉 /api/download（整包直下会 413，见 v1.23 下载修复；
  某段回 413 自动对半拆小，失败自动重试 3 次），进度条显示
  百分比和已下/总 MB，可取消；取消/失败后已下部分留在 cache
  里，再点更新从断点接着下；下完核对大小与 sha256，对了才
  调起系统安装（FileProvider + REQUEST_INSTALL_PACKAGES，
  没授权先去系统设置允许，回来自动接着下载）。应用内下载
  失败弹窗可「重试 / 浏览器下载 / 稍后」。
- 鸡蛋问题如实说：v1.23 及更旧的壳点更新还是跳浏览器下载页
  （旧壳代码改不了），用户先在 update.html 装上 v1.24，
  之后的更新才走应用内。update.html 保留给旧版、新装用户和
  选浏览器下载的人，分段下载逻辑不变。
- 「明洞」명동 发音重录：单词发音直接从例句「명동에서
  쇼핑해요」截取（ko-fix-myeongdong-v124.mp3，与例句同一
  声音），替换 v1.20 从搭配「명동 거리」截的旧修复文件；
  同时修 App 里修复音频播放：file:// 下 fetch 本地 mp3 被
  WebView 拦、以前失败退回旧错录音，现在改 <audio> 元素
  直读（其余 7 个修复词同一路径一并修好）。
- 版本同步：app.js WEB_VERSION 1.24、version.json
  versionName/webVersion 1.24、versionCode 26、APK
  versionName 1.24 / versionCode 26（同签名覆盖安装）。
  发版仍是：部署整站 zip + 分片上传 v1.24 APK
  （--version-name 1.24 --version-code 26），两件都做完
  应用内更新才有包可下；meta 的 versionCode 不比当前新时
  App 会提示「安装包还没准备好」，不会误装旧包。

**v1.23 变化**

- 修复安卓 App 里背景音乐播不出（点播放弹「背景音乐没能播放，
  先停下了」）：App 里页面是 file:///android_asset/ 本地文件，
  WebView 不许 file:// 页面 fetch 读本地音乐文件，v1.21 拆多文件
  后内置曲目从内嵌 data URI 变成相对路径，fetch 全被拦、12 首
  逐首判失败。v1.23 起 file:// 下内置曲目改用 <audio> 元素直读
  本地 mp3，fetch 读字节失败也退到元素直读不再整表判死；
  网站/iPhone 仍走 WebAudio 解码播放。APK 须用本版 assets 重打
  （versionName 1.23 / versionCode 25）并重新分片上传，装新版
  App 才修好；只部署网站 zip 修的是网页版。
- 更新公告改为 v1.23 背景音乐修复说明；搬站奖励 500 洛币
  规则不变（每账号一次，登录自动到账），公告下方奖励卡保留。
- 下载 413 修复（版本号不变，仍 v1.23 / versionCode 25）：
  APK 约 46MB，整包 GET /api/download 的响应超过 EdgeOne
  网关上限会被回 413，点下载下不下来。update.html 改成点击
  后先读 /api/download?meta=1 拿总大小，再用 Range 头按
  2MiB 一段逐段拉 /api/download（每段响应只有 2MiB；某段
  仍回 413 会自动对半拆小），拉完在浏览器里拼成 Blob 触发
  保存，页面显示进度条/百分比/已下 MB；某段失败自动重试
  3 次，取消或失败后已拉段留在本页，再点接着下；拼完按
  meta 的 sha256 校验（浏览器支持时），对不上不保存、提示
  重下。服务端 download.js 不用改（本来就支持 Range 206）。
  注意：不要再把 /api/download 整包直链发给用户点（会 413），
  下载入口只发 update.html；version.json 的 apkUrl 仍指
  /api/download，它现在是 update.html 分段拉取的基地址。

**v1.22 变化**

- 搬站公告：打开主页先弹「搬站公告 · v1.22」，说明每人补偿
  500 洛币；每个账号只能领一次，登录后自动到账，不用手动领取。
- 防重复领取：服务端账号上记 `moveReward500` 标记
  （`claimMoveReward` 先落标记再回包，前端记进本机后调
  `ackMoveReward` 确认；确认后永远只回 `already:true`），
  前端本机再记一份已入账账号去重。重复登录、换设备登录
  都不会重复发；没登录不发，登录成功自动补发。
- 去掉旧 CloudBase 回退：登录、注册、评论、检查更新只走新站
  （同域 `/api/community`，同域不是本站接口时直连
  `https://hanyu.qcxz.cn/api/community`；安卓壳直连新域名，
  原生桥只代理 hanyu.qcxz.cn）。旧 SDK 文件已删除，
  不再出现「连不上云端 anon:unreachable」。
- 旧账号（UID 001/002/003 等）与评论已导入 Blob，
  原 ID、原密码直接登录，不用重新注册。
- 答错震动：答错/拼错/听写错时手机震一下（`navigator.vibrate`），
  设置「答错震动」可开关，默认开；安卓可用，iPhone 网页版不支持。
  APK 壳打包时须带 `android.permission.VIBRATE` 权限才会震。

## 整站 zip 结构（han-yu-site-edgeone-v1.24.zip）

```
index.html                        页面壳
assets/…                          样式/程序/词库/发音/音乐/图片（每文件 <2MiB，不含 edgeone/ 子目录）
cloud-functions/api/community.js  账号/评论 API -> /api/community（Node 云函数 + Blob SDK）
cloud-functions/api/download.js   APK 下载 -> /api/download（Blob 分片流式拼回）
package.json                      依赖 @edgeone/pages-blob（部署时自动安装）
version.json                      v1.24（versionCode 26），apkUrl 指 /api/download
update.html                       更新下载页，点击后 Range 分段拉 /api/download 拼 Blob 下载（防 413）
upload-apk.mjs                    APK 分片上传脚本（本机跑，不参与部署运行）
README-EdgeOne部署.md             本文件
```

注意：Blob SDK 是 Node.js 包，函数必须放 `cloud-functions/`，
不要放 `edge-functions/`；根目录必须有 `package.json`。
APK（约 46MB）超过 EdgeOne 单文件 25MiB 上限，不进 zip、
不进 GitHub 仓库；改成切成 2MiB 一片存进 Blob（命名空间
`hanyu-download`），`download.js` 在
`https://hanyu.qcxz.cn/api/download` 逐片流式拼回，
version.json 的 `apkUrl` 指它，update.html 点击后用 Range
分段拉它拼 Blob 保存（整包直下会 413，见上），用户在本
域名点击直接下载，不跳 GitHub。部署后必须按下一节
把 APK 分片上传一次，下载才有文件（没上传时 /api/download
回 404 提示「APK 还没上传」）。

## 部署步骤

1. **推 GitHub / 上传 zip 部署**，域名 hanyu.qcxz.cn 已绑定
   并能打开。不用开通 KV、不用绑变量、
   不用设任何环境变量（adminImport 才需要，见下）。
2. **健康检查**：浏览器打开 `https://hanyu.qcxz.cn/api/community`，
   应看到 `{"ok":true,"service":"community","version":"1.24","blob":true,...}`。
3. 用原账号登录验证：站长 `linluoshui527`（UID 001，ID 要填完整，
   少了 527 登不进去）、002、003 原密码都能登；登录后主页弹
   搬站公告，补偿卡显示「已到账 +500」；退出重登不再发，
   公告卡显示「已经领过了」。
4. 评论区能发评论；新注册账号 UID 顺延，且同样能领一次补偿。
5. 按下一节上传 APK 分片，打开 `https://hanyu.qcxz.cn/update.html`
   点「下载安卓版 APK」，页面应出现进度条逐段下载、到 100%
   自动保存 `洛水韩语.apk`，不跳 GitHub、不报 413；下完核对
   大小/sha256 与本地 APK 一致。

## APK 分片上传（每次发新版 APK 都要跑一次）

原理：`upload-apk.mjs` 把 APK 切成 2MiB 一片（46MB 约 23 片），
逐片 POST 到 `/api/download` 存进 Blob（base64 文本，键
`apk_chunk_00000`…），最后 `finalize` 逐片核对长度后写清单
`apk_meta`；下载时云函数按清单逐片读出流式返回，支持
Range 断点续传。上传接口用密钥保护，别人传不了、改不了。

1. **设密钥**：EdgeOne Makers 项目环境变量加
   `DOWNLOAD_UPLOAD_SECRET`，值设一串长随机字符串
   （没设时服务端回退用 `MIGRATION_SECRET`；两个都没有则
   上传禁用）。改完环境变量要重新部署一次才生效。
2. **先部署整站**（含新的 `cloud-functions/api/download.js`），
   浏览器打开 `https://hanyu.qcxz.cn/api/download?meta=1`，
   没上传过时应看到 `{"ok":true,"uploaded":false,...}`。
3. **本机跑上传脚本**（Node 18+，无依赖；APK 路径换成实际的）：

   ```bash
   DOWNLOAD_UPLOAD_SECRET=你的密钥 node upload-apk.mjs 洛水韩语.apk \
     --version-name 1.24 --version-code 26
   ```

   每片失败自动重试 3 次；中途断了重跑即可（同序号分片覆盖）。
   脚本最后会打印线上 `?meta=1` 状态并核对 sha256，对不上会报错。
4. **验证下载**：`https://hanyu.qcxz.cn/api/download?meta=1`
   应显示 `uploaded:true`、片数齐全、sha256 与本地一致；
   再从 update.html 点下载（Range 分段拉取、进度条到 100%
   自动保存），文件名为 `洛水韩语.apk`，能正常覆盖安装即
   完成。不要直接在浏览器打开 /api/download 整包下载验证，
   那条路会 413，是预期内的；要验接口用 ?meta=1 和带
   Range 头的请求。
5. 发下一版时重复第 3 步传新 APK（分片和清单整套覆盖），
   并同步改 version.json 的版本号；旧分片若比新版多，
   多余片不会被读到，不影响下载（想清干净可带密钥 POST
   `{"action":"clear"}` 后重传）。

## 种数据与旧数据导入（已完成，留作记录）

新库首次请求 `ensureSeed` 自动种（只种一次，靠
meta_main.seedVersion 标记）：`meta_main` 计数 + 站长占位
`linluoshui527` / UID 001（无密码预留，公开注册同 ID 一律
拒绝防抢站长）。之后已用 `adminImport`（MIGRATION_SECRET
保护）把旧库全部账号（001/002/003）与评论原样导入，
原密码哈希保留、登录兼容旧 scrypt 格式并自动升级，
占位账号已被真实账号覆盖。导入完应删掉 `MIGRATION_SECRET`
环境变量。再次导入时默认跳过已存在账号/评论，确要覆盖加
`"overwrite":true`；覆盖导入不会冲掉已领的搬站补偿标记。

## API 一览（POST /api/community，JSON）

| action | 说明 | 需要登录 |
|---|---|---|
| register | 注册 {username,password} → {token,uid,…}（预留站长 ID 拒绝公开注册） | 否 |
| login | 登录 {username,password} → {token,uid,avatar,nickname,…} | 否 |
| me | 核对登录态 → 账号公开信息（含 moveRewardClaimed） | 是 |
| claimMoveReward | 领搬站补偿 500 洛币（每账号一次）→ {granted,already?,repeat?,amount,claimId} | 是 |
| ackMoveReward | 前端确认补偿已记进本机，确认后不再发 | 是 |
| listComments | 评论+点赞列表 {limit?} | 否 |
| postComment | 发评论/回复 {content,parentId?} | 是 |
| likeComment | 点赞/取消 {commentId} → {liked} | 是 |
| deleteComment | 删自己的评论 {commentId} | 是 |
| setAvatar | 换头像 {avatar}（preset:xxx 或 data URL） | 是 |
| setNickname | 改昵称 {nickname}（首设免费，之后 7 天最多 2 次） | 是 |
| adminUsers | 全部用户（仅站长 UID 001，含 moveRewardClaimed） | 站长 |
| adminDeleteUser | 删用户 {targetUsername}（评论保留） | 站长 |
| adminDeleteComment | 删任意评论 {commentId} | 站长 |
| adminImport | 一次性导入旧数据（MIGRATION_SECRET） | 密钥 |

失败回 `{ok:false,error:"中文提示",code:"…"}`，前端如实显示，
不再回退旧云端。

## 下载接口（/api/download）

| 请求 | 说明 | 需要密钥 |
|---|---|---|
| GET /api/download | 流式下载 APK（Range/ETag/HEAD 支持）；整包响应约 46MB 会被网关回 413，update.html 用 Range 分段拉 | 否 |
| GET /api/download?meta=1 | 已上传 APK 的版本/大小/片数/sha256 | 否 |
| POST {action:"uploadChunk",index,data} | 上传一片（base64，原始 ≤4MiB） | 是 |
| POST {action:"finalize",…清单} | 核对全部分片后写清单，下载随即生效 | 是 |
| POST {action:"clear"} | 清掉分片与清单 | 是 |

密钥放请求头 `x-upload-secret` 或 JSON 字段 `secret`，
与环境变量 `DOWNLOAD_UPLOAD_SECRET`（或回退的
`MIGRATION_SECRET`）一致才放行。分片存 Blob 命名空间
`hanyu-download`（键 `apk_meta` + `apk_chunk_NNNNN`），
与账号评论的 `hanyu-community` 分开。

## Blob 数据键（命名空间 hanyu-community）

`acct_<ID>` 账号（含哈希与 moveReward500 标记，不对外）·
`sess_<token哈希>` 会话（180 天）· `cmt_<评论ID>` 评论 ·
`like_<评论ID>_<ID>` 点赞 · `meta_main` UID 计数 + 种子标记。
读写统一强一致（`consistency:"strong"`）：注册完马上能登录、
发完评论马上能看到，不等边缘缓存同步。规模小（班级量级）够用。
命名空间名可用环境变量 `BLOB_STORE_NAME` 覆盖，默认 hanyu-community。

## 注意

- 本目录（assets/edgeone/）是部署文件的源码存档；打包整站 zip 时
  `cloud-functions/`、`package.json`、`version.json`、`update.html`、
  `upload-apk.mjs`、本 README 放到 zip 根目录，`assets/` 里不要
  再带 edgeone 子目录。APK 本体永远不进 zip，走分片上传。
- 改 API 时先改这里的 community.js / download.js，再重新打包 zip。
- 前端 assets/app.js 里 EDGE_API_ORIGIN = https://hanyu.qcxz.cn，
  安卓壳/离线文件靠它直连新站；域名变更时同步改。
