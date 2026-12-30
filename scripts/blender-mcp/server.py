"""
Real Blender 5.0.1 MCP TCP JSON-RPC server (ahujasid/blender-mcp wire protocol).

Listens on 127.0.0.1:<BLENDER_MCP_PORT> (default 9876), executes queued MCP
commands on Blender's main UI thread via `bpy.app.timers`, captures the live
Xvfb framebuffer directly into an ffmpeg pipe, and composites a crisp custom
multiplayer AI cursor (`chatGPT 6.3 astra`), click ripples, and live Sculpt
Mode dual X-symmetry brush overlays.
"""

from __future__ import annotations

import ctypes
import ctypes.util
import io
import json
import os
import queue
import socket
import subprocess
import threading
import traceback
from contextlib import redirect_stdout

import bpy
import numpy as np
from PIL import Image, ImageDraw, ImageFont


PORT = int(os.environ.get("BLENDER_MCP_PORT", "9876"))
DISPLAY_NAME = os.environ.get("DISPLAY", ":94").encode("utf-8")
RAW_VIDEO_OUT = os.environ.get("BLENDER_RAW_VIDEO", "/tmp/blender-mcp-raw.mkv")
WIDTH = int(os.environ.get("BLENDER_CAPTURE_WIDTH", "1280"))
HEIGHT = int(os.environ.get("BLENDER_CAPTURE_HEIGHT", "720"))
FPS = int(os.environ.get("BLENDER_CAPTURE_FPS", "20"))

CURSOR_LABEL = os.environ.get("BLENDER_CURSOR_LABEL", "chatGPT 6.3 astra")
FONT_CANDIDATES = [
    "/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
]


def _load_badge_font(size: int = 13) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    for path in FONT_CANDIDATES:
        if os.path.exists(path):
            try:
                return ImageFont.truetype(path, size)
            except Exception:
                pass
    return ImageFont.load_default()


