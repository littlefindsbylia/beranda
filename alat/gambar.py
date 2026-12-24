#!/usr/bin/env python3
"""Membuat ulang lembar contoh kotak hadiah dan gambar pratinjau tautan (pemakaian awal saja).
Pakai: python3 alat/gambar.py   (butuh: pip install pillow fonttools brotli)"""
import json
import math
import os
import random
import tempfile

from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFilter, ImageFont

os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
TMP = tempfile.mkdtemp()


def huruf(nama):
    f = TTFont(f'aset/huruf/{nama}.woff2')
    f.flavor = None
    f.save(f'{TMP}/{nama}.ttf')
    return lambda s: ImageFont.truetype(f'{TMP}/{nama}.ttf', s)


B = huruf('baloo-2-latin-700-normal')
N = huruf('nunito-latin-700-normal')
P = huruf('playfair-display-latin-500-normal')
W, H = 1240, 1500
T = (23, 57, 58)
random.seed(29)


def kertas(judul, ket):
    i = Image.new('RGB', (W, H), 'white')
    d = ImageDraw.Draw(i)
    d.text((60, 20), judul, font=B(72), fill=T)
    d.text((60, 122), ket, font=N(34), fill=(70, 95, 95))
    return i, d


def simpan(i, n):
    i.convert('P', palette=Image.ADAPTIVE, colors=32).save(f'kotak/lembar/{n}.png', optimize=True)


def garis(d, p, w=9, tutup=False):
    if tutup:
        p = p + [p[0], p[1]]
    d.line(p, fill=T, width=w, joint='curve')
    for x, y in (p[0], p[-1]):
        d.ellipse((x - w / 2, y - w / 2, x + w / 2, y + w / 2), fill=T)


