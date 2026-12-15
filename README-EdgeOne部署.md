# 洛水韩语 v1.21 · EdgeOne 部署说明（Blob 版，免审批）

整站（页面 + 账号/评论云数据库）搬到 EdgeOne Makers
（GitHub 仓库 + EdgeOne 部署，域名 hanyu.mnchen.cn）。
账号评论存储改用 **EdgeOne Blob**：免审批、免开通、免绑定，
`getStore("hanyu-community")` 首次调用自动建命名空间，
不用等 KV 审批。旧 CloudBase 过渡期作回退，前端不变。

## 整站 zip 结构（han-yu-site-edgeone-v1.21.zip）

```
index.html                        页面壳
assets/…                          样式/程序/词库/发音/音乐/图片（每文件 <2MiB）
cloud-functions/api/community.js  账号/评论 API -> /api/community（Node 云函数 + Blob SDK）
package.json                      依赖 @edgeone/pages-blob（部署时自动安装）
version.json                      v1.21（versionCode 23）
update.html                       更新下载页
README-EdgeOne部署.md             本文件
```

注意：Blob SDK 是 Node.js 包，函数必须放 `cloud-functions/`，
不要放 `edge-functions/`；根目录必须有 `package.json`。
APK（44MiB）超过 EdgeOne 单文件 25MiB 上限，不进 zip；
version.json / update.html 里的 APK 下载暂时仍指旧 CloudBase 地址。

## 部署步骤（没有 KV 审批这一步了）

1. **推 GitHub / 上传 zip 部署**，绑域名 hanyu.mnchen.cn
   （TXT 验证 + CNAME + 免费证书）。不用开通 KV、不用绑变量、
   不用设任何环境变量（adminImport 才需要，见下）。
2. **健康检查**：浏览器打开 `https://hanyu.mnchen.cn/api/community`，
   应看到 `{"ok":true,"service":"community","version":"1.21","blob":true,...}`。
   这次打开同时完成种数据（见下），控制台 Blob 存储页能看到
   `hanyu-community` 命名空间和里面的对象。
3. **站长开通 001**（占位不能公开注册认领，防陌生人抢站长）：
   在 Makers 项目环境变量设 `MIGRATION_SECRET` 为一串长随机值，
   部署后执行一次（password 填站长要用的密码，可填原密码）：
   `curl -X POST https://hanyu.mnchen.cn/api/community -H 'Content-Type: application/json' -d '{"action":"adminImport","secret":"<MIGRATION_SECRET>","accounts":[{"username":"linluoshui527","uid":"001","password":"<站长密码>"}]}'`
   返回 accountsImported:1 后删掉 `MIGRATION_SECRET` 环境变量，
   站长即可用 linluoshui527 正常登录。开通前登录/注册该 ID
   都会提示已预留。
4. 验证：站长后台能看用户列表（先只有 001）；评论区能发评论；
   第二个注册账号应是 UID 002。
5. 过渡期观察几天：新站正常后，下一版再去掉前端 CloudBase 回退
   和 cloudbase-sdk.js（约 1MB），旧 CloudBase 环境再停。

## 种同等数据（自动，不用手动导入）

旧库就站长一个账号、几条评论，不再搬旧库。新库首次请求时
`ensureSeed` 自动种（只种一次，靠 meta_main.seedVersion 标记）：

- `meta_main`：`{maxUid:1, seedVersion:1}`，下一个注册从 002 起；
- 站长占位账号 `linluoshui527` / UID 001（无密码、预留，
  公开注册同 ID 一律拒绝防抢站长，密码由上面的迁移密钥
  导入写入；不会覆盖已开通/已注册的真实账号）；
- 评论不编造内容，新站从空开始发。前端仍会合并旧边能读到的
  旧评论（新域名下旧边读不到时自动只显示新站，不报错挡路）。

## 可选：以后拿到旧库导出再导入（adminImport）

