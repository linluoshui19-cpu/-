/* ============================================================
   洛水韩语 · community API（EdgeOne Makers 云函数 + Blob 版）
   ------------------------------------------------------------
   部署位置（整站 zip / GitHub 仓库根目录）：
     cloud-functions/api/community.js  ->  /api/community
     package.json                      ->  依赖 @edgeone/pages-blob
   前端同域 POST /api/community，body 为 JSON { action, ... }，
   返回 JSON { ok:true, ... } 或 { ok:false, error:"中文提示", code }。
   v1.22 起只走新站：旧账号（001/002/003 等）与评论已导入 Blob，
   原账号原密码直接登录，前端不再回退旧 CloudBase。

   ★ 存储用 EdgeOne Blob（免审批、免开通、免绑定）：
     getStore("hanyu-community") 首次调用自动建命名空间，
     不用像 KV 那样在控制台申请开通再绑变量。
     Blob SDK 是 Node.js 包，所以本文件放 cloud-functions/
     （Node 运行时 + 根目录 package.json 装依赖），不要放
     edge-functions/。读写统一强一致（consistency:"strong"），
     注册完马上登录、发完评论马上能看到，不等边缘缓存同步。
   ★ 种同等数据（ensureSeed，首次请求自动跑，只跑一次）：
     旧库就站长一个账号、几条评论，不再搬旧库。新库首次
     请求时自动种：meta 计数（maxUid=1）+ 站长账号占位
     linluoshui527 / UID 001（无密码、预留）。占位不能公开
     注册认领（防陌生人抢站长），站长密码由部署方用
     MIGRATION_SECRET 走 adminImport 一次性写入（见 README），
     之后正常登录；下一个注册自动 002。
     评论不编造内容；旧评论已由 adminImport 导入的以导入为准。
     若以后拿到旧库导出，adminImport 仍可用（需环境变量
     MIGRATION_SECRET），导入会覆盖未认领的占位账号。
   ★ 数据迁移导入（adminImport）需要环境变量 MIGRATION_SECRET，
     在 Makers 项目环境变量里设置一串长随机值；没设置时导入禁用。
   ★ 搬站补偿 500 洛币（v1.22）：claimMoveReward 登录后自动领，
     每账号一次，领取标记 moveReward500 记在账号上（服务端为准，
     防重复领取）；前端把洛币记进本机后调 ackMoveReward 确认，
     确认前重复 claim 返回同一笔（repeat:true）由前端本机去重，
     确认后 claim 只回 already:true，不再发。

   Blob 键（命名空间 hanyu-community 内）：
     acct_<编码后的小写ID>      账号（含密码哈希，绝不对外返回）
     sess_<token的sha256>       登录会话 { username, createdAt, expiresAt }
     cmt_<编码后的评论ID>       评论
     like_<编码评论ID>_<编码ID> 点赞
     meta_main                  { maxUid, seedVersion } UID 取号+种子标记

   UID 规则与旧版一致：站长 linluoshui527 固定 001，
   其余按注册顺序 002、003…（取现有最大 UID + 1，非站长最小 002）。
   密码 scrypt：新账号存 scrypt$N$r$p$salt$hash（base64）；
   adminImport 导入的旧账号保留原哈希字段，登录校验兼容常见旧格式
   （分开的 salt/hash 字段、salt:hash、scrypt$... 等，参数默认
   Node crypto.scryptSync 的 N=16384,r=8,p=1；旧参数不同时在导入
   记录里带 scrypt:{N,r,p} 或设环境变量 OLD_SCRYPT_N/R/P）。
   旧格式校验通过后自动升级成新格式存回，下次登录只算一遍。
   下面 scrypt 是纯 JS 实现（PBKDF2-HMAC-SHA256 走 WebCrypto，
   Salsa20/8 + ROMix 手写），Node 云函数里同样能跑。
   ============================================================ */

import { getStore } from "@edgeone/pages-blob";

const ADMIN_USERNAME = "linluoshui527";
const ADMIN_UID = "001";
const SESSION_TTL_MS = 180 * 24 * 60 * 60 * 1000; /* 登录态 180 天 */
const SCRYPT_NEW = { N: 16384, r: 8, p: 1, keylen: 64 };
const PRESET_AVATARS = ["hanbok", "boy", "sakura-cat", "star-bunny", "panda", "chick"];
const NICKNAME_WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const NICKNAME_MAX_CHANGES = 2;
const MOVE_REWARD_AMOUNT = 500; /* 搬站补偿：每账号一次，见 claimMoveReward */

/* ---------------- 基础工具 ---------------- */
const enc = new TextEncoder();
const dec = new TextDecoder();

