from pathlib import Path
import struct
import zlib

OUTPUT = Path(__file__).resolve().parents[1] / "public"


def inside_rounded(x, y, box, radius):
    left, top, right, bottom = box
    if x < left or x > right or y < top or y > bottom:
        return False
    center_x = min(max(x, left + radius), right - radius)
    center_y = min(max(y, top + radius), bottom - radius)
    return (x - center_x) ** 2 + (y - center_y) ** 2 <= radius ** 2


def paint(pixels, size, box, radius, color):
    for y in range(size):
        for x in range(size):
            if inside_rounded(x + 0.5, y + 0.5, box, radius):
                offset = (y * size + x) * 4
                pixels[offset:offset + 4] = bytes(color)


def chunk(kind, data):
    return struct.pack(">I", len(data)) + kind + data + struct.pack(">I", zlib.crc32(kind + data) & 0xFFFFFFFF)


def write_icon(size, path):
    pixels = bytearray(size * size * 4)
    paint(pixels, size, (0, 0, size - 1, size - 1), size * 0.22, (232, 111, 69, 255))
    paint(pixels, size, (size * 0.15, size * 0.30, size * 0.85, size * 0.71), size * 0.09, (255, 249, 238, 255))
    paint(pixels, size, (size * 0.15, size * 0.30, size * 0.85, size * 0.41), size * 0.04, (216, 230, 220, 255))
    paint(pixels, size, (size * 0.15, size * 0.60, size * 0.85, size * 0.71), size * 0.04, (216, 230, 220, 255))
    for index in range(7):
        x = size * (0.23 + index * 0.08)
        paint(pixels, size, (x, size * 0.37, x + size * 0.035, size * 0.64), size * 0.012, (23, 63, 53, 255))
    raw = b"".join(b"\x00" + bytes(pixels[y * size * 4:(y + 1) * size * 4]) for y in range(size))
    data = b"\x89PNG\r\n\x1a\n"
    data += chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0))
    data += chunk(b"IDAT", zlib.compress(raw, 9))
    data += chunk(b"IEND", b"")
    path.write_bytes(data)


OUTPUT.mkdir(parents=True, exist_ok=True)
write_icon(192, OUTPUT / "icon-192.png")
write_icon(512, OUTPUT / "icon-512.png")
write_icon(180, OUTPUT / "apple-touch-icon.png")
print("Icônes PWA générées")
