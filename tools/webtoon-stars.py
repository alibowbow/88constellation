"""웹툰에 잘못 그려진 별 무늬를 지우고 진짜 별자리 모양으로 다시 그린다.
사용: python3 tools/webtoon-stars.py 목록.json 출력폴더 [번호 ...]
  목록.json  번호·파일·별 좌표(1000 상자, 북쪽이 위)·이음선. opencv 와 pillow 가 필요하다.
FIX: 번호 → [지울 곳, 새로 그릴 상자, 색, 선택] 의 목록(원본 픽셀 좌표)
  지울 곳: ('box', x0,y0,x1,y1) 상자 안의 밝은 선과 별 / ('line', 반지름, [(x,y)…]…) 선을 따라 / 둘 다 여러 개 가능
"""
import json, os, sys
import numpy as np, cv2
from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
GOLD, BLUE, WHITE = (255, 214, 140), (150, 205, 255), (235, 242, 255)
B = lambda *b: ('box',) + b
L = lambda r, *p: ('line', r) + p
FIX = {
 '06': [([B(545,1530,765,1708)], (560,1535,790,1690), GOLD, {})],
 '07': [([B(492,1683,705,1808)], (500,1672,690,1800), BLUE, {})],
 '08': [([L(16,(618,1508),(508,1632),(612,1752),(716,1640),(618,1508))], (520,1510,710,1750), WHITE, {'s': 1.2})],
 '12': [([B(280,858,592,1050)], (350,868,540,1040), WHITE, {}), ([B(58,1178,292,1345)], (95,1185,255,1335), WHITE, {}), ([L(101,(162,1592),(163,1592)), L(20,(256,1566),(258,1575))], (105,1525,225,1650), WHITE, {})],
 '16': [([B(400,55,605,132)], (440,35,560,160), GOLD, {'a': .8}), ([B(135,1215,355,1295)], (170,1175,330,1320), WHITE, {}), ([B(350,1535,625,1612)], (455,1520,600,1665), WHITE, {})],
 '23': [([B(385,1462,552,1632)], (400,1455,550,1600), GOLD, {})],
 '25': [([B(608,1532,728,1662)], (622,1545,712,1648), WHITE, {'s': .8})],
 '26': [([L(15,(483,1542),(636,1509),(746,1568),(746,1723),(560,1692),(456,1725),(449,1677),(483,1542))], (500,1525,720,1715), GOLD, {})],
 '34': [([L(13,(250,1578),(207,1531),(138,1604),(191,1617),(182,1671),(215,1692)), L(34,(207,1531),(208,1532))], (62,1545,205,1695), GOLD, {'s': .8})],
 '36': [([B(515,8,828,168)], (560,18,770,150), GOLD, {'s': 1.2})],
 '41': [([L(15,(562,62),(476,172),(632,150),(562,62))], (490,45,640,190), GOLD, {}), ([L(13,(465,512),(388,582),(482,594),(465,512))], (388,505,488,600), (52,30,12), {'dark': True, 's': 1.5}),
        ([L(15,(464,797),(398,890),(531,910),(464,797))], (400,785,535,915), GOLD, {}), ([L(11,(530,1187),(579,1219),(505,1243),(530,1187))], (500,1180,585,1255), GOLD, {'s': .8}), ([L(14,(197,1517),(277,1563),(174,1598),(197,1517))], (165,1500,290,1615), GOLD, {})],
 '43': [([B(440,18,815,278)], (470,28,790,232), GOLD, {}), ([B(452,392,642,548)], (465,392,632,535), GOLD, {'s': .85}), ([B(402,738,662,888)], (425,745,645,872), GOLD, {'s': .9}),
        ([B(210,1100,700,1295)], (225,1108,345,1180), GOLD, {'s': .55, 'a': .4}), ([], (400,1128,520,1200), GOLD, {'s': .6, 'a': .65}), ([], (572,1165,692,1237), GOLD, {'s': .7})],
 '44': [([B(588,32,738,172)], (602,32,730,165), GOLD, {'s': .85}), ([B(498,398,632,520)], (508,396,625,508), GOLD, {'s': .8}), ([B(603,742,757,888)], (612,748,742,872), GOLD, {'s': .8}), ([B(432,1428,602,1578)], (448,1430,590,1570), GOLD, {'s': .9})],
 '46': [([B(158,1468,447,1674)], (180,1472,435,1660), GOLD, {})],
 '49': [([L(12,(465,53),(520,97),(568,129),(618,148))], (455,45,650,170), GOLD, {'s': .75}), ([L(14,(230,1163),(303,1200),(368,1207),(424,1194),(464,1219),(541,1236),(580,1248))], (270,1140,540,1290), GOLD, {}), ([L(18,(108,1590),(202,1507),(296,1470)), L(18,(202,1507),(304,1573)), L(16,(296,1470),(390,1484)), L(10,(538,1550),(625,1540)), L(18,(582,1558),(625,1540),(751,1626))], (75,1490,330,1640), GOLD, {})],
 '55': [([L(14,(353,907),(349,883),(375,844),(391,802),(451,819),(501,848),(526,839),(564,873),(596,876),(641,897),(670,880),(687,848),(746,858),(768,833),(790,804)), L(14,(501,848),(503,884)), L(14,(641,897),(648,932),(678,936))], (470,795,690,965), WHITE, {})],
 '60': [([B(328,1512,572,1722)], (300,1530,610,1670), GOLD, {})],
 '62': [([B(482,1146,604,1268)], (505,1135,605,1265), GOLD, {'s': .8})],
 '63': [([B(255,1142,595,1348)], (300,1150,570,1335), GOLD, {})],
 '64': [([B(335,1130,515,1362)], (365,1115,500,1330), GOLD, {})],
 '71': [([L(24,(432,760),(314,968),(548,968),(432,760)), L(46,(432,760),(433,760)), L(46,(314,968),(315,968)), L(46,(548,968),(549,968))], (345,745,520,975), WHITE, {'s': 1.5}), ([L(17,(370,1213),(439,1286),(344,1328),(370,1213)), L(28,(370,1213),(371,1213)), L(28,(439,1286),(440,1286)), L(28,(344,1328),(345,1328))], (345,1195,450,1330), WHITE, {})],
 '75': [([B(488,785,684,908)], (505,795,690,900), WHITE, {'s': 1.1})],
 '76': [([B(255,1150,672,1348)], (410,1160,610,1325), WHITE, {'s': .8, 'a': .75})],
 '83': [([B(342,800,528,1012)], (370,775,515,1000), WHITE, {})],
 '84': [([B(332,768,545,1012)], (355,785,525,1000), WHITE, {})],
 '85': [([B(212,762,698,1010)], (270,790,620,970), WHITE, {})],
 '86': [([L(16,(338,924),(405,868),(505,836),(437,897),(338,924))], (320,785,560,960), WHITE, {})],
}