class X11ScreenGrabber:
    """Captures the live Xvfb framebuffer directly to an ffmpeg pipe with crisp AI cursor overlays."""

    class _XImage(ctypes.Structure):
        _fields_ = [
            ("width", ctypes.c_int),
            ("height", ctypes.c_int),
            ("xoffset", ctypes.c_int),
            ("format", ctypes.c_int),
            ("data", ctypes.c_void_p),
            ("byte_order", ctypes.c_int),
            ("bitmap_unit", ctypes.c_int),
            ("bitmap_bit_order", ctypes.c_int),
            ("bitmap_pad", ctypes.c_int),
            ("depth", ctypes.c_int),
            ("bytes_per_line", ctypes.c_int),
            ("bits_per_pixel", ctypes.c_int),
            ("red_mask", ctypes.c_ulong),
            ("green_mask", ctypes.c_ulong),
            ("blue_mask", ctypes.c_ulong),
        ]

    def __init__(self, display_name: bytes, width: int, height: int, fps: int, out_path: str):
        self.width = width
        self.height = height
        self.fps = fps
        self.out_path = out_path
        self.frame_count = 0
        self.badge_font = _load_badge_font(13)

        x11_path = ctypes.util.find_library("X11")
        self.x11 = ctypes.CDLL(x11_path)

        self.x11.XOpenDisplay.argtypes = [ctypes.c_char_p]
        self.x11.XOpenDisplay.restype = ctypes.c_void_p
        self.x11.XDefaultRootWindow.argtypes = [ctypes.c_void_p]
        self.x11.XDefaultRootWindow.restype = ctypes.c_ulong
        self.x11.XGetImage.argtypes = [
            ctypes.c_void_p,
            ctypes.c_ulong,
            ctypes.c_int,
            ctypes.c_int,
            ctypes.c_uint,
            ctypes.c_uint,
            ctypes.c_ulong,
            ctypes.c_int,
        ]
        self.x11.XGetImage.restype = ctypes.POINTER(self._XImage)
        self.x11.XDestroyImage.argtypes = [ctypes.POINTER(self._XImage)]
        self.x11.XDestroyImage.restype = ctypes.c_int
        self.x11.XWarpPointer.argtypes = [
            ctypes.c_void_p,
            ctypes.c_ulong,
            ctypes.c_ulong,
            ctypes.c_int,
            ctypes.c_int,
            ctypes.c_uint,
            ctypes.c_uint,
            ctypes.c_int,
            ctypes.c_int,
        ]
        self.x11.XWarpPointer.restype = ctypes.c_int
        self.x11.XFlush.argtypes = [ctypes.c_void_p]
        self.x11.XFlush.restype = ctypes.c_int

        self.dpy = self.x11.XOpenDisplay(display_name)
        if not self.dpy:
            raise RuntimeError(f"Could not open X11 display {display_name!r}")
        self.root = self.x11.XDefaultRootWindow(self.dpy)
        self.ffmpeg = None

    def start_recording(self) -> None:
        if self.ffmpeg is not None:
            return
        self.ffmpeg = subprocess.Popen(
            [
                "ffmpeg",
                "-nostdin",
                "-y",
                "-f",
                "rawvideo",
                "-pix_fmt",
                "rgb24",
                "-s",
                f"{self.width}x{self.height}",
                "-r",
                str(self.fps),
                "-i",
                "-",
                "-c:v",
                "libx264",
                "-preset",
                "ultrafast",
                "-crf",
                "10",
                "-pix_fmt",
                "yuv444p",
                self.out_path,
            ],
            stdin=subprocess.PIPE,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )

    def move_cursor(self, x: int, y: int) -> None:
        self.x11.XWarpPointer(self.dpy, 0, self.root, 0, 0, 0, 0, int(x), int(y))
        self.x11.XFlush(self.dpy)

    def _draw_overlay(
        self,
        rgb: np.ndarray,
        cx: float,
        cy: float,
        label: str | None,
        click: dict | None,
        brush: dict | None,
    ) -> np.ndarray:
        base = Image.fromarray(rgb, mode="RGB").convert("RGBA")
        ov = Image.new("RGBA", (self.width, self.height), (0, 0, 0, 0))
        d = ImageDraw.Draw(ov, "RGBA")

        # 1. Sculpt Mode brush stroke trails + dual X-symmetry brush rings
        if brush:
            rgb_col = tuple(brush.get("color", [56, 189, 248]))
            r_px = float(brush.get("radius_px", 30))
            active = bool(brush.get("active", False))

            for trail_key, alpha_scale in [("trail", 1.0), ("mirror_trail", 0.72)]:
                pts = brush.get(trail_key) or []
                n = len(pts)
                if n >= 2:
                    for i in range(n - 1):
                        frac = (i + 1) / n
                        a = int(165 * (frac**1.4) * alpha_scale)
                        w = max(2, int(round(3 + 4 * frac)))
                        p0 = (float(pts[i][0]), float(pts[i][1]))
                        p1 = (float(pts[i + 1][0]), float(pts[i + 1][1]))
                        d.line([p0, p1], fill=(*rgb_col, a), width=w)

            # Primary brush ring at (cx, cy) with subtle dark contrast halo so it pops on warm clay
            fill_a = 42 if active else 16
            ring_a = 248 if active else 165
            d.ellipse(
                [cx - r_px - 1, cy - r_px - 1, cx + r_px + 1, cy + r_px + 1],
                outline=(0, 0, 0, 105 if active else 55),
                width=4,
            )
            d.ellipse(
                [cx - r_px, cy - r_px, cx + r_px, cy + r_px],
                fill=(*rgb_col, fill_a),
                outline=(*rgb_col, ring_a),
                width=3 if active else 2,
            )
            if active:
                ri = r_px * 0.34
                d.ellipse(
                    [cx - ri, cy - ri, cx + ri, cy + ri],
                    outline=(255, 255, 255, 190),
                    width=1,
                )
            d.ellipse([cx - 2.5, cy - 2.5, cx + 2.5, cy + 2.5], fill=(255, 255, 255, 245))

            # Live X-symmetry mirrored brush ring on opposite side of face
            mpos = brush.get("mirror_pos")
            if mpos is not None:
                mx, my = float(mpos[0]), float(mpos[1])
                d.ellipse(
                    [mx - r_px - 1, my - r_px - 1, mx + r_px + 1, my + r_px + 1],
                    outline=(0, 0, 0, 85 if active else 45),
                    width=3,
                )
                d.ellipse(
                    [mx - r_px, my - r_px, mx + r_px, my + r_px],
                    fill=(*rgb_col, 28 if active else 12),
                    outline=(*rgb_col, 220 if active else 135),
                    width=3 if active else 2,
                )
                d.ellipse([mx - 2.5, my - 2.5, mx + 2.5, my + 2.5], fill=(255, 255, 255, 235))

        # 2. Click feedback ripple ring
        if click:
            kx, ky = float(click["x"]), float(click["y"])
            prog = max(0.0, min(1.0, float(click.get("progress", 0.0))))
            rad = 6.0 + 22.0 * prog
            alpha = int(230 * (1.0 - prog) ** 1.3)
            if alpha > 4:
                d.ellipse(
                    [kx - rad, ky - rad, kx + rad, ky + rad],
                    fill=(255, 90, 31, int(alpha * 0.25)) if prog < 0.3 else None,
                    outline=(255, 90, 31, alpha),
                    width=3 if prog < 0.45 else 2,
                )

        # 3. Custom multiplayer AI pointer arrow (Figma-style signal orange + white stroke)
        arrow_pts = [
            (cx, cy),
            (cx, cy + 20.5),
            (cx + 5.2, cy + 15.8),
            (cx + 9.2, cy + 23.8),
            (cx + 12.2, cy + 22.3),
            (cx + 8.1, cy + 14.4),
            (cx + 15.0, cy + 14.4),
        ]
        shadow_pts = [(x + 1.8, y + 2.4) for (x, y) in arrow_pts]
        d.polygon(shadow_pts, fill=(0, 0, 0, 135))
        d.polygon(arrow_pts, fill=(255, 90, 31, 255), outline=(255, 255, 255, 255))
        d.line(arrow_pts + [arrow_pts[0]], fill=(255, 255, 255, 255), width=2, joint="curve")
        d.polygon(arrow_pts, fill=(255, 90, 31, 255))

        # 4. Sleek floating agent pill badge ("chatGPT 6.3 astra")
        #    When sculpting, auto-anchor away from face center (x=515) so facial features stay unobstructed!
        if label:
            bbox = d.textbbox((0, 0), label, font=self.badge_font)
            tw = bbox[2] - bbox[0]
            th = bbox[3] - bbox[1]
            pad_x = 10
            dot_space = 13
            pill_w = pad_x * 2 + dot_space + tw
            pill_h = max(24, th + 10)

            if brush and cx < 520:
                px = cx - pill_w - 22
                py = cy + 18
            else:
                px = cx + (24 if brush else 15)
                py = cy + (18 if brush else 16)
            if px < 10:
                px = cx + 22
            if px + pill_w > self.width - 10:
                px = cx - pill_w - 10
            if py + pill_h > self.height - 10:
                py = cy - pill_h - 10

            # Soft drop shadow
            d.rounded_rectangle(
                [px + 2, py + 3, px + pill_w + 2, py + pill_h + 3],
                radius=pill_h / 2,
                fill=(0, 0, 0, 125),
            )
            # Dark capsule with signal-orange border
            border_col = (56, 189, 248, 240) if (brush and brush.get("active")) else (255, 90, 31, 245)
            d.rounded_rectangle(
                [px, py, px + pill_w, py + pill_h],
                radius=pill_h / 2,
                fill=(18, 19, 24, 240),
                outline=border_col,
                width=2,
            )
            # Live indicator dot
            dot_x = px + pad_x + 3
            dot_y = py + pill_h / 2
            dot_col = (56, 189, 248, 255) if (brush and brush.get("active")) else (34, 197, 94, 255)
            d.ellipse([dot_x - 3.5, dot_y - 3.5, dot_x + 3.5, dot_y + 3.5], fill=dot_col)
            # Crisp bold agent name
            tx = px + pad_x + dot_space
            ty = py + (pill_h - th) / 2 - bbox[1]
            d.text((tx, ty), label, font=self.badge_font, fill=(246, 245, 240, 255))

        composited = Image.alpha_composite(base, ov).convert("RGB")
        return np.asarray(composited, dtype=np.uint8)

    def grab_frame(
        self,
        cursor_x: float | None = None,
        cursor_y: float | None = None,
        draw_cursor: bool = True,
        cursor_label: str | None = CURSOR_LABEL,
        click: dict | None = None,
        brush: dict | None = None,
    ) -> int:
        if self.ffmpeg is None:
            self.start_recording()

        img_ptr = self.x11.XGetImage(
            self.dpy, self.root, 0, 0, self.width, self.height, 0xFFFFFFFF, 2
        )
        if not img_ptr:
            raise RuntimeError("XGetImage failed")
        try:
            img = img_ptr.contents
            buf_size = img.bytes_per_line * img.height
            raw = ctypes.string_at(img.data, buf_size)
            arr = np.frombuffer(raw, dtype=np.uint8).reshape(
                (img.height, img.bytes_per_line // 4, 4)
            )
            rgb = arr[:, : self.width, [2, 1, 0]].copy()
        finally:
            self.x11.XDestroyImage(img_ptr)

        if draw_cursor and cursor_x is not None and cursor_y is not None:
            rgb = self._draw_overlay(rgb, float(cursor_x), float(cursor_y), cursor_label, click, brush)

        self.ffmpeg.stdin.write(rgb.tobytes())
        self.frame_count += 1
        return self.frame_count

    def close(self) -> None:
        if self.ffmpeg is not None:
            try:
                self.ffmpeg.stdin.close()
                self.ffmpeg.wait(timeout=15)
            except Exception:
                pass
            self.ffmpeg = None


class BlenderMCPServer:
    def __init__(self, port: int):
        self.port = port
        self.req_queue: queue.Queue[tuple[dict, queue.Queue]] = queue.Queue()
        self.exec_namespace: dict = {"bpy": bpy, "np": np}
        self.grabber = X11ScreenGrabber(DISPLAY_NAME, WIDTH, HEIGHT, FPS, RAW_VIDEO_OUT)
        self.running = True
        self._should_quit = False
        self.server_sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        self.server_sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
        self.server_sock.bind(("127.0.0.1", port))
        self.server_sock.listen(4)
        self.server_sock.settimeout(0.5)
        self.thread = threading.Thread(target=self._accept_loop, daemon=True)
        self.thread.start()
        print(f"BLENDER_MCP_READY port={port}", flush=True)

    def _accept_loop(self) -> None:
        while self.running:
            try:
                conn, _addr = self.server_sock.accept()
            except socket.timeout:
                continue
            except OSError:
                break
            threading.Thread(target=self._handle_client, args=(conn,), daemon=True).start()

    def _handle_client(self, conn: socket.socket) -> None:
        with conn:
            buf = b""
            while self.running:
                try:
                    chunk = conn.recv(65536)
                except OSError:
                    break
                if not chunk:
                    break
                buf += chunk
                while b"\n" in buf:
                    line, buf = buf.split(b"\n", 1)
                    line = line.strip()
                    if not line:
                        continue
                    try:
                        req = json.loads(line.decode("utf-8"))
                    except Exception as exc:
                        resp = {"status": "error", "message": f"Invalid JSON: {exc}"}
                    else:
                        reply_q: queue.Queue = queue.Queue(maxsize=1)
                        self.req_queue.put((req, reply_q))
                        resp = reply_q.get()
                    try:
                        conn.sendall((json.dumps(resp) + "\n").encode("utf-8"))
                    except OSError:
                        return

    def _dispatch(self, req: dict) -> dict:
        cmd_type = req.get("type")
        params = req.get("params") or {}

        if cmd_type == "get_scene_info":
            objs = [
                {
                    "name": o.name,
                    "type": o.type,
                    "location": list(o.location),
                    "verts": len(o.data.vertices) if o.type == "MESH" else 0,
                    "faces": len(o.data.polygons) if o.type == "MESH" else 0,
                }
                for o in bpy.data.objects
            ]
            space = next(
                (a.spaces.active for a in bpy.context.screen.areas if a.type == "VIEW_3D"), None
            )
            return {
                "status": "success",
                "result": {
                    "blender_version": bpy.app.version_string,
                    "workspace": bpy.context.workspace.name,
                    "shading": space.shading.type if space else None,
                    "object_count": len(objs),
                    "objects": objs,
                },
            }

        if cmd_type == "execute_code":
            code = params.get("code", "")
            stdout_buf = io.StringIO()
            try:
                with redirect_stdout(stdout_buf):
                    exec(code, self.exec_namespace)
                return {
                    "status": "success",
                    "result": {"executed": True, "stdout": stdout_buf.getvalue()},
                }
            except Exception as exc:
                return {
                    "status": "error",
                    "message": str(exc),
                    "traceback": traceback.format_exc(),
                }

        if cmd_type == "start_recording":
            self.grabber.start_recording()
            return {"status": "success", "result": {"recording": True}}

        if cmd_type == "grab_frame":
            cx = params.get("cursor_x")
            cy = params.get("cursor_y")
            warp_x = params.get("warp_x", cx)
            warp_y = params.get("warp_y", cy)
            if warp_x is not None and warp_y is not None:
                self.grabber.move_cursor(int(warp_x), int(warp_y))
            redraws = int(params.get("redraws", 1))
            if redraws > 0:
                bpy.ops.wm.redraw_timer(type="DRAW_WIN_SWAP", iterations=redraws)
            frame_idx = self.grabber.grab_frame(
                cursor_x=cx,
                cursor_y=cy,
                draw_cursor=bool(params.get("draw_cursor", True)),
                cursor_label=params.get("cursor_label", CURSOR_LABEL),
                click=params.get("click"),
                brush=params.get("brush"),
            )
            return {"status": "success", "result": {"frame": frame_idx}}

        if cmd_type == "quit":
            self.grabber.close()
            self.running = False
            self._should_quit = True
            try:
                self.server_sock.close()
            except OSError:
                pass
            return {"status": "success", "result": {"frames": self.grabber.frame_count}}

        return {"status": "error", "message": f"Unknown MCP command type: {cmd_type}"}

    def tick(self) -> float | None:
        for _ in range(8):
            try:
                req, reply_q = self.req_queue.get_nowait()
            except queue.Empty:
                break
            resp = self._dispatch(req)
            reply_q.put(resp)
            if self._should_quit:
                bpy.ops.wm.quit_blender()
                return None
        return 0.01


def main() -> None:
    bpy.context.preferences.view.show_splash = False
    if hasattr(bpy.context.preferences.view, "show_tooltips"):
        bpy.context.preferences.view.show_tooltips = False
    server = BlenderMCPServer(PORT)
    bpy.app.timers.register(server.tick, first_interval=0.2)


if __name__ == "__main__":
    main()
