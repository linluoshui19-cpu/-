/* 安卓 APK 原生桥代理（v1.21 起拆为独立文件 assets/native-bridge.js，
   仍须在 CloudBase SDK 之前加载，index.html 里排在最前） */
/* 安卓 APK 云端请求原生桥代理（必须在 CloudBase SDK 之前执行，
   SDK 加载时会捕获当时的 window.fetch，callFunction / 数据库请求
   则走 XMLHttpRequest，两条路都要代理）：
   APK 里页面是 file:// 本地文件，云端网关按安全域名白名单放行，
   file:// 来源的匿名登录会被 403。APK 壳注入 window.NativeHttp
   原生桥后，云端相关域名的 fetch 与 XMLHttpRequest 改走原生网络
   （不带 file:// 来源），响应再包装成标准 Response / XHR 常用接口
   给 SDK；请求头（含 SDK 加的 x-device-id 等）与响应头原样透传。
   没有原生桥（iPhone 网页版 / 浏览器）时完全走原 fetch / 原 XHR，
   行为不变；桥是否可用在每次请求时现查，壳晚注入也能生效。
   桥协议：NativeHttp.request(id, method, url, headersJson, bodyString)，
   完成后壳回调 window.__nativeHttpDone(id, status, headersJson, bodyString)；
   status 为 HTTP 状态码，网络失败时为 0。 */
