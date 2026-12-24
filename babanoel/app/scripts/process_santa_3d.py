"""Studio-grade cutout processor for all 3 3D Santa portraits.

1. Strict exterior-only BFS flood fill protects all dark velvet sleeves, gloves,
   shadows, tea glass, pomegranate, and metallic coffee mug.
2. Second-pass soft feathering dissolves the thin dark warm-black rim halo around
   the hat/fur/snow WITHOUT ever crossing into opaque subject pixels.
3. For Iranian Santa, softly fades the static dark JPEG smoke smudge above the
   tea glass so the live animated CSS tea steam looks pristine.
"""

from collections import deque
import os
import struct
import subprocess
import zlib


INPUT_OUTPUT_MAP = [
    ("src/assets/images/santa_character_hero_1798135930477.jpg", "src/assets/images/santa_kind_v3.png", False),
    ("src/assets/images/santa_iranian_1798136333981.jpg", "src/assets/images/santa_iranian_v3.png", True),
    ("src/assets/images/santa_grumpy_1798136336187.jpg", "src/assets/images/santa_grumpy_v3.png", False),
]


def write_png(path: str, w: int, h: int, rgba: bytearray) -> None:
    def chunk(tag: bytes, data: bytes) -> bytes:
        crc = zlib.crc32(tag + data) & 0xFFFFFFFF
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", crc)

    raw_rows = bytearray()
    stride = w * 4
    for y in range(h):
        raw_rows.append(0)
        start = y * stride
        raw_rows.extend(rgba[start : start + stride])

    ihdr = struct.pack(">IIBBBBB", w, h, 8, 6, 0, 0, 0)
    idat = zlib.compress(bytes(raw_rows), 6)

    with open(path, "wb") as f:
        f.write(b"\x89PNG\r\n\x1a\n")
        f.write(chunk(b"IHDR", ihdr))
        f.write(chunk(b"IDAT", idat))
        f.write(chunk(b"IEND", b""))


def process_one(src_path: str, dst_path: str, is_iranian: bool) -> None:
    info = subprocess.check_output(["identify", "-format", "%w %h", src_path]).decode().split()
    w, h = int(info[0]), int(info[1])
    raw_rgb = subprocess.check_output(["convert", src_path, "-depth", "8", "rgb:-"])

    total = w * h
    bg = bytearray(total)
    queue: deque[int] = deque()

    def is_exterior_bg(idx: int) -> bool:
        p = idx * 3
        r = raw_rgb[p]
        g = raw_rgb[p + 1]
        b = raw_rgb[p + 2]
        x = idx % w
        y = idx // w
        hi = r if r >= g and r >= b else (g if g >= b else b)
        lo = r if r <= g and r <= b else (g if g <= b else b)
        sat_diff = hi - lo

        # Remove dark warm-black JPEG halo OUTSIDE the figure (never touches bright red velvet)
        # Note: red velvet sleeves have sat_diff >> 35 and r > 70, while outer rim glow is dim/brownish
        is_neutral_dark = hi <= 46 and sat_diff <= 26
        is_dim_halo = hi <= 68 and (r - g) <= 34 and b <= 24

        # In Iranian Santa, cleanly dissolve the wispy grey/black steam cloud above the glass (y < 462)
        if is_iranian and 680 <= x <= 880 and 240 <= y <= 462:
            if hi <= 115 and sat_diff <= 24:
                return True

        return is_neutral_dark or is_dim_halo

    def push(x: int, y: int) -> None:
        if x < 0 or x >= w or y < 0 or y >= h:
            return
        idx = y * w + x
        if bg[idx]:
            return
        if is_exterior_bg(idx):
            bg[idx] = 1
            queue.append(idx)

    # Seed strictly from top & upper side borders (above the snow shelf)
    for x in range(w):
        push(x, 0)
    for y in range(int(h * 0.77)):
        push(0, y)
        push(w - 1, y)

    max_y = int(h * 0.80)
    while queue:
        idx = queue.popleft()
        x = idx % w
        y = idx // w
        if x > 0:
            push(x - 1, y)
        if x + 1 < w:
            push(x + 1, y)
        if y > 0:
            push(x, y - 1)
        if y + 1 < max_y:
            push(x, y + 1)

    # Compute smooth distance-based alpha feather on the outer 3px fringe touching bg
    dist = bytearray(total)
    for i in range(total):
        dist[i] = 0 if bg[i] else 9

    for step in (1, 2, 3):
        updates = []
        for y in range(1, max_y):
            row = y * w
            for x in range(1, w - 1):
                idx = row + x
                if dist[idx] == 9:
                    if (
                        dist[idx - 1] == step - 1
                        or dist[idx + 1] == step - 1
                        or dist[idx - w] == step - 1
                        or dist[idx + w] == step - 1
                    ):
                        updates.append(idx)
        for idx in updates:
            dist[idx] = step

    rgba = bytearray(total * 4)
    for y in range(h):
        row_off = y * w
        bottom_fade = 1.0
        if y >= int(h * 0.94):
            bottom_fade = max(0.0, (h - 1 - y) / max(1, h - 1 - int(h * 0.94)))

        for x in range(w):
            idx = row_off + x
            p = idx * 3
            q = idx * 4
            if bg[idx]:
                rgba[q] = 0
                rgba[q + 1] = 0
                rgba[q + 2] = 0
                rgba[q + 3] = 0
                continue

            r = raw_rgb[p]
            g = raw_rgb[p + 1]
            b = raw_rgb[p + 2]
            alpha = 255
            d = dist[idx]

            # Gently dissolve any lingering dark halo fringe in the outer 3px border ONLY
            if d <= 3:
                hi = max(r, g, b)
                is_red_velvet = (r - max(g, b)) > 36 and r > 75
                if not is_red_velvet and hi < 105:
                    factor = (d / 3.0) * 0.65 + (hi / 105.0) * 0.35
                    alpha = int(min(255, max(0, factor * 255)))
                elif d == 1:
                    alpha = 215

            alpha = int(alpha * bottom_fade)
            rgba[q] = r
            rgba[q + 1] = g
            rgba[q + 2] = b
            rgba[q + 3] = alpha

    write_png(dst_path, w, h, rgba)
    removed = sum(bg)
    pct = (removed / total) * 100.0
    print(f"Processed {os.path.basename(dst_path)}: {w}x{h}, exterior removed={pct:.1f}%")


if __name__ == "__main__":
    for src, dst, is_ir in INPUT_OUTPUT_MAP:
        process_one(src, dst, is_ir)
