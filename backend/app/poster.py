import io
from collections import deque

from PIL import Image
import qrcode

WHITE = (255, 255, 255)

# When an admin-supplied poster already has a blank box left for the QR code
# (as the Kcopi Global template does, labelled "Scan to Explore"), we find it
# automatically by locating the largest near-white rectangular region, and
# centre the QR inside it rather than always dropping it in the dead centre
# of the whole image. If no such box is found (a poster with no blank space
# reserved), we fall back to a white card centred on the image.
WHITE_THRESHOLD = 235
SCAN_MAX_DIM = 500  # downscale for the white-box search; final QR is pasted at full resolution
MIN_BOX_AREA_FRACTION = 0.015  # ignore stray white specs smaller than this share of the image

FALLBACK_QR_FRACTION = 0.32  # of the shorter image side, used only when no white box is detected
BOX_FILL_FRACTION = 0.86  # how much of the detected box's shorter side the QR card fills
CARD_PADDING_FRACTION = 0.08  # white quiet-zone margin around the QR, as a fraction of the QR's own size


def _find_white_box(img: Image.Image) -> tuple[int, int, int, int] | None:
    """Returns (left, top, right, bottom) in the ORIGINAL image's coordinates
    for the largest contiguous near-white region, or None if nothing
    significant is found.
    """
    w, h = img.size
    scale = min(1.0, SCAN_MAX_DIM / max(w, h))
    sw, sh = max(1, int(w * scale)), max(1, int(h * scale))
    small = img.resize((sw, sh), Image.BILINEAR)
    pixels = small.load()

    visited = [[False] * sw for _ in range(sh)]

    def is_white(x: int, y: int) -> bool:
        r, g, b = pixels[x, y]
        return r >= WHITE_THRESHOLD and g >= WHITE_THRESHOLD and b >= WHITE_THRESHOLD

    best_box = None
    best_area = 0

    for y0 in range(sh):
        for x0 in range(sw):
            if visited[y0][x0] or not is_white(x0, y0):
                continue
            # BFS flood-fill this white region.
            min_x = max_x = x0
            min_y = max_y = y0
            count = 0
            queue = deque([(x0, y0)])
            visited[y0][x0] = True
            while queue:
                x, y = queue.popleft()
                count += 1
                min_x, max_x = min(min_x, x), max(max_x, x)
                min_y, max_y = min(min_y, y), max(max_y, y)
                for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
                    if 0 <= nx < sw and 0 <= ny < sh and not visited[ny][nx] and is_white(nx, ny):
                        visited[ny][nx] = True
                        queue.append((nx, ny))

            box_area = (max_x - min_x + 1) * (max_y - min_y + 1)
            # Require the region to be reasonably solid (not a thin scattered
            # strip of near-white pixels, e.g. sky or glare).
            if count < box_area * 0.7:
                continue
            if box_area > best_area:
                best_area = box_area
                best_box = (min_x, min_y, max_x, max_y)

    if best_box is None or best_area < sw * sh * MIN_BOX_AREA_FRACTION:
        return None

    min_x, min_y, max_x, max_y = best_box
    inv = 1.0 / scale
    return (int(min_x * inv), int(min_y * inv), int((max_x + 1) * inv), int((max_y + 1) * inv))


def _make_qr(target_url: str, size: int) -> Image.Image:
    qr = qrcode.QRCode(border=2, box_size=10, error_correction=qrcode.constants.ERROR_CORRECT_M)
    qr.add_data(target_url)
    qr.make(fit=True)
    qr_img = qr.make_image(fill_color="black", back_color="white").convert("RGB")
    return qr_img.resize((size, size), Image.NEAREST)


def make_standalone_qr(target_url: str, size: int = 900) -> bytes:
    """Returns PNG bytes for just the QR code, linking to `target_url`, with
    no poster artwork around it — for admins who want the code on its own.
    """
    qr_img = _make_qr(target_url, size)
    buf = io.BytesIO()
    qr_img.save(buf, format="PNG")
    return buf.getvalue()


def overlay_qr(image_bytes: bytes, target_url: str) -> bytes:
    """Takes an admin-supplied poster image and pastes a scannable QR code,
    linking to `target_url`. If the poster has a blank box reserved for it,
    the QR is fitted into that box; otherwise it's centred on the image.
    Returns PNG bytes.
    """
    img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    w, h = img.size

    box = _find_white_box(img)

    if box:
        left, top, right, bottom = box
        box_w, box_h = right - left, bottom - top
        qr_size = max(1, int(min(box_w, box_h) * BOX_FILL_FRACTION))
        qr_img = _make_qr(target_url, qr_size)
        paste_x = left + (box_w - qr_size) // 2
        paste_y = top + (box_h - qr_size) // 2
        img.paste(qr_img, (paste_x, paste_y))
    else:
        qr_size = int(min(w, h) * FALLBACK_QR_FRACTION)
        card_pad = max(int(qr_size * CARD_PADDING_FRACTION), 8)
        card_size = qr_size + card_pad * 2
        qr_img = _make_qr(target_url, qr_size)
        card = Image.new("RGB", (card_size, card_size), WHITE)
        card.paste(qr_img, (card_pad, card_pad))
        img.paste(card, ((w - card_size) // 2, (h - card_size) // 2))

    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return buf.getvalue()
