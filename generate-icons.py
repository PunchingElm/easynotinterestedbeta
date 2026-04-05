"""
Generate PNG icons for the Easy Not Interested extension.
Uses only Python standard library (struct + zlib). No dependencies needed.

Run:  python generate-icons.py
"""

import math
import os
import struct
import zlib


def create_png(width, height, get_pixel):
    """Build a valid PNG file from a pixel callback: (x, y, w, h) -> (r, g, b, a)."""

    def chunk(name: bytes, data: bytes) -> bytes:
        payload = name + data
        return struct.pack(">I", len(data)) + payload + struct.pack(">I", zlib.crc32(payload) & 0xFFFFFFFF)

    signature = b"\x89PNG\r\n\x1a\n"
    ihdr = chunk(b"IHDR", struct.pack(">IIBBBBB", width, height, 8, 6, 0, 0, 0))  # RGBA

    raw = bytearray()
    for y in range(height):
        raw.append(0)  # filter type: None
        for x in range(width):
            r, g, b, a = get_pixel(x, y, width, height)
            raw.extend([
                max(0, min(255, int(r))),
                max(0, min(255, int(g))),
                max(0, min(255, int(b))),
                max(0, min(255, int(a))),
            ])

    idat = chunk(b"IDAT", zlib.compress(bytes(raw), 9))
    iend = chunk(b"IEND", b"")
    return signature + ihdr + idat + iend


def aa(d: float) -> float:
    """Anti-aliased coverage: d is a signed distance (positive = inside)."""
    return max(0.0, min(1.0, d + 0.5))


def icon_pixel(x: int, y: int, w: int, h: int):
    """
    Angry / disgusted face: outlined circle, squinted oval eyes, sharp
    inward-angled eyebrows, firm upward-curved frown.  White on transparent.
    All coordinates mapped to the SVG's 24×24 viewBox.
    """
    cx, cy = (w - 1) / 2.0, (h - 1) / 2.0
    dx, dy = x - cx, y - cy
    dist = math.sqrt(dx * dx + dy * dy)
    radius = min(w, h) / 2.0 - 0.5

    # ── Circle outline (stroke ring) ──
    ring_w = max(1.0, radius * 0.10)
    ring = aa(radius - dist) - aa(radius - ring_w - dist)

    # Map pixel coords → SVG 24×24 space
    sx = 12.0 + (dx / radius) * 10.25
    sy = 12.0 + (dy / radius) * 10.25
    scale = radius / 10.25  # px per SVG unit

    # ── Eyes: squinted horizontal ovals at (9.5, 10) and (14.5, 10) ──
    eye_rx, eye_ry = 2.0, 1.5   # wider than tall → squinted
    eye_alpha = 0.0
    for ecx in (9.5, 14.5):
        ed = math.sqrt(((sx - ecx) / eye_rx) ** 2 + ((sy - 10.0) / eye_ry) ** 2)
        eye_alpha = max(eye_alpha, aa((1.0 - ed) * eye_ry * scale))

    # ── Eyebrows: sharp lines angling inward-down ──
    # Left: (7, 7.5) → (10.5, 6.5)    Right: (13.5, 6.5) → (17, 7.5)
    brow_alpha = 0.0
    brow_thick = 0.75  # SVG units
    brow_segs = [((7.0, 7.5), (10.5, 6.5)), ((13.5, 6.5), (17.0, 7.5))]
    for (x1, y1), (x2, y2) in brow_segs:
        ldx, ldy = x2 - x1, y2 - y1
        seg_sq = ldx * ldx + ldy * ldy
        if seg_sq > 0:
            t = max(0.0, min(1.0, ((sx - x1) * ldx + (sy - y1) * ldy) / seg_sq))
            px, py = x1 + t * ldx, y1 + t * ldy
            d = math.sqrt((sx - px) ** 2 + (sy - py) ** 2)
            brow_alpha = max(brow_alpha, aa((brow_thick - d) * scale))

    # ── Mouth: upward quadratic curve (angry frown) M8,17 Q12,14.5 16,17 ──
    mouth_alpha = 0.0
    mouth_thick = 0.9  # SVG units
    if 7.5 <= sx <= 16.5:
        t = (sx - 8.0) / 8.0   # 0 … 1 across mouth
        t = max(0.0, min(1.0, t))
        # Quadratic bezier:  P0=(8,17) P1=(12,14.5) P2=(16,17)
        my = (1 - t) ** 2 * 17.0 + 2 * (1 - t) * t * 14.5 + t ** 2 * 17.0
        d = abs(sy - my)
        end_fade = aa(min(sx - 7.5, 16.5 - sx) * scale)
        mouth_alpha = aa((mouth_thick - d) * scale) * end_fade

    feature = max(ring, eye_alpha, brow_alpha, mouth_alpha)
    if feature <= 0.0:
        return (0, 0, 0, 0)

    return (255, 255, 255, feature * 255)


def store_icon_pixel(x: int, y: int, w: int, h: int):
    """128×128 store icon: rounded-rect dark background + white face."""
    # Background: Twitter dark (#15202b) with rounded corners
    bg_r, bg_g, bg_b = 0x15, 0x20, 0x2B
    corner_radius = w * 0.18  # ~23 px at 128
    margin = 0.5

    # Signed distance to rounded rect
    dx = max(0.0, abs(x - (w - 1) / 2.0) - ((w - 1) / 2.0 - corner_radius - margin))
    dy = max(0.0, abs(y - (h - 1) / 2.0) - ((h - 1) / 2.0 - corner_radius - margin))
    corner_dist = corner_radius - math.sqrt(dx * dx + dy * dy)
    bg_alpha = aa(corner_dist)

    if bg_alpha <= 0:
        return (0, 0, 0, 0)

    # Get face pixel (white on transparent)
    # Shrink the face to ~70% and center it
    face_scale = 0.70
    face_size = int(w * face_scale)
    offset = (w - face_size) / 2.0
    fx = (x - offset) / face_scale
    fy = (y - offset) / face_scale

    fr, fg, fb, fa = 0, 0, 0, 0
    if 0 <= fx < w and 0 <= fy < h:
        fr, fg, fb, fa = icon_pixel(int(fx), int(fy), face_size, face_size)

    # Composite white face over dark background
    face_a = fa / 255.0
    r = int(fr * face_a + bg_r * (1 - face_a))
    g = int(fg * face_a + bg_g * (1 - face_a))
    b = int(fb * face_a + bg_b * (1 - face_a))

    return (r, g, b, int(bg_alpha * 255))


def main():
    os.makedirs("icons", exist_ok=True)
    for size in (16, 32, 48, 128):
        data = create_png(size, size, icon_pixel)
        path = os.path.join("icons", f"icon{size}.png")
        with open(path, "wb") as f:
            f.write(data)
        print(f"  Created {path}  ({size}×{size})")

    # Store listing icon: 128×128 with dark background
    data = create_png(128, 128, store_icon_pixel)
    path = "store-icon.png"
    with open(path, "wb") as f:
        f.write(data)
    print(f"  Created {path}  (128×128, store listing)")
    print("Done.")


if __name__ == "__main__":
    main()