def lengkung(a, b, c, n=30):
    return [((1 - t) ** 2 * a[0] + 2 * t * (1 - t) * b[0] + t * t * c[0],
             (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * b[1] + t * t * c[1]) for t in [k / n for k in range(n + 1)]]


def oval(d, x, y, rx, ry, w=9, fill=None):
    d.ellipse((x - rx, y - ry, x + rx, y + ry), outline=T, width=w, fill=fill)


def titik_bintang(x, y, r):
    return [(x + math.cos(math.radians(-90 + a * 36)) * (r if a % 2 == 0 else r * .45),
             y + math.sin(math.radians(-90 + a * 36)) * (r if a % 2 == 0 else r * .45)) for a in range(10)]


def mewarnai():
    i, d = kertas('Warnai kucing di teras', 'Pakai warna apa saja. Kucing hijau juga boleh.')
    for p in (((840, 1180), (1060, 1160), (1020, 900)), ((1020, 900), (985, 850), (950, 900)), ((950, 900), (965, 1070), (835, 1075))):
        garis(d, lengkung(*p), 10)
    oval(d, 600, 1080, 250, 290, 10, 'white')
    d.polygon([(395, 560), (420, 330), (570, 450)], fill='white')
    garis(d, [(385, 590), (420, 330), (575, 460)], 10)
    garis(d, [(815, 590), (780, 330), (625, 460)], 10)
    garis(d, [(440, 500), (445, 400), (510, 455)], 7)
    garis(d, [(760, 500), (755, 400), (690, 455)], 7)
    oval(d, 600, 650, 245, 215, 10, 'white')
    for x in (510, 690):
        oval(d, x, 630, 44, 52, 8)
        d.ellipse((x - 20, 612, x + 20, 662), fill=T)
    d.polygon([(575, 700), (625, 700), (600, 728)], fill=T)
    garis(d, lengkung((600, 728), (570, 785), (525, 752)), 8)
    garis(d, lengkung((600, 728), (630, 785), (675, 752)), 8)
    for s in (-1, 1):
        for k in (-26, 4, 34):
            garis(d, [(600 + s * 150, 712 + k * .6), (600 + s * 300, 700 + k * 1.8)], 6)
    for x in (545, 600, 655):
        garis(d, [(x, 455), (x, 512)], 8)
    oval(d, 600, 1130, 140, 170, 7)
    for x in (505, 695):
        oval(d, x, 1348, 78, 42, 10, 'white')
        garis(d, [(x - 24, 1334), (x - 24, 1366)], 6)
        garis(d, [(x + 24, 1334), (x + 24, 1366)], 6)
    garis(d, [(110, 1240), (150, 1390), (290, 1390), (330, 1240), (110, 1240)], 10)
    for a in range(-60, 61, 30):
        u = lambda s, r1, r2: (220 + math.sin(math.radians(a + s)) * r1, 1235 - math.cos(math.radians(a + s)) * r2)
        garis(d, lengkung((220, 1235), u(-16, 130, 150), u(0, 125, 230)), 8)
        garis(d, lengkung((220, 1235), u(16, 130, 150), u(0, 125, 230)), 8)
    garis(d, [(40, 1396), (1200, 1396)], 10)
    simpan(i, '1-mewarnai')


def labirin():
    i, d = kertas('Antar sandal ke pintu', 'Mulai dari sandal, cari jalan sampai ke pintu.')
    R, C, s = 13, 13, 84
    ox, oy = (W - C * s) // 2, 278
    dind = {(r, c): [1, 1, 1, 1] for r in range(R) for c in range(C)}
    tumpuk, sudah = [(0, 0)], {(0, 0)}
    while tumpuk:
        r, c = tumpuk[-1]
        o = [(r + a, c + b, k) for k, (a, b) in enumerate(((-1, 0), (0, 1), (1, 0), (0, -1))) if (r + a, c + b) in dind and (r + a, c + b) not in sudah]
        if not o:
            tumpuk.pop()
            continue
        a, b, k = random.choice(o)
        dind[r, c][k] = 0
        dind[a, b][(k + 2) % 4] = 0
        sudah.add((a, b))
        tumpuk.append((a, b))
    dind[0, 0][0] = 0
    dind[R - 1, C - 1][2] = 0
    for (r, c), w in dind.items():
        x, y = ox + c * s, oy + r * s
        for k, q in enumerate((((x, y), (x + s, y)), ((x + s, y), (x + s, y + s)), ((x, y + s), (x + s, y + s)), ((x, y), (x, y + s)))):
            if w[k]:
                garis(d, list(q), 8)
    for dx in (14, 46):
        d.rounded_rectangle((ox + dx, oy - 80, ox + dx + 26, oy - 12), 13, outline=T, width=6)
        d.line((ox + dx + 3, oy - 50, ox + dx + 13, oy - 62, ox + dx + 23, oy - 50), fill=T, width=5)
    px, py = ox + (C - 1) * s + 12, oy + R * s + 14
    d.rounded_rectangle((px, py, px + 60, py + 100), 6, outline=T, width=7)
    d.ellipse((px + 40, py + 46, px + 50, py + 56), fill=T)
    simpan(i, '2-labirin')


def cari_kata():
    i, d = kertas('Cari 8 kata', 'Ada yang mendatar, ada yang menurun. Lingkari kalau ketemu.')
    K, n = ['KUCING', 'SANDAL', 'TERAS', 'PINTU', 'HUJAN', 'PAYUNG', 'JEMURAN', 'WARUNG'], 11
    while True:
        g, ok = [[''] * n for _ in range(n)], True
        for k in sorted(K, key=len, reverse=True):
            for _ in range(300):
                v = random.random() < .5
                r = random.randrange(n - (len(k) - 1 if v else 0))
                c = random.randrange(n - (0 if v else len(k) - 1))
                S = [(r + (j if v else 0), c + (0 if v else j)) for j in range(len(k))]
                if all(g[a][b] in ('', k[j]) for j, (a, b) in enumerate(S)):
                    for j, (a, b) in enumerate(S):
                        g[a][b] = k[j]
                    break
            else:
                ok = False
        if ok:
            break
    s = 92
    ox, oy = (W - n * s) // 2, 220
    d.rounded_rectangle((ox - 20, oy - 20, ox + n * s + 20, oy + n * s + 20), 26, outline=T, width=8)
    for r in range(n):
        for c in range(n):
            d.text((ox + c * s + s / 2, oy + r * s + s / 2), g[r][c] or random.choice('ABDEGIKLMNOPRSTU'), font=N(54), fill=T, anchor='mm')
    for j, k in enumerate(K):
        x, y = 70 + j % 4 * 285, 1290 + j // 4 * 85
        d.rounded_rectangle((x, y, x + 36, y + 36), 8, outline=T, width=5)
        d.text((x + 52, y - 7), k, font=N(38), fill=T)
    simpan(i, '3-cari-kata')


def hitung():
    i, d = kertas('Hitung, lalu tulis', 'Ada berapa di setiap kotak? Tulis angkanya di lingkaran.')

    def bintang(x, y, r):
        garis(d, titik_bintang(x, y, r), 7, True)

    def ikan(x, y, r):
        oval(d, x - 8, y, r * .8, r * .5, 7)
        garis(d, [(x + r * .6, y), (x + r * 1.1, y - r * .45), (x + r * 1.1, y + r * .45)], 7, True)
        d.ellipse((x - r * .55, y - 8, x - r * .55 + 10, y + 2), fill=T)

    def daun(x, y, r):
        garis(d, lengkung((x - r, y), (x, y - r * 1.2), (x + r, y)), 7)
        garis(d, lengkung((x + r, y), (x, y + r * 1.2), (x - r, y)), 7)
        garis(d, [(x - r, y), (x + r * .6, y)], 5)

    def tapak(x, y, r):
        oval(d, x, y + r * .35, r * .55, r * .45, 7)
        for a in (-.62, -.2, .2, .62):
            oval(d, x + a * r, y - r * .45 + abs(a) * r * .35, r * .17, r * .23, 6)

    for j, (f, m) in enumerate(((bintang, 5), (ikan, 7), (daun, 4), (tapak, 6))):
        x, y = 60 + j % 2 * 575, 210 + j // 2 * 640
        d.rounded_rectangle((x, y, x + 545, y + 600), 30, outline=T, width=8)
        t = [(a, b) for b in range(3) for a in range(3)]
        random.shuffle(t)
        for a, b in t[:m]:
            f(x + 105 + a * 165 + random.randint(-10, 10), y + 90 + b * 140 + random.randint(-10, 10), 52)
        oval(d, x + 462, y + 520, 54, 54, 8, 'white')
    simpan(i, '4-hitung')


def tebalkan():
    i, d = kertas('Ikuti garisnya', 'Tebalkan garis putus-putus dari kiri ke kanan.')
    F = [lambda t: 0, lambda t: math.sin(t * math.pi * 4) * 60, lambda t: (abs((t * 5) % 1 - .5) - .25) * 240,
         lambda t: -abs(math.sin(t * math.pi * 4)) * 110 + 50, lambda t: math.sin(t * math.pi * 8) * 55, lambda t: 60 if int(t * 7.999) % 2 else -60]
    for j, f in enumerate(F):
        y = 310 + j * 205
        p = [(210 + t / 600 * 820, y + f(t / 600)) for t in range(601)]
        jarak, q = 0, p[0]
        for z in p[1:]:
            lagi = math.dist(q, z)
            n = max(1, int(lagi / 4))
            for k in range(n):
                if int((jarak + lagi * k / n) / 22) % 2 == 0:
                    a = (q[0] + (z[0] - q[0]) * k / n, q[1] + (z[1] - q[1]) * k / n)
                    b = (q[0] + (z[0] - q[0]) * (k + 1) / n, q[1] + (z[1] - q[1]) * (k + 1) / n)
                    d.line((a, b), fill=T, width=8)
            q, jarak = z, jarak + lagi
        d.rounded_rectangle((90, y - 52, 130, y + 42), 20, outline=T, width=7)
        d.line((94, y - 12, 110, y - 30, 126, y - 12), fill=T, width=6)
        oval(d, 1110, y, 50, 34, 7)
        d.ellipse((1080, y - 8, 1090, y + 2), fill=T)
        garis(d, [(1156, y), (1188, y - 24), (1188, y + 24)], 7, True)
    simpan(i, '5-tebalkan')


def bayangan():
    i, d = kertas('Cari bayangannya', 'Tarik garis dari gambar ke bayangan yang sama.')

    def bentuk(k, x, y, isi):
        r = 88
        p = [titik_bintang(x, y, r),
             lengkung((x - r, y + 20), (x - r * .9, y - 85), (x, y - 88)) + lengkung((x, y - 88), (x + r * .9, y - 85), (x + r, y + 20)) + [(x + 9, y + 20), (x + 9, y + 85), (x - 9, y + 85), (x - 9, y + 20)],
             [(x - 70, y + 80), (x - 70, y), (x - 100, y), (x, y - 88), (x + 100, y), (x + 70, y), (x + 70, y + 80)],
             lengkung((x - 100, y), (x, y - 130), (x + 100, y)) + lengkung((x + 100, y), (x, y + 130), (x - 100, y)),
             [(x - 55, y + 80), (x - 80, y - 10), (x - 72, y - 88), (x - 25, y - 50), (x + 25, y - 50), (x + 72, y - 88), (x + 80, y - 10), (x + 55, y + 80)]][k]
        if isi:
            d.polygon(p, fill=T)
        garis(d, p, 8, True)

    acak = [2, 4, 0, 1, 3]
    for j in range(5):
        y = 320 + j * 238
        bentuk(j, 230, y, False)
        bentuk(acak[j], 1010, y, True)
        d.ellipse((370, y - 11, 392, y + 11), fill=T)
        d.ellipse((848, y - 11, 870, y + 11), fill=T)
    simpan(i, '6-bayangan')


def teks(d, x, y, t, f, fill, lebar, jarak=1.12):
    baris, c = [], ''
    for k in t.split():
        if c and d.textlength(c + ' ' + k, font=f) > lebar:
            baris.append(c)
            c = k
        else:
            c = (c + ' ' + k).strip()
    for z in baris + [c]:
        d.text((x, y), z, font=f, fill=fill)
        y += f.size * jarak
    return y


def bagikan():
    o = Image.new('RGB', (1200, 630), '#A6D8D1')
    d = ImageDraw.Draw(o)
    d.rectangle((0, 560, 1200, 630), fill='#E9CFA6')
    for j, c in enumerate(('#E58A3A', '#C95B45', '#F0BF55', '#54507F', '#2F7F7A')):
        x = 60 + j * 132
        d.rounded_rectangle((x, 336, x + 112, 570), 8, fill='#7A4A2B')
        d.rectangle((x + 6, 342, x + 106, 556), fill=c)
        d.rounded_rectangle((x + 32, 420, x + 80, 452), 7, fill='#FFF9EE')
        d.text((x + 56, 436), f'0{j + 1}', font=N(24), fill=T, anchor='mm')
        d.ellipse((x + 84, 474, x + 96, 486), fill='#FFF1C9')
    d.rectangle((0, 554, 1200, 563), fill='#7A4A2B')
    teks(d, 60, 40, 'Mampir sebentar. Ketuk salah satu pintunya.', B(74), T, 880, 1.0)
    d.text((60, 212), 'littlefindsbylia: game, video, komik, novel', font=N(33), fill=T)
    k = Image.open('aset/pakrt-santai.webp').convert('RGBA')
    k = k.resize((420, round(420 * k.height / k.width)))
    o.paste(k, (755, 580 - k.height), k)
    o.save('aset/bagikan.jpg', quality=88)


def kartu(judul, ket, sampul, out, atas='Novel byLia'):
    o = Image.new('RGB', (1200, 630), '#2B2F4F')
    x = 70
    for n, s in enumerate(sampul):
        i = Image.open(s).convert('RGB')
        h = 530 if len(sampul) == 1 else 450
        w = round(h * 2 / 3)
        i = i.crop((0, 0, i.width, min(i.height, round(i.width * 1.5)))).resize((w, h), 3)
        y = (630 - h) // 2 + n * 30
        sh = Image.new('L', (1200, 630), 0)
        ImageDraw.Draw(sh).rectangle((x, y + 14, x + w, y + h + 14), fill=150)
        o.paste(Image.new('RGB', (1200, 630), '#0E1024'), (0, 0), sh.filter(ImageFilter.GaussianBlur(22)))
        o.paste(i, (x, y))
        x += w + (70 if n == len(sampul) - 1 else -90)
    d = ImageDraw.Draw(o)
    d.text((x, 160), atas, font=N(28), fill='#F6E3B0')
    y = teks(d, x, 206, judul, P(56 if len(sampul) == 1 else 50), 'white', 1200 - x - 50, 1.2)
    d.text((x, y + 18), ket, font=N(27), fill='#CFCBE0')
    o.save(out, quality=88)


if __name__ == '__main__':
    # Lembar contoh hanya dibuat selama daftar.json masih bertanda contoh, supaya bahan asli tidak tertimpa.
    lama = json.load(open('kotak/lembar/daftar.json')) if os.path.exists('kotak/lembar/daftar.json') else {'contoh': True}
    if not lama.get('contoh'):
        raise SystemExit('Lembar asli sudah dipasang. Tidak ada yang diubah.')
    for f in (mewarnai, labirin, cari_kata, hitung, tebalkan, bayangan):
        f()
    J = (('Warnai kucing di teras', '1-mewarnai'), ('Antar sandal ke pintu', '2-labirin'), ('Cari 8 kata', '3-cari-kata'), ('Hitung, lalu tulis', '4-hitung'), ('Ikuti garisnya', '5-tebalkan'), ('Cari bayangannya', '6-bayangan'))
    json.dump({'tema': 'Teras Kos', 'contoh': True, 'lembar': [{'judul': a, 'berkas': b + '.png'} for a, b in J]}, open('kotak/lembar/daftar.json', 'w'), indent=1)
    bagikan()
    a, b = 'novel/menghitung-pulang-di-kotabaru/', 'novel/pacar-pinjaman-di-musim-kondangan/'
    kartu('Menghitung Pulang di Kotabaru', '3 bab pertama gratis', [a + 'sampul.jpg'], a + 'bagikan.jpg')
    kartu('Pacar Pinjaman di Musim Kondangan', '3 bab pertama gratis', [b + 'sampul.jpg'], b + 'bagikan.jpg')
    kartu('Novel untuk malam yang pelan', 'Bab awalnya gratis', [a + 'sampul.jpg', b + 'sampul.jpg'], 'aset/bagikan-novel.jpg', 'Rak novel byLia')
