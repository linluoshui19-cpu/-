/* ============================================================
   洛水韩语 · download API（EdgeOne Makers 云函数 + Blob 分片版）
   ------------------------------------------------------------
   部署位置（整站 zip / GitHub 仓库根目录）：
     cloud-functions/api/download.js  ->  /api/download
   APK 约 46MB，超过 EdgeOne 单文件 25MiB 上限，不能当静态文件
   放进仓库/zip。改成：APK 切成 2MiB 一片存进 Blob，下载时
   本函数逐片读出、流式拼回。注意整包响应约 46MB 超过 EdgeOne
   网关上限会被回 413，所以下载入口是 update.html：点击后先读
   ?meta=1，再用 Range 头按 2MiB 一段逐段拉本接口、浏览器里拼
   Blob 保存并显示进度（见 update.html）。用户在本域名下下载，
   不跳 GitHub、不跳旧云托管；不要把本接口整包直链发给用户点。

   接口：
     GET  /api/download          流式返回 APK（支持 Range 断点续传、
                                  ETag 校验、HEAD）
     GET  /api/download?meta=1   查看已上传 APK 的版本/大小/分片数（JSON）
     POST /api/download          分片上传（需密钥，见下）
       { action:"uploadChunk", index, data }   data 为该片的 base64
       { action:"finalize", fileName, totalSize, chunkSize,
         chunkCount, sha256, versionName, versionCode }
       { action:"clear" }                     清掉已上传分片与清单
   上传密钥：环境变量 DOWNLOAD_UPLOAD_SECRET（没设时回退用
   MIGRATION_SECRET）；两个都没设则上传禁用。密钥放请求头
   x-upload-secret 或 JSON 字段 secret。上传脚本见同目录
   upload-apk.mjs，步骤见 README「APK 分片上传」。

   Blob 键（命名空间 hanyu-download 内，与账号评论的
   hanyu-community 分开，互不影响）：
     apk_meta          清单 { fileName,totalSize,chunkSize,chunkCount,
                              sha256,versionName,versionCode,uploadedAt }
     apk_chunk_00000   第 0 片（base64 文本，原始 2MiB）
     apk_chunk_00001   第 1 片 ……
   分片存 base64 文本而不是二进制：走和 community.js 一样的
   store.get(type:"text")/set(string) 已验证路径，不依赖
   二进制读写在各运行时的一致性；体积大 1/3，量级无所谓。
   读写强一致：上传完 finalize 立刻能下载，不等边缘同步。
   ============================================================ */

import { getStore } from "@edgeone/pages-blob";

const BLOB_STORE_NAME = "hanyu-download-v2";
const META_KEY = "apk_meta";
const CHUNK_PREFIX = "apk_chunk_";
const MAX_CHUNK_RAW = 4 * 1024 * 1024; /* 单片原始字节上限（默认切 2MiB） */
const MAX_CHUNKS = 512;
const APK_CONTENT_TYPE = "application/vnd.android.package-archive";

