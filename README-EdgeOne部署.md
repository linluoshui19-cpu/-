# 洛水韩语 v1.22 · EdgeOne 部署说明（Blob 版，只走新站）

整站（页面 + 账号/评论云数据库）搬到 EdgeOne Makers
（GitHub 仓库 + EdgeOne 部署，域名 hanyu.qcxz.cn）。
账号评论存储用 **EdgeOne Blob**：免审批、免开通、免绑定，
`getStore("hanyu-community")` 首次调用自动建命名空间，
不用等 KV 审批。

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

## 整站 zip 结构（han-yu-site-edgeone-v1.22.zip）

```
index.html                        页面壳
assets/…                          样式/程序/词库/发音/音乐/图片（每文件 <2MiB，不含 edgeone/ 子目录）
cloud-functions/api/community.js  账号/评论 API -> /api/community（Node 云函数 + Blob SDK）
package.json                      依赖 @edgeone/pages-blob（部署时自动安装）
version.json                      v1.22（versionCode 24）
update.html                       更新下载页
README-EdgeOne部署.md             本文件
```

注意：Blob SDK 是 Node.js 包，函数必须放 `cloud-functions/`，
不要放 `edge-functions/`；根目录必须有 `package.json`。
APK（44MiB）超过 EdgeOne 单文件 25MiB 上限，不进 zip；
version.json / update.html 里的 APK 下载已改指新域名
`https://hanyu.qcxz.cn/洛水韩语.apk`，发布前须确认新域名下
真有这个 APK 文件（或另行托管后同步改 apkUrl），否则下载
按钮会 404。

## 部署步骤

1. **推 GitHub / 上传 zip 部署**，域名 hanyu.qcxz.cn 已绑定
   并能打开。不用开通 KV、不用绑变量、
   不用设任何环境变量（adminImport 才需要，见下）。
2. **健康检查**：浏览器打开 `https://hanyu.qcxz.cn/api/community`，
   应看到 `{"ok":true,"service":"community","version":"1.22","blob":true,...}`。
3. 用原账号登录验证：站长 `linluoshui527`（UID 001，ID 要填完整，
   少了 527 登不进去）、002、003 原密码都能登；登录后主页弹
   搬站公告，补偿卡显示「已到账 +500」；退出重登不再发，
   公告卡显示「已经领过了」。
4. 评论区能发评论；新注册账号 UID 顺延，且同样能领一次补偿。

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
  本 README 放到 zip 根目录，`assets/` 里不要再带 edgeone 子目录。
- 改 API 时先改这里的 community.js，再重新打包 zip。
- 前端 assets/app.js 里 EDGE_API_ORIGIN = https://hanyu.qcxz.cn，
  安卓壳/离线文件靠它直连新站；域名变更时同步改。