function json(obj, status) {
  return new Response(JSON.stringify(obj), {
    status: status || 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    },
  });
}
function fail(error, code, status) {
  return json({ ok: false, error: error, code: code || "error" }, status || 200);
}
function nowMs() { return Date.now(); }
function parseTs(v) {
  if (!v) return 0;
  if (typeof v === "number") return v > 0 ? (v < 100000000000 ? v * 1000 : v) : 0;
  if (typeof v === "string") return Date.parse(v) || 0;
  if (typeof v === "object") {
    if (v.$date) return parseTs(v.$date);
    if (v.seconds) return Number(v.seconds) * 1000 || 0;
  }
  return 0;
}
function normalizeUid(v) {
  if (v === null || v === undefined) return "";
  const t = String(v).trim();
  if (!/^\d+$/.test(t)) return "";
  const n = parseInt(t, 10);
  return n > 0 ? String(n).padStart(3, "0") : "";
}
function validAccountId(id) { return /^[A-Za-z][A-Za-z0-9_-]{4,23}$/.test(id || ""); }
function isAdminName(name) {
  return String(name || "").trim().toLowerCase() === ADMIN_USERNAME;
}
function validNickname(v) {
  if (typeof v !== "string") return false;
  const t = v.trim();
  if (!t || Array.from(t).length > 16) return false;
  return !/[<>&"'`\\/\u0000-\u001f\u007f]/.test(t) && t.indexOf("  ") < 0;
}
function validAvatar(v) {
  if (typeof v !== "string" || !v) return false;
  if (v.indexOf("preset:") === 0) return PRESET_AVATARS.indexOf(v.slice(7)) >= 0;
  return /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v) && v.length <= 400000;
}
function cleanChanges(raw) {
  if (!Array.isArray(raw)) return [];
  const seen = {}, out = [];
  raw.forEach(function (t) {
    const n = Number(t);
    if (isFinite(n) && n > 0 && !seen[n]) { seen[n] = true; out.push(n); }
  });
  return out.sort(function (a, b) { return a - b; });
}
/* Blob 键编码：字母数字原样，_ -> _u，- -> _h，其余 -> _x<hex>_，无碰撞 */
function encKey(s) {
  return String(s).split("").map(function (ch) {
    if (/[A-Za-z0-9]/.test(ch)) return ch;
    if (ch === "_") return "_u";
    if (ch === "-") return "_h";
    return "_x" + ch.charCodeAt(0).toString(16) + "_";
  }).join("");
}
function acctKey(username) { return "acct_" + encKey(String(username).toLowerCase()); }
function cmtKey(id) { return "cmt_" + encKey(id); }
function likeKey(commentId, username) {
  return "like_" + encKey(commentId) + "_" + encKey(String(username).toLowerCase());
}
function randomHex(bytes) {
  const a = new Uint8Array(bytes);
  crypto.getRandomValues(a);
  return Array.from(a).map(function (b) { return b.toString(16).padStart(2, "0"); }).join("");
}
function randomToken() {
  const a = new Uint8Array(32);
  crypto.getRandomValues(a);
  let s = "";
  a.forEach(function (b) { s += String.fromCharCode(b); });
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
async function sha256Hex(text) {
  const buf = await crypto.subtle.digest("SHA-256", enc.encode(text));
  return Array.from(new Uint8Array(buf))
    .map(function (b) { return b.toString(16).padStart(2, "0"); }).join("");
}
function timingSafeEqualStr(a, b) {
  a = String(a || ""); b = String(b || "");
  if (a.length !== b.length || !a) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
function timingSafeEqualBytes(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

/* ---------------- base64 / hex ---------------- */
function bytesToB64(bytes) {
  let s = "";
  for (let i = 0; i < bytes.length; i += 8192) {
    s += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192));
  }
  return btoa(s);
}
function b64ToBytes(s) {
  try {
    const bin = atob(String(s).replace(/-/g, "+").replace(/_/g, "/"));
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  } catch (e) { return null; }
}
function hexToBytes(s) {
  s = String(s || "");
  if (!/^[0-9a-fA-F]+$/.test(s) || s.length % 2) return null;
  const out = new Uint8Array(s.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(s.substr(i * 2, 2), 16);
  return out;
}
/* 一段存下来的字符串可能是 hex、base64 或原文，逐个给出候选字节 */
function stringByteCandidates(s, preferRaw) {
  s = String(s == null ? "" : s);
  const out = [], seen = {};
  function push(bytes, kind) {
    if (!bytes || !bytes.length) return;
    const k = kind + ":" + bytes.length + ":" + bytes[0] + ":" + bytes[bytes.length - 1];
    if (seen[k]) return;
    seen[k] = true;
    out.push(bytes);
  }
  const hex = /^[0-9a-fA-F]+$/.test(s) && s.length % 2 === 0 && s.length >= 16
    ? hexToBytes(s) : null;
  const b64 = /^[A-Za-z0-9+/=_-]+$/.test(s) && s.length >= 16 ? b64ToBytes(s) : null;
  if (preferRaw) { push(enc.encode(s), "raw"); push(hex, "hex"); push(b64, "b64"); }
  else { push(hex, "hex"); push(b64, "b64"); push(enc.encode(s), "raw"); }
  return out;
}

/* ---------------- 纯 JS scrypt ---------------- */
async function pbkdf2Sha256(password, salt, dkLen) {
  const key = await crypto.subtle.importKey("raw", password, "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: salt, iterations: 1, hash: "SHA-256" }, key, dkLen * 8);
  return new Uint8Array(bits);
}
function salsa208Core(B, offset) {
  /* B: Uint32Array，offset 处 16 个字，原地做 Salsa20/8 核心并加上输入 */
  let x0 = B[offset], x1 = B[offset + 1], x2 = B[offset + 2], x3 = B[offset + 3];
  let x4 = B[offset + 4], x5 = B[offset + 5], x6 = B[offset + 6], x7 = B[offset + 7];
  let x8 = B[offset + 8], x9 = B[offset + 9], x10 = B[offset + 10], x11 = B[offset + 11];
  let x12 = B[offset + 12], x13 = B[offset + 13], x14 = B[offset + 14], x15 = B[offset + 15];
  const o0 = x0, o1 = x1, o2 = x2, o3 = x3, o4 = x4, o5 = x5, o6 = x6, o7 = x7;
  const o8 = x8, o9 = x9, o10 = x10, o11 = x11, o12 = x12, o13 = x13, o14 = x14, o15 = x15;
  function R(v, n) { return (v << n) | (v >>> (32 - n)); }
  for (let i = 0; i < 8; i += 2) {
    x4 ^= R((x0 + x12) | 0, 7);   x8 ^= R((x4 + x0) | 0, 9);
    x12 ^= R((x8 + x4) | 0, 13);  x0 ^= R((x12 + x8) | 0, 18);
    x9 ^= R((x5 + x1) | 0, 7);    x13 ^= R((x9 + x5) | 0, 9);
    x1 ^= R((x13 + x9) | 0, 13);  x5 ^= R((x1 + x13) | 0, 18);
    x14 ^= R((x10 + x6) | 0, 7);  x2 ^= R((x14 + x10) | 0, 9);
    x6 ^= R((x2 + x14) | 0, 13);  x10 ^= R((x6 + x2) | 0, 18);
    x3 ^= R((x15 + x11) | 0, 7);  x7 ^= R((x3 + x15) | 0, 9);
    x11 ^= R((x7 + x3) | 0, 13);  x15 ^= R((x11 + x7) | 0, 18);
    x1 ^= R((x0 + x3) | 0, 7);    x2 ^= R((x1 + x0) | 0, 9);
    x3 ^= R((x2 + x1) | 0, 13);   x0 ^= R((x3 + x2) | 0, 18);
    x6 ^= R((x5 + x4) | 0, 7);    x7 ^= R((x6 + x5) | 0, 9);
    x4 ^= R((x7 + x6) | 0, 13);   x5 ^= R((x4 + x7) | 0, 18);
    x11 ^= R((x10 + x9) | 0, 7);  x8 ^= R((x11 + x10) | 0, 9);
    x9 ^= R((x8 + x11) | 0, 13);  x10 ^= R((x9 + x8) | 0, 18);
    x12 ^= R((x15 + x14) | 0, 7); x13 ^= R((x12 + x15) | 0, 9);
    x14 ^= R((x13 + x12) | 0, 13); x15 ^= R((x14 + x13) | 0, 18);
  }
  B[offset] = (x0 + o0) | 0; B[offset + 1] = (x1 + o1) | 0;
  B[offset + 2] = (x2 + o2) | 0; B[offset + 3] = (x3 + o3) | 0;
  B[offset + 4] = (x4 + o4) | 0; B[offset + 5] = (x5 + o5) | 0;
  B[offset + 6] = (x6 + o6) | 0; B[offset + 7] = (x7 + o7) | 0;
  B[offset + 8] = (x8 + o8) | 0; B[offset + 9] = (x9 + o9) | 0;
  B[offset + 10] = (x10 + o10) | 0; B[offset + 11] = (x11 + o11) | 0;
  B[offset + 12] = (x12 + o12) | 0; B[offset + 13] = (x13 + o13) | 0;
  B[offset + 14] = (x14 + o14) | 0; B[offset + 15] = (x15 + o15) | 0;
}
function blockMix(B, Y, r) {
  /* B/Y: Uint32Array(32r)。X = B 最后一块，逐块异或后过 Salsa，偶奇重排 */
  const X = new Uint32Array(16);
  X.set(B.subarray((2 * r - 1) * 16, 2 * r * 16));
  for (let i = 0; i < 2 * r; i++) {
    for (let j = 0; j < 16; j++) X[j] ^= B[i * 16 + j];
    salsa208Core(X, 0);
    Y.set(X, i * 16);
  }
  for (let i = 0; i < r; i++) B.set(Y.subarray(i * 32, i * 32 + 16), i * 16);
  for (let i = 0; i < r; i++) B.set(Y.subarray(i * 32 + 16, i * 32 + 32), (i + r) * 16);
}
function roMix(chunk, N, r) {
  const words = 32 * r;
  const V = new Uint32Array(N * words);
  const X = new Uint32Array(words);
  const Y = new Uint32Array(words);
  X.set(chunk);
  for (let i = 0; i < N; i++) {
    V.set(X, i * words);
    blockMix(X, Y, r);
  }
  for (let i = 0; i < N; i++) {
    /* Integerify：最后一块前 64 位小端 mod N（N 为 2 的幂时取低位即可） */
    const lo = X[(2 * r - 1) * 16] >>> 0;
    const hi = X[(2 * r - 1) * 16 + 1] >>> 0;
    const j = (N & (N - 1)) === 0
      ? (lo & (N - 1))
      : Number((BigInt(hi) * 4294967296n + BigInt(lo)) % BigInt(N));
    for (let k = 0; k < words; k++) X[k] ^= V[j * words + k];
    blockMix(X, Y, r);
  }
  chunk.set(X);
}
async function scryptBytes(password, salt, N, r, p, keylen) {
  const B = await pbkdf2Sha256(password, salt, p * 128 * r);
  const words = new Uint32Array(B.buffer, B.byteOffset, B.byteLength / 4);
  /* Uint32Array 视图按平台小端读；边缘运行时均为小端（x86/arm64） */
  for (let i = 0; i < p; i++) {
    const chunk = words.subarray(i * 32 * r, (i + 1) * 32 * r);
    const copy = new Uint32Array(chunk);
    roMix(copy, N, r);
    chunk.set(copy);
  }
  return pbkdf2Sha256(password, B, keylen);
}
async function hashPasswordNew(password) {
  const salt = new Uint8Array(16);
  crypto.getRandomValues(salt);
  const hash = await scryptBytes(enc.encode(password), salt,
    SCRYPT_NEW.N, SCRYPT_NEW.r, SCRYPT_NEW.p, SCRYPT_NEW.keylen);
  return "scrypt$" + SCRYPT_NEW.N + "$" + SCRYPT_NEW.r + "$" + SCRYPT_NEW.p +
    "$" + bytesToB64(salt) + "$" + bytesToB64(hash);
}

/* 解析账号里存的密码哈希，返回候选校验方案列表
   [{ N, r, p, saltCandidates:[bytes], hashBytes }]，按可能性排序 */
function passwordSchemes(acct, env) {
  const schemes = [];
  const rawHash = acct.passwordHash || acct.passHash || acct.pwdHash ||
    acct.hash || acct.password || acct.passwd ||
    (acct.auth && (acct.auth.passwordHash || acct.auth.hash)) || "";
  const rawSalt = acct.salt || acct.passwordSalt || acct.pwdSalt ||
    (acct.auth && acct.auth.salt) || "";
  const storedParams = (acct.scrypt && typeof acct.scrypt === "object") ? acct.scrypt : {};
  const defN = Number(storedParams.N || acct.scryptN || (env && env.OLD_SCRYPT_N) || 16384);
  const defR = Number(storedParams.r || acct.scryptR || (env && env.OLD_SCRYPT_R) || 8);
  const defP = Number(storedParams.p || acct.scryptP || (env && env.OLD_SCRYPT_P) || 1);

  function addScheme(N, r, p, saltStr, hashStr, saltPreferRaw) {
    if (!(N > 1) || !(r > 0) || !(p > 0)) return;
    const hashCands = stringByteCandidates(hashStr, false)
      .filter(function (b) { return b.length >= 16 && b.length <= 128; });
    if (!hashCands.length) return;
    const saltCands = saltStr
      ? stringByteCandidates(saltStr, saltPreferRaw)
      : [enc.encode(String(acct.username || "").toLowerCase()),
         enc.encode(String(acct.username || "")), new Uint8Array(0)];
    /* 哈希字节取最可能的那个（hex128->64字节 / base64->64字节优先） */
    hashCands.sort(function (a, b) {
      return Math.abs(a.length - 64) - Math.abs(b.length - 64);
    });
    schemes.push({ N: N, r: r, p: p, saltCandidates: saltCands, hashBytes: hashCands[0] });
  }

  const s = String(rawHash || "");
  let m;
  if ((m = s.match(/^scrypt\$(\d+)\$(\d+)\$(\d+)\$([^$]+)\$([^$]+)$/))) {
    addScheme(+m[1], +m[2], +m[3], m[4], m[5], false);
  } else if ((m = s.match(/^scrypt:(\d+):(\d+):(\d+):([^:]+):([^:]+)$/))) {
    addScheme(+m[1], +m[2], +m[3], m[4], m[5], false);
  } else if ((m = s.match(/^\$scrypt\$ln=(\d+),r=(\d+),p=(\d+)\$([^$]+)\$([^$]+)$/))) {
    addScheme(Math.pow(2, +m[1]), +m[2], +m[3], m[4], m[5], false);
  } else if ((m = s.match(/^([^:$]+)[:$]([^:$]+)$/)) && !rawSalt) {
    /* salt:hash 或 salt$hash（盐也可能是原文字符串，先试原文再试解码） */
    addScheme(defN, defR, defP, m[1], m[2], true);
    addScheme(defN, defR, defP, m[2], m[1], true); /* 少数实现是 hash:salt */
  } else if (s) {
    /* 哈希与盐分开存（或只有哈希）：盐原文优先（Node 传字符串盐即 utf8） */
    addScheme(defN, defR, defP, rawSalt, s, true);
  }
  return schemes;
}
async function verifyPassword(acct, password, env) {
  const schemes = passwordSchemes(acct, env);
  const pw = enc.encode(password);
  for (const sc of schemes) {
    for (const salt of sc.saltCandidates) {
      const derived = await scryptBytes(pw, salt, sc.N, sc.r, sc.p, sc.hashBytes.length);
      if (timingSafeEqualBytes(derived, sc.hashBytes)) {
        const canonical = sc.N === SCRYPT_NEW.N && sc.r === SCRYPT_NEW.r &&
          sc.p === SCRYPT_NEW.p && schemes.length === 1 &&
          /^scrypt\$\d+\$\d+\$\d+\$/.test(String(acct.passwordHash || ""));
        return { ok: true, needsUpgrade: !canonical };
      }
    }
  }
  return { ok: false, needsUpgrade: false };
}

/* ---------------- Blob 访问 ----------------
   把 Blob store 适配成下面业务代码一直用的 kv 接口
   （get/put/delete/list），业务逻辑一行不用改。
   全部强一致读写：账号/评论量小，宁可慢一点也要写完立刻读到。 */
const BLOB_STORE_NAME = "hanyu-community";
function getBlob(context) {
  try {
    const name = (context && context.env && context.env.BLOB_STORE_NAME) ||
      BLOB_STORE_NAME;
    const store = getStore({ name: name, consistency: "strong" });
    if (!store || typeof store.get !== "function" ||
        typeof store.set !== "function") return null;
    return {
      _store: store,
      get: function (key) {
        return store.get(key, { type: "text", consistency: "strong" });
      },
      put: function (key, value) { return store.set(key, value); },
      delete: function (key) { return store.delete(key); },
      list: async function (opts) {
        const res = await store.list({
          prefix: (opts && opts.prefix) || "",
          consistency: "strong",
        });
        const blobs = (res && res.blobs) || [];
        return {
          keys: blobs.map(function (b) {
            return { key: typeof b === "string" ? b : b.key };
          }),
          complete: true,
          cursor: undefined,
        };
      },
    };
  } catch (e) { return null; }
}
async function kvGetJSON(kv, key) {
  const v = await kv.get(key);
  if (v === null || v === undefined || v === "") return null;
  if (typeof v === "object") return v;
  try { return JSON.parse(v); } catch (e) { return null; }
}
async function kvPutJSON(kv, key, obj) { await kv.put(key, JSON.stringify(obj)); }
async function kvListAll(kv, prefix) {
  const keys = [];
  let cursor = undefined;
  for (let page = 0; page < 40; page++) {
    const res = await kv.list({ prefix: prefix, limit: 256, cursor: cursor });
    const list = (res && res.keys) || [];
    list.forEach(function (k) { keys.push(typeof k === "string" ? k : k.key); });
    if (!res || res.complete || !res.cursor) break;
    cursor = res.cursor;
  }
  return keys;
}
async function kvGetMany(kv, keys) {
  const out = [];
  for (let i = 0; i < keys.length; i += 24) {
    const batch = keys.slice(i, i + 24);
    const vals = await Promise.all(batch.map(function (k) { return kvGetJSON(kv, k); }));
    vals.forEach(function (v, idx) { if (v) out.push({ key: batch[idx], value: v }); });
  }
  return out;
}

/* ---------------- 种同等数据（只跑一次） ----------------
   旧库就站长一个账号、几条评论，用户说新域名里种同等数据
   即可。首次请求发现没有 meta_main 就种：
   - meta_main { maxUid:1, seedVersion:1 }（下一个注册 002）
   - 站长占位账号 linluoshui527 / UID 001，无密码预留
     （claimable:true；公开注册同 ID 一律拒绝，防抢站长，
       密码只能由 MIGRATION_SECRET 保护的 adminImport 写入；
       登录提示尚未开通）
   评论不编造，新站从空开始。已有 meta 时什么都不做，
   不会覆盖已认领/已注册的真实账号。 */
const SEED_VERSION = 1;
async function ensureSeed(kv) {
  const meta = await kvGetJSON(kv, "meta_main");
  if (meta && Number(meta.seedVersion) >= SEED_VERSION) return false;
  const existing = await loadAccount(kv, ADMIN_USERNAME);
  if (!existing) {
    await saveAccount(kv, {
      username: ADMIN_USERNAME, uid: ADMIN_UID,
      passwordHash: "", avatar: "", nickname: "", nicknameChanges: [],
      createdAt: nowMs(), source: "seed", seeded: true, claimable: true,
    });
  }
  const accounts = await allAccounts(kv);
  let maxUid = 1;
  accounts.forEach(function (a) {
    const n = parseInt(normalizeUid(a.uid), 10);
    if (n > maxUid) maxUid = n;
  });
  await kvPutJSON(kv, "meta_main", {
    maxUid: maxUid, seedVersion: SEED_VERSION, seededAt: nowMs(),
    updatedAt: nowMs(),
  });
  return true;
}

/* ---------------- 账号 ---------------- */
function publicAccount(acct) {
  return {
    username: acct.username,
    uid: isAdminName(acct.username) ? ADMIN_UID : normalizeUid(acct.uid),
    avatar: validAvatar(acct.avatar) ? acct.avatar : "",
    nickname: validNickname(acct.nickname) ? String(acct.nickname).trim() : "",
    nicknameChanges: cleanChanges(acct.nicknameChanges || acct.nicknameHistory),
    createdAt: parseTs(acct.createdAt || acct.joinedAt) || 0,
    moveRewardClaimed: !!(acct.moveReward500 && acct.moveReward500.claimedAt),
  };
}
async function loadAccount(kv, username) {
  if (!username) return null;
  return kvGetJSON(kv, acctKey(username));
}
async function saveAccount(kv, acct) {
  acct.updatedAt = nowMs();
  await kvPutJSON(kv, acctKey(acct.username), acct);
}
async function allAccounts(kv) {
  const keys = await kvListAll(kv, "acct_");
  const rows = await kvGetMany(kv, keys);
  return rows.map(function (r) { return r.value; })
    .filter(function (a) { return a && a.username; });
}
async function nextUid(kv, username) {
  if (isAdminName(username)) return ADMIN_UID;
  let max = 1; /* 001 永远留给站长，非站长最小 002 */
  const meta = await kvGetJSON(kv, "meta_main");
  if (meta && Number(meta.maxUid) > max) max = Number(meta.maxUid);
  const accounts = await allAccounts(kv);
  accounts.forEach(function (a) {
    const n = parseInt(normalizeUid(a.uid), 10);
    if (n > max) max = n;
  });
  const uid = String(max + 1).padStart(3, "0");
  await kvPutJSON(kv, "meta_main", {
    maxUid: max + 1,
    seedVersion: (meta && Number(meta.seedVersion)) || SEED_VERSION,
    updatedAt: nowMs(),
  });
  return uid;
}
async function createSession(kv, username) {
  const token = randomToken();
  const key = "sess_" + (await sha256Hex(token));
  await kvPutJSON(kv, key, {
    username: username, createdAt: nowMs(), expiresAt: nowMs() + SESSION_TTL_MS,
  });
  return token;
}
async function requireAuth(kv, data) {
  const username = String((data && data.username) || "").trim();
  const token = String((data && data.token) || "");
  if (!username || !token) return null;
  const sess = await kvGetJSON(kv, "sess_" + (await sha256Hex(token)));
  if (!sess || String(sess.username || "").toLowerCase() !== username.toLowerCase()) return null;
  if (sess.expiresAt && sess.expiresAt < nowMs()) return null;
  const acct = await loadAccount(kv, sess.username);
  return acct || null;
}
function authFail() {
  return fail("登录已过期，请重新登录。", "token_invalid", 401);
}
function requireAdmin(acct) {
  return acct && (isAdminName(acct.username) || normalizeUid(acct.uid) === ADMIN_UID);
}

/* 登录失败节流（同一边缘实例内尽力而为，不依赖存储一致性） */
const loginFails = new Map();
function loginThrottled(key) {
  const rec = loginFails.get(key);
  return !!(rec && rec.count >= 12 && nowMs() - rec.at < 10 * 60 * 1000);
}
function noteLoginFail(key) {
  const rec = loginFails.get(key) || { count: 0, at: nowMs() };
  if (nowMs() - rec.at > 10 * 60 * 1000) { rec.count = 0; rec.at = nowMs(); }
  rec.count += 1;
  loginFails.set(key, rec);
}

/* ---------------- 评论 ---------------- */
function publicComment(c) {
  return {
    _id: c._id, id: c._id, kind: "comment",
    username: c.username,
    uid: isAdminName(c.username) ? ADMIN_UID : normalizeUid(c.uid),
    nickname: validNickname(c.nickname) ? String(c.nickname).trim() : "",
    avatar: validAvatar(c.avatar) ? c.avatar : "",
    content: String(c.content || ""),
    parentId: c.parentId || c.replyTo || null,
    replyTo: c.replyTo || c.parentId || null,
    replyToUser: c.replyToUser || "",
    replyToNickname: validNickname(c.replyToNickname) ? String(c.replyToNickname).trim() : "",
    createdAt: parseTs(c.createdAt) || 0,
  };
}
async function loadComment(kv, id) {
  if (!id) return null;
  return kvGetJSON(kv, cmtKey(id));
}
async function deleteCommentAndLikes(kv, id) {
  await kv.delete(cmtKey(id));
  const likeKeys = await kvListAll(kv, "like_" + encKey(id) + "_");
  const rows = await kvGetMany(kv, likeKeys);
  await Promise.all(rows
    .filter(function (r) { return r.value && r.value.targetId === id; })
    .map(function (r) { return kv.delete(r.key); }));
}

/* ---------------- 各 action ---------------- */
async function actRegister(kv, data) {
  const username = String(data.username || "").trim();
  const password = String(data.password || "");
  if (!validAccountId(username)) {
    return fail("ID 要 5–24 位，以字母开头，可含数字、下划线或连字符。", "invalid_username");
  }
  if (password.length < 6) return fail("密码至少 6 位。", "password_short");
  if (password.length > 128) return fail("密码太长了，请控制在 128 位以内。", "password_long");
  const existing = await loadAccount(kv, username);
  if (existing && existing.claimable && !existing.passwordHash) {
    /* 预留账号（如站长 001）不能公开注册认领：谁先注册谁就成
       站长。密码只能由部署方用 MIGRATION_SECRET 走 adminImport
       写入（见 README「站长开通 001」），开通后正常登录。 */
    return fail("这个 ID 已预留，不能直接注册。站长账号请按部署说明开通后登录。",
      "seed_reserved");
  }
  if (existing) return fail("这个 ID 已经被注册了，换一个 ID，或直接登录。", "username_taken");
  const uid = await nextUid(kv, username);
  const acct = {
    username: username, uid: uid,
    passwordHash: await hashPasswordNew(password),
    avatar: "", nickname: "", nicknameChanges: [],
    createdAt: nowMs(), source: "edgeone",
  };
  await saveAccount(kv, acct);
  const token = await createSession(kv, username);
  return json(Object.assign({ ok: true, token: token }, publicAccount(acct)));
}

async function actLogin(kv, data, env, request) {
  const username = String(data.username || "").trim();
  const password = String(data.password || "");
  if (!validAccountId(username)) {
    return fail("ID 要 5–24 位，以字母开头，可含数字、下划线或连字符。", "invalid_username");
  }
  const ip = (request && request.headers && request.headers.get &&
    (request.headers.get("cf-connecting-ip") || request.headers.get("x-forwarded-for"))) || "";
  const throttleKey = username.toLowerCase() + "|" + String(ip).split(",")[0].trim();
  if (loginThrottled(throttleKey)) {
    return fail("登录失败次数太多了，请等 10 分钟再试。", "too_many_attempts", 429);
  }
  const acct = await loadAccount(kv, username);
  if (!acct) {
    return fail("这个 ID 还没注册，先注册一个吧。", "user_not_found");
  }
  if (acct.claimable && !acct.passwordHash) {
    return fail("站长账号 " + ADMIN_USERNAME + "（UID " + ADMIN_UID +
      "）已在新站预留但还没开通，请按部署说明用迁移密钥写入密码后再登录。",
      "seed_claim_required");
  }
  const verdict = await verifyPassword(acct, password, env);
  if (!verdict.ok) {
    noteLoginFail(throttleKey);
    return fail("ID 或密码不正确，请检查后再试。", "wrong_password");
  }
  loginFails.delete(throttleKey);
  if (verdict.needsUpgrade) {
    /* 旧哈希校验通过：升级成新格式存回（失败不挡登录） */
    try {
      acct.passwordHash = await hashPasswordNew(password);
      delete acct.salt; delete acct.passwordSalt; delete acct.pwdSalt;
      if (acct.password && acct.password !== acct.passwordHash) delete acct.password;
      await saveAccount(kv, acct);
    } catch (e) { /* 下次登录再升级 */ }
  }
  if (isAdminName(acct.username) && normalizeUid(acct.uid) !== ADMIN_UID) {
    acct.uid = ADMIN_UID;
    try { await saveAccount(kv, acct); } catch (e) { /* 显示层已兜底 001 */ }
  }
  const token = await createSession(kv, acct.username);
  return json(Object.assign({ ok: true, token: token }, publicAccount(acct)));
}

async function actMe(kv, data) {
  const acct = await requireAuth(kv, data);
  if (!acct) return authFail();
  return json(Object.assign({ ok: true }, publicAccount(acct)));
}

/* 搬站补偿领取串行锁：同一实例内同一账号的并发 claim 排队执行，
   免得两个请求同时读到「没领过」各发一笔（Blob 无事务，这里尽力
   而为；跨实例并发靠前端本机去重 + ack 后服务端 already 兜底）。 */
const moveRewardLocks = new Map();
function withMoveRewardLock(username, fn) {
  const key = String(username || "").toLowerCase();
  const prev = moveRewardLocks.get(key) || Promise.resolve();
  const run = prev.then(fn, fn);
  moveRewardLocks.set(key, run.then(function () {}, function () {}));
  return run;
}
function moveRewardState(acct) {
  const r = acct && acct.moveReward500;
  if (!r || typeof r !== "object" || !(Number(r.claimedAt) > 0)) return null;
  return {
    amount: Number(r.amount) > 0 ? Math.floor(Number(r.amount)) : MOVE_REWARD_AMOUNT,
    claimedAt: Number(r.claimedAt),
    ackedAt: Number(r.ackedAt) > 0 ? Number(r.ackedAt) : 0,
  };
}
/* 领取搬站补偿：登录后前端自动调用，不用手动点。
   - 没领过：记下领取标记再回 granted:true（先落标记后回包，
     回包丢了下次 claim 走 repeat，不会多发）；
   - 领过但前端还没确认到账（ackedAt=0）：回同一笔 repeat:true，
     前端按本机记录去重，记好后 ack；
   - 已确认：只回 already:true，永远不再发。 */
async function actClaimMoveReward(kv, data) {
  const acct = await requireAuth(kv, data);
  if (!acct) return authFail();
  return withMoveRewardLock(acct.username, async function () {
    const fresh = (await loadAccount(kv, acct.username)) || acct;
    const state = moveRewardState(fresh);
    if (state && state.ackedAt) {
      return json({ ok: true, granted: false, already: true,
        amount: state.amount, claimedAt: state.claimedAt });
    }
    if (state) {
      return json({ ok: true, granted: true, repeat: true,
        amount: state.amount, claimId: state.claimedAt,
        claimedAt: state.claimedAt });
    }
    const claimedAt = nowMs();
    fresh.moveReward500 = {
      amount: MOVE_REWARD_AMOUNT, claimedAt: claimedAt, ackedAt: 0,
    };
    await saveAccount(kv, fresh);
    return json({ ok: true, granted: true, repeat: false,
      amount: MOVE_REWARD_AMOUNT, claimId: claimedAt, claimedAt: claimedAt });
  });
}
/* 前端确认洛币已记进本机：确认后 claim 不再回 granted。
   没领过就 ack 不报错（acked:false），前端忽略即可。 */
async function actAckMoveReward(kv, data) {
  const acct = await requireAuth(kv, data);
  if (!acct) return authFail();
  return withMoveRewardLock(acct.username, async function () {
    const fresh = (await loadAccount(kv, acct.username)) || acct;
    const state = moveRewardState(fresh);
    if (!state) return json({ ok: true, acked: false });
    if (!state.ackedAt) {
      fresh.moveReward500 = {
        amount: state.amount, claimedAt: state.claimedAt, ackedAt: nowMs(),
      };
      await saveAccount(kv, fresh);
    }
    return json({ ok: true, acked: true, already: true,
      amount: state.amount, claimedAt: state.claimedAt });
  });
}

async function actListComments(kv, data) {
  const limit = Math.min(Math.max(Number(data.limit) || 200, 1), 500);
  const cmtKeys = await kvListAll(kv, "cmt_");
  const rows = await kvGetMany(kv, cmtKeys);
  let comments = rows.map(function (r) { return r.value; })
    .filter(function (c) { return c && c.content && c.kind !== "like"; })
    .map(publicComment)
    .sort(function (a, b) { return (b.createdAt || 0) - (a.createdAt || 0); })
    .slice(0, limit);
  /* 上传头像是 data URL 时，同一账号只在最新一条评论上带全图，
     其余留空（前端会按账号补齐），免得列表被头像撑爆 */
  const seenAvatar = {};
  comments = comments.map(function (c) {
    if (c.avatar && c.avatar.indexOf("data:") === 0) {
      if (seenAvatar[c.username]) c = Object.assign({}, c, { avatar: "" });
      else seenAvatar[c.username] = true;
    }
    return c;
  });
  const ids = {};
  comments.forEach(function (c) { ids[c._id] = true; });
  const likeKeys = await kvListAll(kv, "like_");
  const likeRows = await kvGetMany(kv, likeKeys);
  const likes = likeRows.map(function (r) { return r.value; })
    .filter(function (l) { return l && l.targetId && ids[l.targetId]; })
    .map(function (l) {
      return {
        _id: l._id || ("like-" + l.targetId + "-" + l.username),
        kind: "like", targetId: l.targetId, commentId: l.targetId,
        username: l.username, createdAt: parseTs(l.createdAt) || 0,
      };
    });
  return json({ ok: true, comments: comments, likes: likes, docs: comments.concat(likes) });
}

async function actPostComment(kv, data) {
  const acct = await requireAuth(kv, data);
  if (!acct) return authFail();
  const content = String(data.content || "").trim();
  if (!content) return fail("评论内容不能为空。", "content_empty");
  if (content.length > 500) return fail("评论太长了，请控制在 500 字以内。", "content_long");
  const parentId = data.parentId || data.replyTo || null;
  let replyToUser = "", replyToNickname = "";
  if (parentId) {
    const parent = await loadComment(kv, parentId);
    if (parent) {
      replyToUser = parent.username || "";
      replyToNickname = validNickname(parent.nickname) ? String(parent.nickname).trim() : "";
    }
  }
  const pub = publicAccount(acct);
  const comment = {
    _id: "c" + nowMs().toString(36) + randomHex(6),
    kind: "comment",
    username: acct.username, uid: pub.uid,
    nickname: pub.nickname,
    avatar: pub.avatar,
    content: content,
    parentId: parentId, replyTo: parentId,
    replyToUser: replyToUser, replyToNickname: replyToNickname,
    createdAt: nowMs(),
  };
  await kvPutJSON(kv, cmtKey(comment._id), comment);
  return json({ ok: true, comment: publicComment(comment), commentId: comment._id, uid: pub.uid });
}

async function actLikeComment(kv, data) {
  const acct = await requireAuth(kv, data);
  if (!acct) return authFail();
  const commentId = String(data.commentId || data.targetId || "");
  const target = await loadComment(kv, commentId);
  if (!target) return fail("这条评论不存在或已被删除。", "comment_not_found");
  const key = likeKey(commentId, acct.username);
  const existing = await kvGetJSON(kv, key);
  if (existing) {
    await kv.delete(key);
    return json({ ok: true, liked: false });
  }
  const like = {
    _id: "like-" + commentId + "-" + acct.username,
    kind: "like", targetId: commentId, commentId: commentId,
    username: acct.username, createdAt: nowMs(),
  };
  await kvPutJSON(kv, key, like);
  return json({ ok: true, liked: true, likeId: like._id });
}

async function actDeleteComment(kv, data) {
  const acct = await requireAuth(kv, data);
  if (!acct) return authFail();
  const commentId = String(data.commentId || data.targetId || "");
  const target = await loadComment(kv, commentId);
  if (!target) return fail("这条评论不存在或已被删除。", "comment_not_found");
  const mine = String(target.username || "").toLowerCase() === acct.username.toLowerCase();
  if (!mine && !requireAdmin(acct)) {
    return fail("只能删除自己的评论。", "forbidden", 403);
  }
  await deleteCommentAndLikes(kv, commentId);
  return json({ ok: true });
}

async function actSetAvatar(kv, data) {
  const acct = await requireAuth(kv, data);
  if (!acct) return authFail();
  const avatar = String(data.avatar || "");
  if (!validAvatar(avatar)) return fail("头像不合规，换一张试试。", "invalid_avatar");
  acct.avatar = avatar;
  await saveAccount(kv, acct);
  return json({ ok: true, avatar: avatar });
}

async function actSetNickname(kv, data) {
  const acct = await requireAuth(kv, data);
  if (!acct) return authFail();
  const nickname = String(data.nickname || "").trim();
  if (!validNickname(nickname)) {
    return fail("昵称要 1–16 个字，不能带特殊符号，也不要连续空格。", "invalid_nickname");
  }
  const current = validNickname(acct.nickname) ? String(acct.nickname).trim() : "";
  let changes = cleanChanges(acct.nicknameChanges || acct.nicknameHistory);
  if (nickname === current) {
    return json({ ok: true, nickname: nickname, nicknameChanges: changes });
  }
  if (current) {
    const recent = changes.filter(function (t) { return t > nowMs() - NICKNAME_WEEK_MS; });
    if (recent.length >= NICKNAME_MAX_CHANGES) {
      return fail("最近 7 天已经改了 2 次昵称，请等几天再改。", "nickname_limit");
    }
    changes = recent.concat([nowMs()]);
  }
  acct.nickname = nickname;
  acct.nicknameChanges = changes;
  await saveAccount(kv, acct);
  return json({ ok: true, nickname: nickname, nicknameChanges: changes });
}

async function actAdminUsers(kv, data) {
  const acct = await requireAuth(kv, data);
  if (!acct) return authFail();
  if (!requireAdmin(acct)) return fail("只有站长账号能看用户列表。", "forbidden", 403);
  const accounts = await allAccounts(kv);
  const users = accounts.map(publicAccount)
    .sort(function (a, b) {
      return (parseInt(a.uid, 10) || 9999) - (parseInt(b.uid, 10) || 9999);
    });
  return json({ ok: true, users: users });
}

async function actAdminDeleteUser(kv, data) {
  const acct = await requireAuth(kv, data);
  if (!acct) return authFail();
  if (!requireAdmin(acct)) return fail("只有站长账号能删用户。", "forbidden", 403);
  const targetName = String(data.targetUsername || data.target || "").trim();
  if (!targetName) return fail("缺少要删除的用户。", "missing_target");
  if (isAdminName(targetName)) return fail("站长账号不能删除。", "forbidden", 403);
  const target = await loadAccount(kv, targetName);
  if (!target) return fail("这个用户不存在。", "user_not_found");
  await kv.delete(acctKey(target.username));
  /* 注销他的全部登录会话；评论保留（与旧版一致，只删账号） */
  const sessKeys = await kvListAll(kv, "sess_");
  const rows = await kvGetMany(kv, sessKeys);
  await Promise.all(rows
    .filter(function (r) {
      return r.value && String(r.value.username || "").toLowerCase() ===
        target.username.toLowerCase();
    })
    .map(function (r) { return kv.delete(r.key); }));
  return json({ ok: true });
}

async function actAdminDeleteComment(kv, data) {
  const acct = await requireAuth(kv, data);
  if (!acct) return authFail();
  if (!requireAdmin(acct)) return fail("只有站长账号能删评论。", "forbidden", 403);
  const commentId = String(data.commentId || data.targetId || "");
  const target = await loadComment(kv, commentId);
  if (!target) return fail("这条评论不存在或已被删除。", "comment_not_found");
  await deleteCommentAndLikes(kv, commentId);
  return json({ ok: true });
}

/* 一次性数据迁移导入：把旧 CloudBase 导出的 accounts / comments
   原样灌进 Blob。必须带环境变量 MIGRATION_SECRET 对应的 secret，
   没设置环境变量时禁用。已存在的账号/评论默认跳过，
   overwrite:true 才覆盖。导入后请删掉 MIGRATION_SECRET。 */
async function actAdminImport(kv, data, env) {
  const secret = env && env.MIGRATION_SECRET;
  if (!secret) return fail("迁移导入未开通（未设置 MIGRATION_SECRET）。", "import_disabled", 403);
  if (!timingSafeEqualStr(String(data.secret || ""), String(secret))) {
    return fail("迁移密钥不对。", "forbidden", 403);
  }
  const overwrite = !!data.overwrite;
  const result = { accountsImported: 0, accountsSkipped: 0, commentsImported: 0, commentsSkipped: 0, likesImported: 0 };
  let maxUid = 1;

  const accounts = Array.isArray(data.accounts) ? data.accounts : [];
  for (const raw of accounts) {
    if (!raw || typeof raw !== "object") { result.accountsSkipped++; continue; }
    const username = String(raw.username || raw.id || raw.accountId || "").trim();
    if (!validAccountId(username)) { result.accountsSkipped++; continue; }
    const existing = await loadAccount(kv, username);
    if (existing && !overwrite &&
        !(existing.claimable && !existing.passwordHash)) {
      result.accountsSkipped++; continue;
    }
    const acct = Object.assign({}, raw, {
      username: username,
      uid: isAdminName(username) ? ADMIN_UID : (normalizeUid(raw.uid) || ""),
      avatar: validAvatar(raw.avatar) ? raw.avatar : "",
      nickname: validNickname(raw.nickname) ? String(raw.nickname).trim() : "",
      nicknameChanges: cleanChanges(raw.nicknameChanges || raw.nicknameHistory),
      createdAt: parseTs(raw.createdAt || raw.joinedAt) || nowMs(),
      source: "cloudbase-import",
    });
    delete acct._id; delete acct.token; delete acct.sessionToken;
    /* 受 MIGRATION_SECRET 保护的导入可直接带明文 password
       （给预留站长账号开通密码用），服务端立刻哈希，不存明文 */
    if (typeof raw.password === "string" && raw.password.length >= 6 &&
        !acct.passwordHash) {
      acct.passwordHash = await hashPasswordNew(raw.password);
    }
    delete acct.password; delete acct.claimable; delete acct.seeded;
    /* 覆盖导入不能把已领的搬站补偿标记冲掉，冲掉就会重复发 500 */
    if (existing && moveRewardState(existing) && !moveRewardState(acct)) {
      acct.moveReward500 = existing.moveReward500;
    }
    if (!acct.uid) acct.uid = await nextUid(kv, username);
    const n = parseInt(acct.uid, 10);
    if (n > maxUid) maxUid = n;
    await saveAccount(kv, acct);
    result.accountsImported++;
  }

  const comments = Array.isArray(data.comments) ? data.comments : [];
  for (const raw of comments) {
    if (!raw || typeof raw !== "object") { result.commentsSkipped++; continue; }
    if (raw.kind === "like") {
      const targetId = String(raw.targetId || raw.commentId || "");
      const liker = String(raw.username || "").trim();
      if (!targetId || !liker) { result.commentsSkipped++; continue; }
      await kvPutJSON(kv, likeKey(targetId, liker), {
        _id: raw._id || raw.id || ("like-" + targetId + "-" + liker),
        kind: "like", targetId: targetId, commentId: targetId,
        username: liker, createdAt: parseTs(raw.createdAt) || 0,
      });
      result.likesImported++;
      continue;
    }
    const id = String(raw._id || raw.id || "");
    const content = String(raw.content || "").trim();
    const author = String(raw.username || "").trim();
    if (!id || !content || !author) { result.commentsSkipped++; continue; }
    const existing = await loadComment(kv, id);
    if (existing && !overwrite) { result.commentsSkipped++; continue; }
    const comment = {
      _id: id, kind: "comment", username: author,
      uid: isAdminName(author) ? ADMIN_UID : normalizeUid(raw.uid),
      nickname: validNickname(raw.nickname) ? String(raw.nickname).trim() : "",
      avatar: validAvatar(raw.avatar) ? raw.avatar : "",
      content: content.slice(0, 500),
      parentId: raw.parentId || raw.replyTo || null,
      replyTo: raw.replyTo || raw.parentId || null,
      replyToUser: raw.replyToUser || "",
      replyToNickname: validNickname(raw.replyToNickname) ? String(raw.replyToNickname).trim() : "",
      createdAt: parseTs(raw.createdAt) || 0,
    };
    if (Array.isArray(raw.likes)) {
      for (const u of raw.likes) {
        const liker = typeof u === "string" ? u : u && u.username;
        if (liker) {
          await kvPutJSON(kv, likeKey(id, liker), {
            _id: "like-" + id + "-" + liker, kind: "like",
            targetId: id, commentId: id, username: liker, createdAt: 0,
          });
          result.likesImported++;
        }
      }
    }
    await kvPutJSON(kv, cmtKey(id), comment);
    result.commentsImported++;
  }

  const meta = await kvGetJSON(kv, "meta_main");
  const prevMax = meta && Number(meta.maxUid) ? Number(meta.maxUid) : 1;
  await kvPutJSON(kv, "meta_main", {
    maxUid: Math.max(prevMax, maxUid),
    seedVersion: (meta && Number(meta.seedVersion)) || SEED_VERSION,
    updatedAt: nowMs(),
  });
  return json(Object.assign({ ok: true }, result));
}

/* ---------------- 入口 ---------------- */
const ACTIONS = {
  register: actRegister,
  login: actLogin,
  me: actMe,
  claimMoveReward: actClaimMoveReward,
  ackMoveReward: actAckMoveReward,
  listComments: actListComments,
  postComment: actPostComment,
  likeComment: actLikeComment,
  like: actLikeComment,
  deleteComment: actDeleteComment,
  delete: actDeleteComment,
  setAvatar: actSetAvatar,
  setNickname: actSetNickname,
  adminUsers: actAdminUsers,
  adminListUsers: actAdminUsers,
  adminDeleteUser: actAdminDeleteUser,
  adminDeleteComment: actAdminDeleteComment,
  adminDelete: function (kv, data, env, request) {
    return (data.targetUsername || data.target)
      ? actAdminDeleteUser(kv, data, env, request)
      : actAdminDeleteComment(kv, data, env, request);
  },
  adminImport: actAdminImport,
};

export async function onRequest(context) {
  const request = context.request;
  if (request.method === "OPTIONS") return json({ ok: true });
  const kv = getBlob(context);
  if (!kv) {
    return fail("云端暂不可用，请稍后再试。学习功能不受影响，可以先学单词。",
      "blob_unavailable", 503);
  }
  let seeded = false;
  try { seeded = await ensureSeed(kv); } catch (e) { /* 种失败下次请求再种 */ }
  if (request.method === "GET") {
    /* 健康检查：部署后打开 /api/community 应看到 blob:true */
    return json({
      ok: true, service: "community", version: "1.24",
      blob: true, store: BLOB_STORE_NAME, seeded: seeded,
    });
  }
  if (request.method !== "POST") return fail("只支持 POST。", "method_not_allowed", 405);
  let data = {};
  try { data = await request.json(); } catch (e) {
    return fail("请求格式不对。", "bad_json", 400);
  }
  if (!data || typeof data !== "object") return fail("请求格式不对。", "bad_json", 400);
  const handler = ACTIONS[String(data.action || "")];
  if (!handler) return fail("未知操作。", "unknown_action", 400);
  try {
    return await handler(kv, data, context.env || {}, request);
  } catch (e) {
    return fail("云端出错了，请稍后再试。", "server_error", 500);
  }
}
export const onRequestPost = onRequest;
export const onRequestGet = onRequest;