从旧 CloudBase 环境 `hanyu-danci-d6gyhj9enc6a4bd3e` 导出
`accounts`、`comments` 后，设环境变量 `MIGRATION_SECRET`
为一串长随机值，POST 导入（导入完删掉该变量）：

```bash
curl -X POST https://hanyu.mnchen.cn/api/community \
  -H 'Content-Type: application/json' \
  -d '{"action":"adminImport","secret":"<MIGRATION_SECRET>",
       "accounts":[ …accounts 导出数组… ],
       "comments":[ …comments 导出数组… ]}'
```

- 账号原样保留密码哈希，登录兼容旧 scrypt 格式并自动升级，
  密码不用改。未开通的站长占位会被导入的真实账号覆盖；导入记录可带明文 `password`（受密钥保护，服务端立刻哈希）给占位账号开通。
- 评论保留原 `_id`、回复关系、点赞；已存在的默认跳过，
  确要覆盖加 `"overwrite":true`。
- 若旧哈希参数不是 Node 默认（N=16384,r=8,p=1）：导入记录带
  `"scrypt":{"N":…,"r":…,"p":…}`，或设环境变量
  `OLD_SCRYPT_N` / `OLD_SCRYPT_R` / `OLD_SCRYPT_P`。

## API 一览（POST /api/community，JSON，前端不变）

| action | 说明 | 需要登录 |
|---|---|---|
| register | 注册 {username,password} → {token,uid,…}（预留站长 ID 拒绝公开注册） | 否 |
| login | 登录 {username,password} → {token,uid,avatar,nickname,…} | 否 |
| me | 核对登录态 → 账号公开信息 | 是 |
| listComments | 评论+点赞列表 {limit?} | 否 |
| postComment | 发评论/回复 {content,parentId?} | 是 |
| likeComment | 点赞/取消 {commentId} → {liked} | 是 |
| deleteComment | 删自己的评论 {commentId} | 是 |
| setAvatar | 换头像 {avatar}（preset:xxx 或 data URL） | 是 |
| setNickname | 改昵称 {nickname}（首设免费，之后 7 天最多 2 次） | 是 |
| adminUsers | 全部用户（仅站长 UID 001） | 站长 |
| adminDeleteUser | 删用户 {targetUsername}（评论保留） | 站长 |
| adminDeleteComment | 删任意评论 {commentId} | 站长 |
| adminImport | 一次性导入旧数据（MIGRATION_SECRET） | 密钥 |

失败回 `{ok:false,error:"中文提示",code:"…"}`。前端回退规则不变：
新站连不上/5xx/token 是旧的/评论还在旧边时自动回退旧 CloudBase；
密码不对、ID 已注册、站长预留未开通（seed_reserved / seed_claim_required）等
业务错误以新站为准不回退。

## Blob 数据键（命名空间 hanyu-community）

`acct_<ID>` 账号（含哈希，不对外）· `sess_<token哈希>` 会话（180 天）·
`cmt_<评论ID>` 评论 · `like_<评论ID>_<ID>` 点赞 ·
`meta_main` UID 计数 + 种子标记。
读写统一强一致（`consistency:"strong"`）：注册完马上能登录、
发完评论马上能看到，不等边缘缓存同步。规模小（班级量级）够用。
命名空间名可用环境变量 `BLOB_STORE_NAME` 覆盖，默认 hanyu-community。

## 注意

- 本目录（assets/edgeone/）是部署文件的源码存档；打包整站 zip 时
  `cloud-functions/`、`package.json`、`version.json`、`update.html`、
  本 README 放到 zip 根目录，`assets/` 里不要再带 edgeone 子目录。
- 改 API 时先改这里的 community.js，再重新打包 zip。
- 前端 assets/app.js 里 EDGE_API_ORIGIN = https://hanyu.mnchen.cn，
  安卓壳/离线文件靠它直连新站；域名变更时同步改。
