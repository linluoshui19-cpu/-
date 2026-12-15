# 洛水韩语 v1.21 · EdgeOne 全搬部署说明

整站（页面 + 账号/评论云数据库）从腾讯云 CloudBase 搬到 EdgeOne Makers
（GitHub 仓库 + EdgeOne 部署，域名 hanyu.mnchen.cn）。旧 CloudBase
过渡期作回退，前端自动切换，不用用户做任何事。

## 整站 zip 结构（han-yu-site-edgeone-v1.21.zip）

```
index.html                  页面壳
assets/…                    样式/程序/词库/发音/音乐/图片（每文件 <2MiB）
edge-functions/api/community.js   账号/评论 API -> /api/community
version.json                v1.21（versionCode 23）
update.html                 更新下载页
README-EdgeOne部署.md       本文件
```

APK（44MiB）超过 EdgeOne 单文件 25MiB 上限，不进 zip；
version.json / update.html 里的 APK 下载暂时仍指旧 CloudBase 地址，
以后放 GitHub Releases 再改 apkUrl。

## 部署步骤（顺序别反）

1. **开通 KV 并绑定**：EdgeOne Makers 控制台 → KV 存储 → 申请开通 →
   创建命名空间（如 `hanyu-community`）→ 绑定到本项目，
   **变量名必须填 `hanyu_kv`**。没绑时 /api/community 回 503，
   前端自动回退旧 CloudBase，不会白屏，但账号就还没搬成。
2. **设迁移密钥**：项目环境变量加 `MIGRATION_SECRET` = 一串长随机值
   （只在导入旧数据时用，导入完删掉）。
3. **推 GitHub / 上传 zip 部署**，绑域名 hanyu.mnchen.cn
   （TXT 验证 + CNAME + 免费证书）。
4. **健康检查**：浏览器打开 `https://hanyu.mnchen.cn/api/community`，
   应看到 `{"ok":true,"service":"community","version":"1.21","kv":true}`。
   `kv:false` 说明第 1 步没绑好。
5. **迁旧数据**（见下），迁完用站长账号在新站登录验证：
   UID 应为 001，评论区旧评论都在，站长后台能看用户列表。
6. **删掉 `MIGRATION_SECRET`** 环境变量，重新部署一次。
7. 过渡期观察几天：新站正常后，下一版再去掉前端 CloudBase 回退
   和 cloudbase-sdk.js（约 1MB），旧 CloudBase 环境再停。

## 迁旧数据（accounts + comments）

从旧 CloudBase 环境 `hanyu-danci-d6gyhj9enc6a4bd3e` 导出
`accounts`、`comments` 两个集合为 JSON 数组，然后 POST 到新站：

```bash
curl -X POST https://hanyu.mnchen.cn/api/community \
  -H 'Content-Type: application/json' \
  -d '{"action":"adminImport","secret":"<MIGRATION_SECRET>",
       "accounts":[ …accounts 导出数组… ],
       "comments":[ …comments 导出数组… ]}'
```

- 账号记录原样保留密码哈希字段（salt / passwordHash 等），
  登录时兼容旧 scrypt 格式校验，校验通过自动升级为新格式，
  **用户密码不用改、不用重置**。UID 原样保留，站长固定 001，
  新注册从现有最大 UID + 1 续号（非站长最小 002）。
- 评论保留原 `_id`、回复关系、点赞（kind:"like" 记录和评论上的
  likes 数组都认）。
- 已存在的账号/评论默认跳过（可重复跑，不会覆盖新数据）；
  确要覆盖时加 `"overwrite":true`。
- 返回 `{accountsImported, accountsSkipped, commentsImported,
  commentsSkipped, likesImported}`，核对数量。
- 若旧哈希参数不是 Node 默认（N=16384,r=8,p=1）：导入记录里带
  `"scrypt":{"N":…,"r":…,"p":…}`，或设环境变量
  `OLD_SCRYPT_N` / `OLD_SCRYPT_R` / `OLD_SCRYPT_P`。

## API 一览（POST /api/community，JSON）

| action | 说明 | 需要登录 |
|---|---|---|
| register | 注册 {username,password} → {token,uid,…} | 否 |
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
| adminImport | 一次性迁旧数据（MIGRATION_SECRET） | 密钥 |

失败回 `{ok:false,error:"中文提示",code:"…"}`。前端回退规则：
新站连不上/KV 没绑/登录账号未迁/token 是旧的/评论还在旧边时
自动回退旧 CloudBase；密码不对、ID 已注册、昵称次数用完等
业务错误以新站为准不回退。

## KV 数据键

`acct_<ID>` 账号（含哈希，不对外）· `sess_<token哈希>` 会话（180 天）·
`cmt_<评论ID>` 评论 · `like_<评论ID>_<ID>` 点赞 · `meta_main` UID 计数。
KV 是最终一致（跨节点最长约 60 秒），刚注册/刚发的评论在别的节点
可能稍晚可见；同节点立即可见。规模小（班级量级）够用。

## 注意

- 本目录（assets/edgeone/）是部署文件的源码存档；打包整站 zip 时
  `edge-functions/`、`version.json`、`update.html`、本 README 放到
  zip 根目录，`assets/` 里不要再带 edgeone 子目录（避免重复）。
- 改 API 时先改这里的 community.js，再重新打包 zip。
- 前端 assets/app.js 里 EDGE_API_ORIGIN = https://hanyu.mnchen.cn，
  安卓壳/离线文件靠它直连新站；域名变更时同步改这里和
  UPDATE_VERSION_URLS / UPDATE_PAGE_URL。
