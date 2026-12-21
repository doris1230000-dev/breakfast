"""圖片瘦身：PNG / JPG 轉成 WebP，太大的圖縮到遊戲實際需要的尺寸。

1) bundle(s)：把原遊戲 index.html 裡內嵌的圖片（data:image/png / jpeg）轉成 WebP。
   圖片的查表路徑（/game/xxx.png）不變，只換內容，所以遊戲程式不用改。
2) modules(root)：把各模組資料夾裡的圖片轉成 .webp，並刪掉原檔（原檔在 backup/ 有備份）。
   程式裡引用的檔名由 patch_bundle.py / 各模組 js 直接寫 .webp。

轉換結果用內容雜湊快取在 tools/.webpcache/，重複建置不用重算。
"""
import base64, hashlib, io, os, re, sys
from PIL import Image

CACHE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '.webpcache')
MAX_SIDE = 1600            # 內嵌圖片最長邊上限（背景圖約 1450～1500 寬，保持原尺寸）
# 內嵌圖片個別上限：怪獸圖在遊戲裡最大約 400px，原圖 907×1198 太大
BUNDLE_LIMITS = {'/game/mouse.png': ('h', 600)}

# 模組圖片：最長邊（或高度）上限，依遊戲裡實際顯示大小 × 約 1.25 倍
LIMITS = {
    'stage5/img/resident1.png': ('h', 380), 'stage5/img/resident2.png': ('h', 380), 'stage5/img/resident3.png': ('h', 380),
    'stage5/img/sky-map.jpg': ('w', 1600),
    'stage8/img/crystal_blue.png': ('w', 256), 'stage8/img/crystal_green.png': ('w', 256),
    'stage8/img/crystal_orange.png': ('w', 256), 'stage8/img/crystal_purple.png': ('w', 256),
}


def encode(raw, limit=None):
    key = hashlib.sha1(raw + repr((limit, MAX_SIDE)).encode()).hexdigest()  # 規則改了快取就會失效
    path = os.path.join(CACHE, key + '.webp')
    if os.path.exists(path):
        return open(path, 'rb').read()
    im = Image.open(io.BytesIO(raw))
    im.load()
    alpha = im.mode in ('RGBA', 'LA', 'PA') or (im.mode == 'P' and 'transparency' in im.info)
    im = im.convert('RGBA' if alpha else 'RGB')
    w, h = im.size
    if limit:
        side, n = limit
        cur = h if side == 'h' else w
        if cur > n:
            r = n / cur
            im = im.resize((max(1, round(w * r)), max(1, round(h * r))), Image.LANCZOS)
    elif max(w, h) > MAX_SIDE:
        r = MAX_SIDE / max(w, h)
        im = im.resize((round(w * r), round(h * r)), Image.LANCZOS)
    out = io.BytesIO()
    if alpha:
        im.save(out, 'WEBP', quality=85, alpha_quality=90, method=6)
    else:
        im.save(out, 'WEBP', quality=82, method=6)
    data = out.getvalue()
    if len(data) >= len(raw) and not limit and max(w, h) <= MAX_SIDE:
        data = None  # 沒變小就保留原格式
    os.makedirs(CACHE, exist_ok=True)
    if data:
        open(path, 'wb').write(data)
    return data


DATA_RE = re.compile(r'data:image/(png|jpeg);base64,([A-Za-z0-9+/=]+)')


def bundle(s):
    """把內嵌圖片換成 WebP。<link>（網站圖示）裡的圖不動，iPhone 主畫面圖示需要 PNG。"""
    out, last, before, after = [], 0, 0, 0
    for m in DATA_RE.finditer(s):
        head = s[max(0, m.start() - 300):m.start()]
        if head.rfind('<link') > head.rfind('>'):
            continue
        raw = base64.b64decode(m.group(2))
        before += len(m.group(0))
        k = re.search(r'"([^"]+)":\s*"$', head)
        data = encode(raw, BUNDLE_LIMITS.get(k.group(1)) if k else None)
        if not data:
            after += len(m.group(0))
            continue
        uri = 'data:image/webp;base64,' + base64.b64encode(data).decode()
        after += len(uri)
        out.append(s[last:m.start()]); out.append(uri); last = m.end()
    out.append(s[last:])
    print('webp bundle images: %.1f MB -> %.1f MB' % (before / 1e6, after / 1e6))
    return ''.join(out)


MODULE_DIRS = ['stage4/img', 'stage5/img', 'stage5/mon', 'stage6/img', 'stage7/img', 'stage8/img', 'words/img']


def modules(root):
    before = after = 0
    for d in MODULE_DIRS:
        p = os.path.join(root, d)
        if not os.path.isdir(p):
            continue
        for f in sorted(os.listdir(p)):
            if not re.search(r'\.(png|jpe?g)$', f):
                continue
            src = os.path.join(p, f)
            raw = open(src, 'rb').read()
            data = encode(raw, LIMITS.get(d + '/' + f) or ('w', 10 ** 6))  # 模組圖片只依 LIMITS 縮小
            dst = re.sub(r'\.(png|jpe?g)$', '.webp', src)
            open(dst, 'wb').write(data)
            os.remove(src)
            before += len(raw); after += len(data)
    print('webp module images: %.1f MB -> %.1f MB' % (before / 1e6, after / 1e6))


if __name__ == '__main__':
    modules(sys.argv[1])
