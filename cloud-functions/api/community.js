/* ============================================================
   洛水韩语 · community 薄代理（EdgeOne 云函数版，2026-12-17）
   部署位置：cloud-functions/api/community.js -> /api/community
   只做转发：POST body 原样转到 CloudBase community 云函数的
   HTTP 地址，原样回传状态与 JSON；不再碰 EdgeOne Blob。
   地址不变，网页 / iPhone / 已装 App 全部无感。

   配置（EdgeOne Makers 项目环境变量）：
     CLOUDBASE_COMMUNITY_URL = CloudBase HTTP 访问地址
       例：https://hanyu-danci-d6gyhj9enc6a4bd3e-1560526818
           .ap-shanghai.app.tcloudbase.com/community
       （以控制台 HTTP 访问服务里给 community 配的路由为准）
   未配置时返回 503 cloudbase_unavailable，前端如实提示云端
   不可用，学习功能不受影响。回滚：把本文件换回旧 Blob 版
   重新部署即可（旧版在 v1.31 整站 zip 里）。
   ============================================================ */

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

export async function onRequest(context) {
  const request = context.request;
  if (request.method === "OPTIONS") return json({ ok: true });
  const target = context.env && context.env.CLOUDBASE_COMMUNITY_URL;
  if (!target) {
    return json({
      ok: false,
      error: "云端暂不可用，请稍后再试。学习功能不受影响，可以先学单词。",
      code: "cloudbase_unavailable",
    }, 503);
  }
  try {
    const init = {
      method: request.method,
      headers: { "Content-Type": "application/json" },
    };
    if (request.method === "POST") init.body = await request.text();
    const upstream = await fetch(target, init);
    const text = await upstream.text();
    return new Response(text, {
      status: upstream.status,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
      },
    });
  } catch (e) {
    return json({
      ok: false,
      error: "云端出错了，请稍后再试。",
      code: "server_error",
    }, 500);
  }
}
export const onRequestPost = onRequest;
export const onRequestGet = onRequest;
