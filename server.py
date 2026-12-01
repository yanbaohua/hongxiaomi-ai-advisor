#!/usr/bin/env python3
"""
虹小蜜 · 零依赖本地开发与大模型代理服务
- 托管 app/ 静态前端文件
- 提供 /api/chat 流式转发接口（自动读取本地 .env 中的 DEEPSEEK_API_KEY / LLM_API_KEY）
- 提供 /api/health 状态检查接口
用法：python3 server.py [端口，默认 8080]
"""

import http.server
import json
import os
import socketserver
import sys
import urllib.error
import urllib.request
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent
APP_DIR = ROOT_DIR / "app"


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

    def do_GET(self):
        if self.path == "/api/health":
            self._send_json(200, {
                "ok": True,
                "proxyReady": bool(get_server_api_key()),
                "baseUrl": DEFAULT_BASE_URL,
                "defaultModel": DEFAULT_MODEL
            })
            return
        if self.path == "/" or self.path == "":
            self.path = "/index.html"
        super().do_GET()

    def do_POST(self):
        if self.path != "/api/chat":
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


class ThreadingHTTPServer(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True


def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8080
    server = ThreadingHTTPServer(("0.0.0.0", port), HXMHandler)
    key_state = "已就绪（读取自 .env / 环境变量）" if get_server_api_key() else "未在 .env 中设置（可在网页 AI 设置中直接填 Key）"
    print("=" * 56)
    print(f"  虹小蜜本地服务已启动：http://localhost:{port}/demo.html")
    print(f"  入口页预览地址：      http://localhost:{port}/index.html")
    print(f"  服务端 API Key 状态： {key_state}")
    print("=" * 56)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n服务已停止。")


if __name__ == "__main__":
    main()
