"""Single-turn iFlytek calls from the Windows workbench."""
import base64
from email.utils import formatdate
import hmac
import json
import os
from pathlib import Path
import re
import subprocess
from urllib.parse import urlencode, urlsplit
from uuid import uuid4

IMAGE = "wss://spark-api.cn-huabei-1.xf-yun.com/v2.1/image"
AUDIO = "wss://tokens.xf-yun.com/omni/v1/realtime"
MAAS = "https://maas-api.cn-huabei-1.xf-yun.com/v2"


def credentials(args, saved):
    url = args["base_url"]
    model = args.get("model", "")
    if url == IMAGE and args["kind"] == "vision" and model in ("imagev3", "general"):
        app, key, secret = (args.get(k, "").strip() for k in ("app_id", "key", "secret"))
        if not (app or key or secret) and saved.get("base_url") == IMAGE:
            return dict(saved, model=model)
        if not re.fullmatch(r"[a-zA-Z0-9]{1,8}", app):
            raise ValueError("请填写星火图片理解应用的 APPID，最长 8 位")
        if not re.fullmatch(r"[a-zA-Z0-9_-]{1,256}", key) or not re.fullmatch(r"[!-~]{1,256}", secret):
            raise ValueError("请同时填写图片理解应用的 APIKey 和 APISecret")
        return dict(base_url=IMAGE, model=model, app_id=app, key=key, secret=secret)
    if url == AUDIO and args["kind"] == "voice" and model == "spark-audio":
        key = args.get("key", "").strip() or (saved["key"] if saved.get("base_url") == AUDIO else "")
        if not re.fullmatch(r"[!-~]{1,4096}", key):
            raise ValueError("请填写 Spark-Audio 服务的 APIKey")
        return dict(base_url=AUDIO, model=model, key=key)
    raise ValueError("请选择对应的讯飞官方服务与模型版本")


def _b64(data):
    return base64.b64encode(data).decode("ascii")


def _image_url(config):
    host, path = urlsplit(IMAGE).netloc, urlsplit(IMAGE).path
    date = formatdate(usegmt=True)
    source = f"host: {host}\ndate: {date}\nGET {path} HTTP/1.1"
    signature = _b64(hmac.digest(config["secret"].encode(), source.encode(), "sha256"))
    auth = (f'api_key="{config["key"]}", algorithm="hmac-sha256", '
            f'headers="host date request-line", signature="{signature}"')
    return IMAGE + "?" + urlencode(dict(authorization=_b64(auth.encode()), date=date, host=host))


def _exchange(url, frames, bearer=""):
    if os.name != "nt":
        raise ValueError("讯飞原生连接需在 Windows 工作台运行")
    shell = Path(os.environ["SystemRoot"])/"System32/WindowsPowerShell/v1.0/powershell.exe"
    script = Path(__file__).with_name("windows_xfyun.ps1").read_text(encoding="utf-8")
    # Neither the signed URL nor the bearer token belongs in a command line or log.
    header = dict(url=url, bearer=bearer)
    payload = "\n".join(json.dumps(part, separators=(",", ":")) for part in [header, *frames])
    try:
        result = subprocess.run([str(shell), "-NoProfile", "-NonInteractive", "-Command", script],
                                input=payload.encode("ascii"), capture_output=True, timeout=35,
                                creationflags=subprocess.CREATE_NO_WINDOW)
    except (OSError, subprocess.SubprocessError):
        raise ValueError("连接讯飞超时，请检查网络和 Windows PowerShell") from None
    if result.returncode:
        hint = {41: "讯飞鉴权失败，请检查凭证、服务权限和电脑时间",
                42: "讯飞响应中断或过长，请重试",
                43: "讯飞连接超时，请检查网络后重试"}
        raise ValueError(hint.get(result.returncode, "无法连接讯飞，请检查网络、服务权限和对应的凭证"))
    return [json.loads(base64.b64decode(line, validate=True)) for line in result.stdout.splitlines()]


def _vision(config, image, prompt):
    if len(image) > 4 * 1024 * 1024:
        raise ValueError("星火图片理解支持 4 MiB 以内的图片")
    message = [dict(role="user", content_type="image", content=_b64(image)),
               dict(role="user", content_type="text", content=prompt)]
    request = dict(header=dict(app_id=config["app_id"]),
                   parameter=dict(chat=dict(domain=config["model"], temperature=0.1, max_tokens=1024)),
                   payload=dict(message=dict(text=message)))
    parts = []
    for reply in _exchange(_image_url(config), [request]):
        code = reply["header"]["code"]
        if type(code) is not int or code:
            number = str(code) if type(code) is int else "未知"
            raise ValueError(f"讯飞图片理解错误 {number}，请核对开通的版本、额度和图片规格")
        choices = reply["payload"]["choices"]
        parts.extend(item["content"] for item in choices["text"])
        if choices["status"] == 2:
            return "".join(parts)


def _audio(config, pcm, prompt):
    def event(name, **values):
        return dict(type="input_audio_buffer." + name, event_id=uuid4().hex, **values)

    frames = [event("append", text=prompt)]
    if pcm:
        frames.extend(event("append", audio=_b64(pcm[i:i+32000])) for i in range(0, len(pcm), 32000))
    frames.append(event("commit"))
    text = None
    for reply in _exchange(AUDIO, frames, config["key"]):
        if reply["type"] == "error":
            raise ValueError("讯飞语音请求失败，请核对 Spark-Audio 服务授权、额度和输入内容")
        if reply["type"] == "response.text.done":
            text = reply["text"]
        if reply["type"] == "response.done" and reply["response"]["status"] == "completed":
            return text


def call(config, data, prompt):
    try:
        text = (_vision if config["base_url"] == IMAGE else _audio)(config, data, prompt)
    except (KeyError, TypeError, IndexError, AttributeError, json.JSONDecodeError, UnicodeError, RecursionError):
        raise ValueError("讯飞返回格式异常，请检查所开通的服务") from None
    if not isinstance(text, str) or not text.strip():
        raise ValueError("讯飞未返回完整文本，请重试")
    if any(config.get(name) and config[name] in text for name in ("secret", "key")):
        raise ValueError("模型返回了敏感内容，已隐藏")
    return text.strip()[:4000]