(function () {
  if ((!window.fetch && !window.XMLHttpRequest) ||
      window.__nativeHttpProxyInstalled) return;
  window.__nativeHttpProxyInstalled = true;
  var originalFetch = window.fetch;
  var pending = {};
  var seq = 0;
  /* 云端相关域名：网关、托管、静态 SDK，以及匿名登录 / 云函数 /
     数据库实际走的 tcb-api.tencentcloudapi.com（SDK 内拼的 auth 与
     CLOUD_API 端点都在这个域名下，漏掉它匿名登录还是会被拦） */
  var CLOUD_HOST_RE = /(^|\.)(cloudbase\.net|tcloudbase\.com|tcloudbaseapp\.com|tcloudbasegateway\.com|tcloudbasegateway\.woa\.com|tcb-api\.tencentcloudapi\.com)$/i;

  function bridge() {
    var b = window.NativeHttp;
    return b && typeof b.request === "function" ? b : null;
  }
  function resolveCloudUrl(rawUrl) {
    if (!rawUrl) return null;
    var url = String(rawUrl);
    if (url.indexOf("//") === 0) url = "https:" + url;
    var parsed;
    try { parsed = new URL(url, window.location.href); } catch (e) { return null; }
    if (!CLOUD_HOST_RE.test(parsed.hostname || "")) return null;
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      /* file:// 页面里协议相对地址会被解析成 file://host，云端一律 https */
      parsed.protocol = "https:";
    }
    return parsed.href;
  }
  function headersToObject(headers) {
    var out = {};
    if (!headers) return out;
    if (typeof headers.forEach === "function" && typeof headers.get === "function") {
      headers.forEach(function (value, key) { out[key] = value; });
      return out;
    }
    if (Object.prototype.toString.call(headers) === "[object Array]") {
      headers.forEach(function (pair) {
        if (pair && pair.length >= 2) out[String(pair[0])] = String(pair[1]);
      });
      return out;
    }
    Object.keys(headers).forEach(function (key) {
      var value = headers[key];
      if (value !== undefined && value !== null) out[key] = String(value);
    });
    return out;
  }
  function hasHeader(headers, name) {
    var lower = name.toLowerCase();
    return Object.keys(headers).some(function (k) { return k.toLowerCase() === lower; });
  }
  function abortError(signal) {
    if (signal && signal.reason) return signal.reason;
    var err = new Error("The operation was aborted");
    err.name = "AbortError";
    return err;
  }
  /* body 转字符串：转不了的（FormData 等）返回 null，交回原 fetch */
  function bodyToString(body) {
    if (body === undefined || body === null) return Promise.resolve("");
    if (typeof body === "string") return Promise.resolve(body);
    if (typeof URLSearchParams !== "undefined" && body instanceof URLSearchParams) {
      return Promise.resolve(body.toString());
    }
    if (typeof Blob !== "undefined" && body instanceof Blob && typeof body.text === "function") {
      return body.text();
    }
    if (typeof ArrayBuffer !== "undefined" &&
        (body instanceof ArrayBuffer ||
         (typeof ArrayBuffer.isView === "function" && ArrayBuffer.isView(body)))) {
      var bytes = body instanceof ArrayBuffer
        ? new Uint8Array(body)
        : new Uint8Array(body.buffer, body.byteOffset, body.byteLength);
      return Promise.resolve(new TextDecoder("utf-8").decode(bytes));
    }
    return null;
  }
  /* 桥回的 headersJson 解析成 [[name, value], ...]，fetch 与 XHR 共用 */
  function parseResponseHeaderList(headersJson) {
    var list = [];
    if (!headersJson) return list;
    var parsed = headersJson;
    if (typeof headersJson === "string") {
      try { parsed = JSON.parse(headersJson); } catch (e) { return list; }
    }
    if (Object.prototype.toString.call(parsed) === "[object Array]") {
      parsed.forEach(function (pair) {
        if (pair && pair.length >= 2) list.push([String(pair[0]), String(pair[1])]);
        else if (pair && pair.name) {
          list.push([String(pair.name), String(pair.value == null ? "" : pair.value)]);
        }
      });
    } else if (parsed && typeof parsed === "object") {
      Object.keys(parsed).forEach(function (key) {
        var value = parsed[key];
        if (Object.prototype.toString.call(value) === "[object Array]") {
          value.forEach(function (v) { list.push([key, String(v)]); });
        } else if (value !== undefined && value !== null) {
          list.push([key, String(value)]);
        }
      });
    }
    return list;
  }
  function parseResponseHeaders(headersJson) {
    var headers = new Headers();
    try {
      parseResponseHeaderList(headersJson).forEach(function (pair) {
        headers.append(pair[0], pair[1]);
      });
    } catch (e) { /* 个别响应头不被 Headers 接受时忽略，不挡响应本身 */ }
    return headers;
  }
  window.__nativeHttpDone = function (id, status, headersJson, bodyString) {
    var entry = pending[id];
    if (!entry) return;
    delete pending[id];
    entry.done(status, headersJson, bodyString);
  };
  function nativeFetch(url, method, headers, body, signal) {
    return new Promise(function (resolve, reject) {
      if (signal && signal.aborted) { reject(abortError(signal)); return; }
      var id = "nh" + (++seq) + "_" + Date.now().toString(36);
      var settled = false;
      /* 原生桥万一不回调，不能让注册按钮一直转：超时按网络失败报错，
         上层已有的重试 / 错误码提示会接住 */
      var timer = setTimeout(function () {
        finish(function () { reject(new TypeError("Failed to fetch: native bridge timeout")); });
      }, 45000);
      function finish(fn) {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        if (signal && typeof signal.removeEventListener === "function") {
          signal.removeEventListener("abort", onAbort);
        }
        fn();
      }
      function onAbort() { finish(function () { reject(abortError(signal)); }); }
      if (signal && typeof signal.addEventListener === "function") {
        signal.addEventListener("abort", onAbort);
      }
      pending[id] = {
        done: function (status, headersJson, bodyString) {
          finish(function () {
            var code = Number(status) || 0;
            var text = bodyString === undefined || bodyString === null ? "" : String(bodyString);
            if (code < 200 || code > 599) {
              /* 0 / 无效状态码 = 网络层失败，按 fetch 语义抛 TypeError */
              reject(new TypeError("Failed to fetch (native status " + code + ")" +
                (text ? ": " + text.slice(0, 120) : "")));
              return;
            }
            var response;
            try {
              response = new Response(
                code === 204 || code === 205 || code === 304 ? null : text,
                { status: code, headers: parseResponseHeaders(headersJson) });
            } catch (e) { reject(e); return; }
            try { Object.defineProperty(response, "url", { value: url }); } catch (e) {}
            resolve(response);
          });
        }
      };
      try {
        bridge().request(id, method, url, JSON.stringify(headers), body);
      } catch (e) {
        delete pending[id];
        finish(function () {
          reject(new TypeError("Failed to fetch: " + ((e && e.message) || e)));
        });
      }
    });
  }
  if (window.fetch) window.fetch = function (input, init) {
    if (!bridge()) return originalFetch.apply(window, arguments);
    var isRequest = input && typeof input === "object" &&
      typeof input.url === "string" && typeof input.method === "string";
    var rawUrl = isRequest ? input.url
      : (input && typeof input.href === "string" ? input.href : String(input));
    var url = resolveCloudUrl(rawUrl);
    if (!url) return originalFetch.apply(window, arguments);
    init = init || {};
    var method = String(init.method || (isRequest ? input.method : "GET") || "GET").toUpperCase();
    var headers = headersToObject(
      init.headers !== undefined ? init.headers : (isRequest ? input.headers : undefined));
    var signal = init.signal || (isRequest ? input.signal : undefined);
    var bodyPromise;
    if (init.body !== undefined && init.body !== null) {
      bodyPromise = bodyToString(init.body);
      if (!bodyPromise) return originalFetch.apply(window, arguments);
      if (typeof URLSearchParams !== "undefined" && init.body instanceof URLSearchParams &&
          !hasHeader(headers, "content-type")) {
        headers["Content-Type"] = "application/x-www-form-urlencoded;charset=UTF-8";
      }
    } else if (isRequest && method !== "GET" && method !== "HEAD" &&
               typeof input.clone === "function") {
      bodyPromise = input.clone().text();
    } else {
      bodyPromise = Promise.resolve("");
    }
    return bodyPromise.then(function (body) {
      return nativeFetch(url, method, headers,
        method === "GET" || method === "HEAD" ? "" : body, signal);
    });
  };

  /* ---------- XMLHttpRequest 原生桥代理 ----------
     SDK 的 callFunction / 数据库走 XHR（new XMLHttpRequest、open、
     setRequestHeader、onreadystatechange 看 readyState 4、
     getAllResponseHeaders、status、responseText、abort、timeout、
     upload 进度监听）。这里换一个模拟常用接口的 XHR：send 时现查
     原生桥，云端域名且 body 能转字符串的走桥，其余（无桥、非云端、
     FormData / document 等桥传不了的）原样委托给真 XHR 并转发
     属性与事件，行为与原来一致。 */
  if (window.XMLHttpRequest) {
    var OriginalXHR = window.XMLHttpRequest;
    var STATUS_TEXT = {
      200: "OK", 201: "Created", 202: "Accepted", 204: "No Content",
      301: "Moved Permanently", 302: "Found", 304: "Not Modified",
      400: "Bad Request", 401: "Unauthorized", 403: "Forbidden",
      404: "Not Found", 409: "Conflict", 429: "Too Many Requests",
      500: "Internal Server Error", 502: "Bad Gateway",
      503: "Service Unavailable", 504: "Gateway Timeout"
    };
    function invalidState(message) {
      var err = new Error(message);
      err.name = "InvalidStateError";
      return err;
    }
    function makeEventTarget(owner) {
      var target = { _listeners: {} };
      target.addEventListener = function (type, fn, options) {
        if (typeof fn !== "function") return;
        var list = target._listeners[type] || (target._listeners[type] = []);
        list.push({ fn: fn, once: !!(options && options.once) });
      };
      target.removeEventListener = function (type, fn) {
        var list = target._listeners[type];
        if (!list) return;
        target._listeners[type] = list.filter(function (item) { return item.fn !== fn; });
      };
      target._fire = function (type) {
        var event = { type: type, target: owner || target, currentTarget: owner || target };
        var list = (target._listeners[type] || []).slice();
        list.forEach(function (item) {
          if (item.once) target.removeEventListener(type, item.fn);
          try { item.fn.call(owner || target, event); }
          catch (e) { if (window.console) console.error(e); }
        });
        var handler = (owner || target)["on" + type];
        if (typeof handler === "function") {
          try { handler.call(owner || target, event); }
          catch (e) { if (window.console) console.error(e); }
        }
      };
      return target;
    }

    function NativeHttpXHR() {
      var events = makeEventTarget(this);
      this._listeners = events._listeners;
      this.addEventListener = events.addEventListener;
      this.removeEventListener = events.removeEventListener;
      this._fire = events._fire;
      this.upload = makeEventTarget(null);
      this.readyState = 0;
      this.status = 0;
      this.statusText = "";
      this.responseText = "";
      this.response = "";
      this.responseType = "";
      this.responseURL = "";
      this.withCredentials = false;
      this.onreadystatechange = null;
      this.onload = null;
      this.onerror = null;
      this.ontimeout = null;
      this.onabort = null;
      this.onloadstart = null;
      this.onloadend = null;
      this.onprogress = null;
      this._resetRequest();
      /* timeout 可能在 send 之后才改（原生允许），改了就按新值重计时 */
      this._timeoutValue = 0;
      var self = this;
      Object.defineProperty(this, "timeout", {
        get: function () { return self._timeoutValue; },
        set: function (value) {
          self._timeoutValue = Number(value) || 0;
          if (self._real) {
            try { self._real.timeout = self._timeoutValue; } catch (e) {}
          } else if (self._sent && !self._settled && self._timer) {
            self._clearTimer();
            var userTimeout = self._timeoutValue;
            self._timer = setTimeout(function () {
              self._finishFromBridge(userTimeout > 0 ? "timeout" : "error", 0, null, "");
            }, userTimeout > 0 ? userTimeout : 45000);
          }
        }
      });
    }
    NativeHttpXHR.prototype._resetRequest = function () {
      this._method = "";
      this._rawUrl = "";
      this._cloudUrl = null;
      this._async = true;
      this._headers = {};
      this._responseHeaderList = null;
      this._sent = false;
      this._settled = false;
      this._abortedPreSend = false;
      this._pendingId = null;
      this._timer = null;
      this._real = null;
      this._overrideMimeType = null;
    };
    NativeHttpXHR.prototype.dispatchEvent = function (event) {
      if (event && event.type) this._fire(event.type);
      return true;
    };
    NativeHttpXHR.prototype.open = function (method, url, async) {
      this._resetRequest();
      this._method = String(method || "GET").toUpperCase();
      this._rawUrl = String(url == null ? "" : url);
      this._cloudUrl = resolveCloudUrl(this._rawUrl);
      this._async = async === undefined ? true : !!async;
      this.readyState = 1;
      this.status = 0;
      this.statusText = "";
      this.responseText = "";
      this.response = "";
      this.responseURL = "";
      this._fire("readystatechange");
    };
    NativeHttpXHR.prototype.setRequestHeader = function (name, value) {
      if ((this.readyState !== 1 || this._sent) && !this._abortedPreSend) {
        throw invalidState("setRequestHeader: request not opened");
      }
      var key = String(name);
      var existing = null;
      Object.keys(this._headers).forEach(function (k) {
        if (k.toLowerCase() === key.toLowerCase()) existing = k;
      });
      if (existing) this._headers[existing] += ", " + String(value);
      else this._headers[key] = String(value);
    };
    NativeHttpXHR.prototype.overrideMimeType = function (mime) {
      this._overrideMimeType = String(mime || "");
      if (this._real && this._real.overrideMimeType) {
        try { this._real.overrideMimeType(this._overrideMimeType); } catch (e) {}
      }
    };
    NativeHttpXHR.prototype.getResponseHeader = function (name) {
      if (this._real) return this._real.getResponseHeader(name);
      if (!this._responseHeaderList) return null;
      var lower = String(name).toLowerCase();
      var values = [];
      this._responseHeaderList.forEach(function (pair) {
        if (pair[0].toLowerCase() === lower) values.push(pair[1]);
      });
      return values.length ? values.join(", ") : null;
    };
    NativeHttpXHR.prototype.getAllResponseHeaders = function () {
      if (this._real) return this._real.getAllResponseHeaders();
      if (!this._responseHeaderList) return "";
      return this._responseHeaderList.map(function (pair) {
        return pair[0].toLowerCase() + ": " + pair[1];
      }).join("\r\n") + (this._responseHeaderList.length ? "\r\n" : "");
    };
    NativeHttpXHR.prototype._clearTimer = function () {
      if (this._timer) { clearTimeout(this._timer); this._timer = null; }
    };
    /* 桥路径的终局：先 readyState 4 + readystatechange，再 load/error/
       timeout/abort，最后 loadend，与原生 XHR 的事件顺序一致 */
    NativeHttpXHR.prototype._finishFromBridge = function (kind, status, headersJson, bodyString) {
      if (this._settled) return;
      this._settled = true;
      this._clearTimer();
      if (this._pendingId) { delete pending[this._pendingId]; this._pendingId = null; }
      var code = Number(status) || 0;
      if (kind === "load" && code >= 200 && code <= 599) {
        var text = bodyString === undefined || bodyString === null ? "" : String(bodyString);
        this.status = code;
        this.statusText = STATUS_TEXT[code] || "";
        this._responseHeaderList = parseResponseHeaderList(headersJson);
        this.responseURL = this._cloudUrl || this._rawUrl;
        this.responseText = text;
        if (this.responseType === "json") {
          try { this.response = text ? JSON.parse(text) : null; }
          catch (e) { this.response = null; }
        } else if (this.responseType === "blob" && typeof Blob !== "undefined") {
          this.response = new Blob([text],
            { type: this.getResponseHeader("content-type") || "" });
        } else if (this.responseType === "arraybuffer" &&
                   typeof TextEncoder !== "undefined") {
          this.response = new TextEncoder("utf-8").encode(text).buffer;
        } else {
          this.response = text;
        }
        this.readyState = 2;
        this._fire("readystatechange");
        this.readyState = 3;
        this._fire("readystatechange");
        this.readyState = 4;
        this._fire("readystatechange");
        this._fire("load");
        this._fire("loadend");
        return;
      }
      /* 网络失败 / 超时 / 中止：status 0、空响应 */
      this.status = 0;
      this.statusText = "";
      this.responseText = "";
      this.response = this.responseType === "json" ? null : "";
      this.readyState = 4;
      this._fire("readystatechange");
      this._fire(kind === "load" ? "error" : kind);
      this._fire("loadend");
      if (kind === "abort") this.readyState = 0;
    };
    NativeHttpXHR.prototype.abort = function () {
      if (this._real) { this._real.abort(); return; }
      if (this._sent && !this._settled) {
        this._finishFromBridge("abort", 0, null, "");
      } else if (this.readyState === 1 && !this._sent) {
        /* SDK 可能在 send 前因 signal 已中止先 abort、随后仍 send：
           记下标记，send 时按中止收尾，不让它真的发出去 */
        this._abortedPreSend = true;
        this.readyState = 0;
      }
    };
    /* 无桥 / 非云端 / 桥传不了时委托真 XHR：回放 open 之后攒下的
       设置，属性与事件实时同步回本对象，SDK 读到的与原来一致 */
    NativeHttpXHR.prototype._sendViaRealXHR = function (body) {
      var self = this;
      var real = new OriginalXHR();
      this._real = real;
      real.open(this._method, this._rawUrl, this._async);
      try { real.timeout = this.timeout || 0; } catch (e) {}
      try { real.withCredentials = !!this.withCredentials; } catch (e) {}
      if (this.responseType) {
        try { real.responseType = this.responseType; } catch (e) {}
      }
      if (this._overrideMimeType && real.overrideMimeType) {
        try { real.overrideMimeType(this._overrideMimeType); } catch (e) {}
      }
      Object.keys(this._headers).forEach(function (key) {
        real.setRequestHeader(key, self._headers[key]);
      });
      if (real.upload) {
        Object.keys(this.upload._listeners).forEach(function (type) {
          self.upload._listeners[type].forEach(function (item) {
            real.upload.addEventListener(type, item.fn);
          });
        });
        ["loadstart", "progress", "abort", "error", "load", "timeout", "loadend"]
          .forEach(function (type) {
            var handler = self.upload["on" + type];
            if (typeof handler === "function") real.upload["on" + type] = handler;
          });
      }
      ["readystatechange", "loadstart", "progress", "abort", "error",
       "load", "timeout", "loadend"].forEach(function (type) {
        real.addEventListener(type, function () {
          self.readyState = real.readyState;
          self.status = real.status;
          self.statusText = real.statusText;
          try { self.responseText = real.responseText; } catch (e) {}
          try { self.response = real.response; } catch (e) {}
          try { self.responseURL = real.responseURL || ""; } catch (e) {}
          if (type === "load" || type === "error" || type === "timeout" ||
              type === "abort" || type === "loadend") self._settled = true;
          self._fire(type);
        });
      });
      real.send(body === undefined ? null : body);
    };
    NativeHttpXHR.prototype.send = function (body) {
      var self = this;
      if (this._abortedPreSend) {
        this._sent = true;
        setTimeout(function () { self._finishFromBridge("abort", 0, null, ""); }, 0);
        return;
      }
      if (this.readyState !== 1 || this._sent) {
        throw invalidState("send: request not opened");
      }
      this._sent = true;
      var bodyPromise = bodyToString(body);
      var useBridge = !!(bridge() && this._cloudUrl && this._async &&
        bodyPromise && this.responseType !== "document");
      if (!useBridge) { this._sendViaRealXHR(body); return; }
      /* 与原生一致的默认 Content-Type（SDK 通常自己带，这里兜底） */
      if (!hasHeader(this._headers, "content-type")) {
        if (typeof URLSearchParams !== "undefined" && body instanceof URLSearchParams) {
          this._headers["Content-Type"] = "application/x-www-form-urlencoded;charset=UTF-8";
        } else if (typeof Blob !== "undefined" && body instanceof Blob && body.type) {
          this._headers["Content-Type"] = body.type;
        } else if (typeof body === "string") {
          this._headers["Content-Type"] = "text/plain;charset=UTF-8";
        }
      }
      this._fire("loadstart");
      /* timeout 为 0 表示不设限，但桥不回调时不能无限挂着：
         与 fetch 代理一致，45 秒按网络失败收尾，上层重试会接住 */
      var userTimeout = Number(this.timeout) || 0;
      this._timer = setTimeout(function () {
        self._finishFromBridge(userTimeout > 0 ? "timeout" : "error", 0, null, "");
      }, userTimeout > 0 ? userTimeout : 45000);
      bodyPromise.then(function (bodyText) {
        if (self._settled) return;
        var id = "nh" + (++seq) + "_" + Date.now().toString(36);
        self._pendingId = id;
        pending[id] = {
          done: function (status, headersJson, bodyString) {
            self._finishFromBridge("load", status, headersJson, bodyString);
          }
        };
        try {
          bridge().request(id, self._method, self._cloudUrl,
            JSON.stringify(self._headers),
            self._method === "GET" || self._method === "HEAD" ? "" : bodyText);
        } catch (e) {
          self._finishFromBridge("error", 0, null, "");
        }
      }, function () {
        self._finishFromBridge("error", 0, null, "");
      });
    };
    NativeHttpXHR.UNSENT = 0;
    NativeHttpXHR.OPENED = 1;
    NativeHttpXHR.HEADERS_RECEIVED = 2;
    NativeHttpXHR.LOADING = 3;
    NativeHttpXHR.DONE = 4;
    NativeHttpXHR.prototype.UNSENT = 0;
    NativeHttpXHR.prototype.OPENED = 1;
    NativeHttpXHR.prototype.HEADERS_RECEIVED = 2;
    NativeHttpXHR.prototype.LOADING = 3;
    NativeHttpXHR.prototype.DONE = 4;
    window.XMLHttpRequest = NativeHttpXHR;
    window.__nativeHttpXhrProxyInstalled = true;
  }
})();