function getBlob(context) {
  try {
    const name = (context && context.env && context.env.DOWNLOAD_BLOB_STORE_NAME) ||
      BLOB_STORE_NAME;
    const store = getStore({ name: name, consistency: "strong" });
    if (!store || typeof store.get !== "function" ||
        typeof store.set !== "function") return null;
    return store;
  } catch (e) { return null; }
}
function chunkKey(index) {
  return CHUNK_PREFIX + String(index).padStart(5, "0");
}
function json(obj, status) {
  return new Response(JSON.stringify(obj), {
    status: status || 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, HEAD, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, x-upload-secret",
    },
  });
}
function fail(error, code, status) {
  return json({ ok: false, error: error, code: code || "error" }, status || 200);
}
function timingSafeEqualStr(a, b) {
  a = String(a || ""); b = String(b || "");
  if (a.length !== b.length || !a) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
function b64DecodedLength(s) {
  const t = String(s || "").replace(/\s+/g, "");
  if (!t || t.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(t)) return -1;
  let pad = 0;
  if (t.endsWith("==")) pad = 2;
  else if (t.endsWith("=")) pad = 1;
  return (t.length / 4) * 3 - pad;
}
function b64ToBytes(s) {
  const bin = atob(String(s).replace(/\s+/g, ""));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
async function loadMeta(store) {
  const v = await store.get(META_KEY, { type: "text", consistency: "strong" });
  if (!v) return null;
  try {
    const meta = typeof v === "object" ? v : JSON.parse(v);
    if (!meta || !(Number(meta.totalSize) > 0) ||
        !(Number(meta.chunkSize) > 0) || !(Number(meta.chunkCount) > 0)) return null;
    return meta;
  } catch (e) { return null; }
}
async function listChunkKeys(store) {
  const res = await store.list({ prefix: CHUNK_PREFIX, consistency: "strong" });
  const blobs = (res && res.blobs) || [];
  return blobs.map(function (b) { return typeof b === "string" ? b : b.key; })
    .filter(Boolean);
}

/* ---------------- 下载（GET / HEAD） ---------------- */
function parseRange(header, total) {
  /* 只支持单段 Range：bytes=start-end / bytes=start- / bytes=-suffix */
  const m = /^bytes=(\d*)-(\d*)$/.exec(String(header || "").trim());
  if (!m || (m[1] === "" && m[2] === "")) return null;
  let start, end;
  if (m[1] === "") {
    const suffix = parseInt(m[2], 10);
    if (!(suffix > 0)) return null;
    start = Math.max(0, total - suffix);
    end = total - 1;
  } else {
    start = parseInt(m[1], 10);
    end = m[2] === "" ? total - 1 : Math.min(parseInt(m[2], 10), total - 1);
  }
  if (start > end || start >= total) return { invalid: true };
  return { start: start, end: end };
}

async function handleDownload(store, request) {
  const meta = await loadMeta(store);
  if (!meta) {
    return fail("APK 还没上传到新站，请稍后再试，或先用网页版学习。",
      "apk_not_uploaded", 404);
  }
  const total = Number(meta.totalSize);
  const chunkSize = Number(meta.chunkSize);
  const etag = meta.sha256 ? '"' + String(meta.sha256) + '"' : "";
  const fileName = String(meta.fileName || "洛水韩语.apk");
  const headers = {
    "Content-Type": APK_CONTENT_TYPE,
    "Content-Disposition": "attachment; filename=\"luoshui-hanyu.apk\"; " +
      "filename*=UTF-8''" + encodeURIComponent(fileName),
    "Accept-Ranges": "bytes",
    "Cache-Control": "public, max-age=0, must-revalidate",
    "X-Content-Type-Options": "nosniff",
    "Access-Control-Allow-Origin": "*",
  };
  if (etag) headers["ETag"] = etag;

  const rangeHeader = request.headers.get("range");
  if (!rangeHeader && etag) {
    const inm = request.headers.get("if-none-match") || "";
    if (inm.split(",").map(function (s) { return s.trim(); }).indexOf(etag) >= 0) {
      return new Response(null, { status: 304, headers: headers });
    }
  }
  let start = 0, end = total - 1, status = 200;
  if (rangeHeader) {
    const range = parseRange(rangeHeader, total);
    if (range && range.invalid) {
      headers["Content-Range"] = "bytes */" + total;
      return new Response(null, { status: 416, headers: headers });
    }
    if (range) {
      start = range.start; end = range.end; status = 206;
      headers["Content-Range"] = "bytes " + start + "-" + end + "/" + total;
    }
  }
  headers["Content-Length"] = String(end - start + 1);
  if (request.method === "HEAD") {
    return new Response(null, { status: status, headers: headers });
  }

  /* 逐片拉取、流式拼回：只读 Range 覆盖到的片，内存里最多一片 */
  let nextIndex = Math.floor(start / chunkSize);
  const lastIndex = Math.floor(end / chunkSize);
  const stream = new ReadableStream({
    async pull(controller) {
      if (nextIndex > lastIndex) { controller.close(); return; }
      const index = nextIndex++;
      let text;
      try {
        text = await store.get(chunkKey(index),
          { type: "text", consistency: "strong" });
      } catch (e) { controller.error(e); return; }
      if (!text) {
        controller.error(new Error("missing chunk " + index));
        return;
      }
      let bytes;
      try { bytes = b64ToBytes(text); }
      catch (e) { controller.error(e); return; }
      const chunkStart = index * chunkSize;
      const from = Math.max(0, start - chunkStart);
      const to = Math.min(bytes.length, end - chunkStart + 1);
      if (to > from) controller.enqueue(bytes.subarray(from, to));
      if (index >= lastIndex) controller.close();
    },
  });
  return new Response(stream, { status: status, headers: headers });
}

async function handleMeta(store) {
  const meta = await loadMeta(store);
  if (!meta) return json({ ok: true, uploaded: false, store: BLOB_STORE_NAME });
  const keys = await listChunkKeys(store).catch(function () { return []; });
  return json({
    ok: true, uploaded: true, store: BLOB_STORE_NAME,
    fileName: meta.fileName || "洛水韩语.apk",
    totalSize: Number(meta.totalSize),
    chunkSize: Number(meta.chunkSize),
    chunkCount: Number(meta.chunkCount),
    chunksPresent: keys.length,
    sha256: meta.sha256 || "",
    versionName: meta.versionName || "",
    versionCode: meta.versionCode || 0,
    uploadedAt: meta.uploadedAt || 0,
  });
}

/* ---------------- 分片上传（POST，需密钥） ---------------- */
function uploadSecret(context) {
  const env = (context && context.env) || {};
  return env.DOWNLOAD_UPLOAD_SECRET || env.MIGRATION_SECRET || "";
}
async function handleUpload(store, context, request) {
  const secret = uploadSecret(context);
  if (!secret) {
    return fail("分片上传未开通（未设置 DOWNLOAD_UPLOAD_SECRET）。",
      "upload_disabled", 403);
  }
  let data = {};
  try { data = await request.json(); } catch (e) {
    return fail("请求格式不对。", "bad_json", 400);
  }
  const given = request.headers.get("x-upload-secret") || data.secret || "";
  if (!timingSafeEqualStr(String(given), String(secret))) {
    return fail("上传密钥不对。", "forbidden", 403);
  }
  const action = String(data.action || "");

  if (action === "uploadChunk") {
    const index = Number(data.index);
    if (!Number.isInteger(index) || index < 0 || index >= MAX_CHUNKS) {
      return fail("分片序号不对。", "bad_index", 400);
    }
    const b64 = String(data.data || "").replace(/\s+/g, "");
    const rawLen = b64DecodedLength(b64);
    if (rawLen <= 0 || rawLen > MAX_CHUNK_RAW) {
      return fail("分片数据不对或太大（单片原始上限 4MiB）。", "bad_chunk", 400);
    }
    await store.set(chunkKey(index), b64);
    return json({ ok: true, index: index, bytes: rawLen });
  }

  if (action === "finalize") {
    const totalSize = Number(data.totalSize);
    const chunkSize = Number(data.chunkSize);
    const chunkCount = Number(data.chunkCount);
    if (!(totalSize > 0) || !(chunkSize > 0) || chunkSize > MAX_CHUNK_RAW ||
        !Number.isInteger(chunkCount) || chunkCount <= 0 ||
        chunkCount > MAX_CHUNKS ||
        chunkCount !== Math.ceil(totalSize / chunkSize)) {
      return fail("清单参数不对（大小/片长/片数对不上）。", "bad_manifest", 400);
    }
    /* 逐片核对存在且长度对得上，全部对了才写清单，
       免得下载到一半发现缺片。 */
    let sum = 0;
    for (let i = 0; i < chunkCount; i++) {
      const text = await store.get(chunkKey(i),
        { type: "text", consistency: "strong" });
      const len = text ? b64DecodedLength(text) : -1;
      const expect = i === chunkCount - 1
        ? totalSize - chunkSize * (chunkCount - 1) : chunkSize;
      if (len !== expect) {
        return fail("第 " + i + " 片缺失或长度不对（期望 " + expect +
          " 字节），请重传这一片再 finalize。", "chunk_mismatch", 409);
      }
      sum += len;
    }
    if (sum !== totalSize) {
      return fail("分片总大小与清单对不上。", "size_mismatch", 409);
    }
    const meta = {
      fileName: String(data.fileName || "洛水韩语.apk").slice(0, 80),
      totalSize: totalSize,
      chunkSize: chunkSize,
      chunkCount: chunkCount,
      sha256: /^[0-9a-fA-F]{64}$/.test(String(data.sha256 || ""))
        ? String(data.sha256).toLowerCase() : "",
      versionName: String(data.versionName || "").slice(0, 32),
      versionCode: Number(data.versionCode) || 0,
      uploadedAt: Date.now(),
    };
    await store.set(META_KEY, JSON.stringify(meta));
    return json(Object.assign({ ok: true }, meta));
  }

  if (action === "clear") {
    const keys = await listChunkKeys(store);
    for (const key of keys) await store.delete(key);
    await store.delete(META_KEY);
    return json({ ok: true, cleared: keys.length });
  }

  return fail("未知操作。", "unknown_action", 400);
}

/* ---------------- 入口 ---------------- */
export async function onRequest(context) {
  const request = context.request;
  if (request.method === "OPTIONS") return json({ ok: true });
  const store = getBlob(context);
  if (!store) {
    return fail("云端暂不可用，请稍后再试。", "blob_unavailable", 503);
  }
  try {
    if (request.method === "POST") return await handleUpload(store, context, request);
    if (request.method === "GET" || request.method === "HEAD") {
      const url = new URL(request.url);
      if (url.searchParams.get("meta")) return await handleMeta(store);
      return await handleDownload(store, request);
    }
    return fail("只支持 GET / HEAD / POST。", "method_not_allowed", 405);
  } catch (e) {
    return json({ ok: false, error: "云端出错了，请稍后再试。", code: "server_error", detail: String((e && e.message) || e).slice(0, 500) }, 500);
  }
}
export const onRequestGet = onRequest;
export const onRequestPost = onRequest;