def erase(im, spots, dark, seed):
    """둘레보다 밝은(종이 위에서는 어두운) 선과 별만 골라 주변 색으로 메운다"""
    zone = np.zeros(im.shape[:2], np.uint8)
    for s in spots:
        if s[0] == 'box': cv2.rectangle(zone, s[1:3], s[3:5], 255, -1)
        else: cv2.polylines(zone, [np.array(s[2:], np.int32)], False, 255, 2 * s[1], cv2.LINE_8)
    if not zone.any(): return im
    gray = cv2.cvtColor(im, cv2.COLOR_RGB2GRAY).astype(np.int16)
    base = cv2.medianBlur(cv2.cvtColor(im, cv2.COLOR_RGB2GRAY), 41).astype(np.int16)
    diff = (base - gray) if dark else (gray - base)
    x0, y0, w, h = cv2.boundingRect(zone)
    noise = np.median(np.abs(diff[y0:y0 + h, x0:x0 + w])) * 1.48
    hot = ((diff > max(7, 1.7 * noise)) & (zone > 0)).astype(np.uint8)
    hot = cv2.morphologyEx(hot, cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
    hot = cv2.dilate(hot, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))
    pad = 60; ya, yb, xa, xb = max(0, y0 - pad), y0 + h + pad, max(0, x0 - pad), x0 + w + pad
    part, m = im[ya:yb, xa:xb].copy(), hot[ya:yb, xa:xb]
    full = cv2.inpaint(part, m, 5, cv2.INPAINT_TELEA).astype(np.float32)
    # 메운 자리만 매끈해 보이지 않게 둘레의 결(고운 알갱이)을 옮겨 넣는다
    grain = part.astype(np.float32) - cv2.GaussianBlur(part, (0, 0), 2.2); lim = np.percentile(np.abs(grain[m == 0]), 85); grain = np.clip(grain, -lim, lim); grain[cv2.dilate(m, np.ones((9, 9), np.uint8)) > 0] = 0
    grain = np.roll(grain, (17 + seed * 5, 29 + seed * 3), (0, 1))
    soft = cv2.GaussianBlur((m * 255).astype(np.uint8), (0, 0), 1.6).astype(np.float32)[..., None] / 255
    out = im.copy(); out[ya:yb, xa:xb] = np.clip(part * (1 - soft) + (full + grain * .8) * soft, 0, 255).astype(np.uint8)
    return out

