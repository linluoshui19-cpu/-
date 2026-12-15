#!/usr/bin/env node
/* ============================================================
   洛水韩语 · APK 分片上传脚本（配合 cloud-functions/api/download.js）
   ------------------------------------------------------------
   APK 约 46MB 超 EdgeOne 单文件 25MiB 上限，不能直接放进
   仓库/zip。本脚本把 APK 切成 2MiB 一片，逐片 POST 到
   https://hanyu.qcxz.cn/api/download 存进 Blob，最后 finalize
   写清单；之后用户点 /api/download 就在本域名直下。

   用法（Node 18+，无需装依赖）：
     DOWNLOAD_UPLOAD_SECRET=你的密钥 node upload-apk.mjs 洛水韩语.apk \
       --version-name 1.24 --version-code 26
   可选：--url https://hanyu.qcxz.cn/api/download（默认就是它）
         --chunk-size 2097152（默认 2MiB，勿超 4MiB）
   密钥要和 EdgeOne 项目环境变量 DOWNLOAD_UPLOAD_SECRET 一致
   （没设这个时服务端回退用 MIGRATION_SECRET）。
   每片失败自动重试 3 次；全部传完 finalize 会逐片核对长度，
   对不上会报第几片有问题，重跑本脚本即可（覆盖同序号分片）。
   ============================================================ */
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { basename } from "node:path";

const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith("--"));
function opt(name, fallback) {
  const i = args.indexOf("--" + name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
}
const url = opt("url", "https://hanyu.qcxz.cn/api/download");
const chunkSize = Number(opt("chunk-size", String(2 * 1024 * 1024)));
const versionName = opt("version-name", "");
const versionCode = Number(opt("version-code", "0")) || 0;
const secret = process.env.DOWNLOAD_UPLOAD_SECRET || process.env.MIGRATION_SECRET || "";

if (!file) {
  console.error("用法: DOWNLOAD_UPLOAD_SECRET=密钥 node upload-apk.mjs <APK路径> [--version-name 1.23 --version-code 25]");
  process.exit(1);
}
if (!secret) {
  console.error("没给密钥：先设环境变量 DOWNLOAD_UPLOAD_SECRET（与 EdgeOne 项目里的一致）。");
  process.exit(1);
}
if (!(chunkSize > 0) || chunkSize > 4 * 1024 * 1024) {
  console.error("--chunk-size 要在 1 到 4194304 之间。");
  process.exit(1);
}

async function post(payload, what) {
  let lastErr;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-upload-secret": secret },
        body: JSON.stringify(payload),
      });
      const body = await res.json().catch(() => ({}));
      if (res.ok && body.ok) return body;
      throw new Error(what + " 失败（HTTP " + res.status + "）: " +
        (body.error || JSON.stringify(body)));
    } catch (e) {
      lastErr = e;
      if (attempt < 3) {
        console.error("  " + e.message + "，重试 " + attempt + "/3…");
        await new Promise((r) => setTimeout(r, 1500 * attempt));
      }
    }
  }
  throw lastErr;
}

const buf = await readFile(file);
const totalSize = buf.length;
const chunkCount = Math.ceil(totalSize / chunkSize);
const sha256 = createHash("sha256").update(buf).digest("hex");
console.log("文件 " + basename(file) + "：" + totalSize + " 字节，" +
  chunkCount + " 片（每片 " + chunkSize + " 字节）");
console.log("sha256 " + sha256);
console.log("上传到 " + url);

for (let i = 0; i < chunkCount; i++) {
  const slice = buf.subarray(i * chunkSize, Math.min(totalSize, (i + 1) * chunkSize));
  const r = await post(
    { action: "uploadChunk", index: i, data: slice.toString("base64") },
    "第 " + i + " 片");
  console.log("  片 " + (i + 1) + "/" + chunkCount + " 已传（" + r.bytes + " 字节）");
}

const meta = await post({
  action: "finalize",
  fileName: basename(file),
  totalSize, chunkSize, chunkCount, sha256, versionName, versionCode,
}, "finalize");
console.log("finalize 完成：", JSON.stringify(meta));

const check = await fetch(url + "?meta=1").then((r) => r.json()).catch(() => null);
console.log("线上状态 /api/download?meta=1：", JSON.stringify(check));
if (!check || !check.uploaded || check.sha256 !== sha256 ||
    check.chunksPresent < chunkCount) {
  console.error("警告：线上状态与刚上传的对不上，请检查后再对外发下载链接。");
  process.exit(2);
}
console.log("好了，下载地址：" + url);
