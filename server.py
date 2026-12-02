#!/usr/bin/env python3
"""
虹小蜜 · 零依赖本地开发与大模型代理服务
- 托管 app/ 静态前端文件
- 提供 /api/chat 流式转发接口（自动读取本地 .env 中的 DEEPSEEK_API_KEY / LLM_API_KEY）
- 提供 /api/users 本地用户注册与管理员统计接口（数据保存在 data/users.local.json）
- 提供 /api/health 状态检查接口
用法：python3 server.py [端口，默认 8080]
"""

import datetime
import hmac
import http.server
import json
import os
import re
import socketserver
import sys
import threading
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent
APP_DIR = ROOT_DIR / "app"
LOCAL_USERS_FILE = ROOT_DIR / "data" / "users.local.json"
USERS_LOCK = threading.Lock()
PHONE_RE = re.compile(r"^1[3-9]\d{9}$")


def load_dotenv():
    """轻量读取项目根目录 .env 文件（不依赖 python-dotenv）"""
    env_file = ROOT_DIR / ".env"
    if not env_file.exists():
        return
    for raw in env_file.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        k = k.strip()
        v = v.strip().strip('"').strip("'")
        if k and k not in os.environ:
            os.environ[k] = v


load_dotenv()

DEFAULT_BASE_URL = os.environ.get("LLM_BASE_URL", "https://api.deepseek.com").rstrip("/")
DEFAULT_MODEL = os.environ.get("LLM_MODEL", "deepseek-chat")


def get_server_api_key():
    return os.environ.get("DEEPSEEK_API_KEY") or os.environ.get("LLM_API_KEY") or ""


def get_admin_token():
    return (os.environ.get("HXM_ADMIN_TOKEN") or "").strip()


def read_local_users():
    if not LOCAL_USERS_FILE.exists():
        return {}
    try:
        return json.loads(LOCAL_USERS_FILE.read_text(encoding="utf-8"))
    except Exception:
        return {}


def write_local_users(data):
    LOCAL_USERS_FILE.parent.mkdir(parents=True, exist_ok=True)
    LOCAL_USERS_FILE.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")


def detect_device(ua):
    s = ua or ""
    if "MicroMessenger" in s:
        return "微信 (iOS)" if ("iPhone" in s or "iPad" in s) else "微信 (Android)"
    if "iPhone" in s or "iPad" in s:
        return "手机 (iOS)"
    if "Android" in s:
        return "手机 (Android)"
    if "Mac OS X" in s or "Macintosh" in s:
        return "电脑 (macOS)"
    if "Windows" in s:
        return "电脑 (Windows)"
    return "其他设备"


def to_cn_date_key(iso_str):
    try:
        dt = datetime.datetime.fromisoformat(iso_str.replace("Z", "+00:00"))
        cn = dt + datetime.timedelta(hours=8)
        return cn.strftime("%Y-%m-%d")
    except Exception:
        return ""


class HXMHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(APP_DIR), **kwargs)

    def log_message(self, fmt, *args):
        sys.stdout.write(f"[HXM] {self.address_string()} - {fmt % args}\n")
        sys.stdout.flush()

    def _send_json(self, code, payload):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _check_admin(self):
        expected = get_admin_token()
        if not expected:
            return False, 503, "本地尚未在 .env 中配置 HXM_ADMIN_TOKEN"
        provided = (self.headers.get("x-admin-token") or "").strip()
        if not provided or not hmac.compare_digest(provided, expected):
            return False, 401, "管理员口令不正确"
        return True, 200, ""

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path == "/api/health":
            self._send_json(200, {
                "ok": True,
                "proxyReady": bool(get_server_api_key()),
                "baseUrl": DEFAULT_BASE_URL,
                "defaultModel": DEFAULT_MODEL
            })
            return
        if parsed.path == "/api/users":
            ok, code, err = self._check_admin()
            if not ok:
                self._send_json(code, {"error": err})
                return
            with USERS_LOCK:
                records = list(read_local_users().values())
            records.sort(key=lambda r: r.get("lastActiveAt", ""), reverse=True)
            now_iso = datetime.datetime.now(datetime.timezone.utc).isoformat().replace("+00:00", "Z")
            today_key = to_cn_date_key(now_iso)
            summary = {
                "totalUsers": len(records),
                "todayNewUsers": sum(1 for r in records if to_cn_date_key(r.get("registeredAt", "")) == today_key),
                "todayActiveUsers": sum(1 for r in records if to_cn_date_key(r.get("lastActiveAt", "")) == today_key),
                "totalLogins": sum(r.get("loginCount", 0) for r in records),
                "totalStrategies": sum(r.get("strategyCount", 0) for r in records),
                "totalCoaches": sum(r.get("coachCount", 0) for r in records),
                "generatedAt": now_iso
            }
            self._send_json(200, {"ok": True, "summary": summary, "users": records})
            return
        if parsed.path == "/" or parsed.path == "":
            self.path = "/demo.html"
        super().do_GET()

    def do_DELETE(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path != "/api/users":
            self._send_json(404, {"error": "Not found"})
            return
        ok, code, err = self._check_admin()
        if not ok:
            self._send_json(code, {"error": err})
            return
        qs = urllib.parse.parse_qs(parsed.query)
        phone = (qs.get("phone") or [""])[0].strip()
        if not PHONE_RE.match(phone):
            self._send_json(400, {"error": "缺少有效手机号参数"})
            return
        with USERS_LOCK:
            users = read_local_users()
            users.pop(phone, None)
            write_local_users(users)
        self._send_json(200, {"ok": True, "deleted": phone})

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path == "/api/users":
            self._handle_users_post()
            return
        if parsed.path != "/api/chat":
            self._send_json(404, {"error": "Not found"})
            return

        length = int(self.headers.get("Content-Length", "0"))
        raw_body = self.rfile.read(length)
        try:
            req_data = json.loads(raw_body.decode("utf-8"))
        except Exception:
            self._send_json(400, {"error": "无效的 JSON 请求体"})
            return

        api_key = req_data.pop("_apiKey", "").strip() or get_server_api_key()
        base_url = (req_data.pop("_baseUrl", "").strip() or DEFAULT_BASE_URL).rstrip("/")
        if not api_key:
            self._send_json(400, {
                "error": "未配置 API Key：请在项目根目录 .env 中设置 DEEPSEEK_API_KEY，或在页面「AI 引擎设置」中填入 Key。"
            })
            return

        endpoint = base_url if base_url.endswith("/chat/completions") else f"{base_url}/chat/completions"
        if not req_data.get("model"):
            req_data["model"] = DEFAULT_MODEL

        stream = bool(req_data.get("stream", True))
        payload = json.dumps(req_data, ensure_ascii=False).encode("utf-8")
        upstream_req = urllib.request.Request(
            endpoint,
            data=payload,
            method="POST",
            headers={
                "Content-Type": "application/json",
                "Authorization": f"Bearer {api_key}",
                "Accept": "text/event-stream" if stream else "application/json"
            }
        )

        try:
            with urllib.request.urlopen(upstream_req, timeout=90) as resp:
                if stream:
                    self.send_response(200)
                    self.send_header("Content-Type", "text/event-stream; charset=utf-8")
                    self.send_header("Cache-Control", "no-cache")
                    self.send_header("Connection", "close")
                    self.end_headers()
                    while True:
                        chunk = resp.read(512)
                        if not chunk:
                            break
                        self.wfile.write(chunk)
                        self.wfile.flush()
                else:
                    data = resp.read()
                    self.send_response(200)
                    self.send_header("Content-Type", "application/json; charset=utf-8")
                    self.send_header("Content-Length", str(len(data)))
                    self.end_headers()
                    self.wfile.write(data)
        except urllib.error.HTTPError as e:
            err_body = e.read().decode("utf-8", errors="ignore")
            self._send_json(e.code, {"error": f"上游模型接口报错 ({e.code})", "detail": err_body[:500]})
        except Exception as e:
            self._send_json(502, {"error": f"连接大模型服务失败：{e}"})

    def _handle_users_post(self):
        length = int(self.headers.get("Content-Length", "0"))
        raw_body = self.rfile.read(length)
        try:
            body = json.loads(raw_body.decode("utf-8"))
        except Exception:
            self._send_json(400, {"error": "无效的 JSON 请求体"})
            return

        phone = str(body.get("phone") or "").strip()
        if not PHONE_RE.match(phone):
            self._send_json(400, {"error": "请输入有效的11位中国大陆手机号"})
            return

        action = body.get("action") if body.get("action") in ("register", "strategy", "coach") else "register"
        matchup = str(body.get("matchup") or "").strip()[:80]
        detail = str(body.get("detail") or "").strip()[:80]
        now = datetime.datetime.now(datetime.timezone.utc).isoformat().replace("+00:00", "Z")
        action_labels = {
            "register": "手机号登录/注册",
            "strategy": "生成竞品策略",
            "coach": "AI 顾客陪练"
        }

        with USERS_LOCK:
            users = read_local_users()
            existing = users.get(phone)
            is_new = existing is None
            prev_events = (existing or {}).get("recentEvents") or []
            record = {
                "phone": phone,
                "registeredAt": (existing or {}).get("registeredAt") or now,
                "lastActiveAt": now,
                "loginCount": ((existing or {}).get("loginCount") or 0) + (1 if action == "register" else 0),
                "strategyCount": ((existing or {}).get("strategyCount") or 0) + (1 if action == "strategy" else 0),
                "coachCount": ((existing or {}).get("coachCount") or 0) + (1 if action == "coach" else 0),
                "lastAction": action_labels[action],
                "lastMatchup": matchup or (existing or {}).get("lastMatchup") or "",
                "device": detect_device(self.headers.get("User-Agent")),
                "city": "本地预览",
                "recentEvents": [{
                    "at": now,
                    "action": action,
                    "label": action_labels[action],
                    "detail": detail or matchup
                }, *prev_events][:12]
            }
            users[phone] = record
            write_local_users(users)

        self._send_json(200, {
            "ok": True,
            "isNew": is_new,
            "user": {
                "maskedPhone": f"{phone[:3]}****{phone[7:]}",
                "registeredAt": record["registeredAt"],
                "loginCount": record["loginCount"]
            }
        })


class ThreadingHTTPServer(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True


def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8080
    server = ThreadingHTTPServer(("0.0.0.0", port), HXMHandler)
    key_state = "已就绪（读取自 .env / 环境变量）" if get_server_api_key() else "未在 .env 中设置（可在网页 AI 设置中直接填 Key）"
    print("=" * 56)
    print(f"  虹小蜜本地服务已启动：http://localhost:{port}/demo.html")
    print(f"  管理员使用看板：      http://localhost:{port}/admin.html")
    print(f"  服务端 API Key 状态： {key_state}")
    print("=" * 56)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n服务已停止。")


if __name__ == "__main__":
    main()