def draw(im, star, box, color, s=1.0, a=1.0, dark=False):
    pts = np.array([p[:2] for p in star['stars']], float); mag = [p[2] for p in star['stars']]
    lo, hi = pts.min(0), pts.max(0); k = min((box[2] - box[0]) / max(1, hi[0] - lo[0]), (box[3] - box[1]) / max(1, hi[1] - lo[1]))
    at = (pts - (lo + hi) / 2) * k + [(box[0] + box[2]) / 2, (box[1] + box[3]) / 2]
    Q = 4; pad = 50; x0, y0 = int(box[0] - pad), int(box[1] - pad); w, h = int(box[2] - box[0] + 2 * pad), int(box[3] - box[1] + 2 * pad)
    lines, dots = np.zeros((h * Q, w * Q), np.uint8), np.zeros((h * Q, w * Q), np.uint8); q = lambda p: (int((p[0] - x0) * Q), int((p[1] - y0) * Q))
    for l in star['lines']:
        for i, j in zip(l, l[1:]): cv2.line(lines, q(at[i]), q(at[j]), 255, max(2, int(1.7 * s * Q)), cv2.LINE_AA)
    low = min(mag); rays = np.zeros_like(dots)
    for p, m in zip(at, mag):
        r = s * max(2.1, 4.6 - .75 * (m - low)); cv2.circle(dots, q(p), int(r * Q), 255, -1, cv2.LINE_AA)
        if not dark:
            for dx, dy in ((1, 0), (0, 1)):
                e = 3.1 * r; cv2.fillPoly(rays, [np.array([q((p[0] + dx * e, p[1] + dy * e)), q((p[0] + dy * r * .3, p[1] + dx * r * .3)), q((p[0] - dx * e, p[1] - dy * e)), q((p[0] - dy * r * .3, p[1] - dx * r * .3))])], 255, cv2.LINE_AA)
    small = lambda c: cv2.resize(c, (w, h), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    ln, dt, ry = small(lines), small(dots), small(rays)
    H, W = im.shape[:2]; xa, ya, xb, yb = max(0, x0), max(0, y0), min(W, x0 + w), min(H, y0 + h); cut = np.s_[ya - y0:yb - y0, xa - x0:xb - x0]
    part = im[ya:yb, xa:xb].astype(np.float32); col = np.array(color, np.float32)
    if dark:
        alpha = np.clip(ln * .75 + dt, 0, 1)[cut][..., None] * a; part = part * (1 - alpha) + col * alpha
    else:
        glow = np.clip(cv2.GaussianBlur(dt, (0, 0), 7 * s) * 1.5 + cv2.GaussianBlur(ln, (0, 0), 3) * .35, 0, 1)
        light = np.clip(ln * .8 + glow, 0, 1)[cut][..., None] * col / 255 * a; core = np.clip(dt + ry * .8, 0, 1)[cut][..., None] * a
        part = 255 - (255 - part) * (1 - light); part = part * (1 - core) + (col * .25 + 255 * .75) * core
    im[ya:yb, xa:xb] = np.clip(part, 0, 255).astype(np.uint8); return im

if __name__ == '__main__':
    stars = {o['n']: o for o in json.load(open(sys.argv[1]))}; out = sys.argv[2]; only = sys.argv[3:]
    for n, jobs in FIX.items():
        if only and n not in only: continue
        o = stars[n]; im = np.array(Image.open(R + o['file']).convert('RGB'))
        for i, (spots, box, color, more) in enumerate(jobs):
            im = erase(im, spots, more.get('dark'), i)
        for spots, box, color, more in jobs: im = draw(im, o, box, color, **more)
        if n == '43': cv2.ellipse(im, (440, 1330), (250, 215), 0, -88, -30, (150, 118, 70), 1, cv2.LINE_AA)
        Image.fromarray(im).save(f"{out}/{os.path.basename(o['file'])}", quality=90, method=6)
    print('완료')
