"""Local, video-only RTSP preview for the optical workbench."""
import base64
from collections import deque
from contextlib import contextmanager
from datetime import datetime, timezone
import ipaddress
import json
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
import threading
import time
import uuid

from .models import sha256_bytes

FIRST_FRAME = 14
STALL = 6.5
MAX_FRAME = 2 * 1024 * 1024
HIDDEN = getattr(subprocess, "CREATE_NO_WINDOW", 0)


def address(text):
    if not isinstance(text, str):
        raise ValueError("请填写松果的局域网 IPv4 地址")
    ip = ipaddress.IPv4Address(text)
    if not any(ip in ipaddress.IPv4Network(net) for net in ("10.0.0.0/8","172.16.0.0/12","192.168.0.0/16")):
        raise ValueError("仅支持松果的局域网 IPv4 地址")
    return str(ip)


def jpeg_frames(pipe):
    data = bytearray()
    while chunk := pipe.read1(65536):
        data.extend(chunk)
        while True:
            end = data.find(b"\xff\xd9")
            if end == -1:
                if len(data) > MAX_FRAME:
                    raise ValueError("松果视频帧过大")
                break
            if not data.startswith(b"\xff\xd8") or end+2 > MAX_FRAME:
                raise ValueError("无法解析松果视频帧")
            yield bytes(data[:end+2])
            del data[:end+2]


def decode(host):
    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        raise ValueError("找不到 FFmpeg，请检查本机安装和 PATH")
    cmd = [ffmpeg, "-nostdin", "-hide_banner", "-loglevel", "error",
           "-rtsp_transport", "tcp", "-allowed_media_types", "video",
           "-protocol_whitelist", "tcp,rtp,rtsp", "-timeout", "6500000",
           "-analyzeduration", "400000", "-probesize", "160000",
           "-i", f"rtsp://{address(host)}:8554/live", "-map", "0:v:0", "-an",
           "-vf", "fps=15,scale=w='min(1280,iw)':h=-2",
           "-c:v", "mjpeg", "-q:v", "5", "-f", "image2pipe", "pipe:1"]
    with subprocess.Popen(cmd, stdin=subprocess.DEVNULL, stdout=subprocess.PIPE,
                          stderr=subprocess.DEVNULL, creationflags=HIDDEN) as proc:
        done = threading.Event()
        deadline = time.monotonic() + FIRST_FRAME

        def watchdog():
            while not done.wait(.25):
                if time.monotonic() >= deadline:
                    proc.kill()
                    break

        thread = threading.Thread(target=watchdog, daemon=True)
        thread.start()
        try:
            for jpeg in jpeg_frames(proc.stdout):
                deadline = time.monotonic() + STALL
                yield jpeg
        finally:
            done.set()
            thread.join()
            if proc.poll() is None:
                proc.kill()


def local_ocr(path):
    """Only process the saved frame. No network fallback and no audio."""
    powershell = Path(os.environ["SystemRoot"]) / "System32/WindowsPowerShell/v1.0/powershell.exe"
    script = Path(__file__).with_name("windows_ocr.ps1").read_text(encoding="utf-8")
    result = subprocess.run([str(powershell), "-NoProfile", "-NonInteractive", "-Command", script],
                            env=dict(os.environ, LABREPLAY_OCR_IMAGE=str(path.resolve())),
                            stdin=subprocess.DEVNULL, capture_output=True, timeout=10,
                            creationflags=HIDDEN, check=True)
    return json.loads(result.stdout)


class Preview:
    def __init__(self, host):
        self.host = address(host)
        self.slots = threading.BoundedSemaphore(3)
        self.lock = threading.Lock()
        self.frames = deque(maxlen=40)

    def stream(self):
        if not self.slots.acquire(blocking=False):
            raise ValueError("预览已达 3 路，请先关闭其他窗口")
        session = object()
        frames = decode(self.host)
        try:
            for data in frames:
                token = uuid.uuid4().hex
                stamp = datetime.now(timezone.utc).isoformat()
                with self.lock:
                    self.frames.append((session,token,time.monotonic(),stamp,data))
                yield {"frame":token, "jpeg":base64.b64encode(data).decode("ascii")}
        finally:
            frames.close()
            self.slots.release()
            # Let the capture POST and closing the video arrive in either order.
            timer = threading.Timer(2.5, self.clear, args=(session,))
            timer.daemon = True
            timer.start()

    def clear(self, session):
        with self.lock:
            self.frames = deque((row for row in self.frames if row[0] is not session), maxlen=40)

    @contextmanager
    def snapshot(self, token, root):
        with self.lock:
            entry = next((row for row in self.frames if row[1] == token), None)
            if not entry or time.monotonic()-entry[2] > 2:
                raise ValueError("当前帧已过期，请重新连接并抓拍")
            self.frames.remove(entry)
        _, _, _, stamp, data = entry
        with tempfile.TemporaryDirectory(dir=root) as folder:
            path = Path(folder) / "frame.jpg"
            path.write_bytes(data)
            photo = dict(local_path=str(path), photo_id=token, saved_at=stamp, sha256=sha256_bytes(data))
            try:
                result = local_ocr(path)
                photo.update(ocr_engine="Windows.Media.Ocr", ocr_text=result["text"], ocr_lines=result["lines"])
                note = "本机同图识别" if result["text"].strip() else "未读到文字，请人工核对原图"
            except (OSError, subprocess.SubprocessError, ValueError, KeyError, TypeError):
                note = "本机 OCR 不可用，请人工核对原图"
            yield photo, note
