#!/usr/bin/env python3
"""Generate pastel app icon + splash PNGs, and Android mipmaps if android/ exists."""
from PIL import Image, ImageDraw
import os

ROOT = os.path.join(os.path.dirname(__file__), '..')

def draw_book(size, bg=(255, 247, 249)):
    img = Image.new('RGB', (size, size), bg)
    d = ImageDraw.Draw(img)
    s = size / 1024
    # three pastel books on a shelf
    books = [((300, 250, 470, 760), (247, 168, 184)), ((460, 210, 640, 760), (168, 216, 200)),
             ((630, 280, 790, 760), (205, 180, 232))]
    for (x0, y0, x1, y1), color in books:
        d.rounded_rectangle([x0*s, y0*s, x1*s, y1*s], radius=28*s, fill=color)
        d.rectangle([x0*s, y0*s, (x0+26)*s, y1*s], fill=tuple(max(0, c-45) for c in color))
        d.rounded_rectangle([(x0+45)*s, (y0+55)*s, (x1-35)*s, (y1-55)*s], radius=16*s, outline=(255,255,255), width=max(2,int(7*s)))
    d.rounded_rectangle([210*s, 760*s, 830*s, 805*s], radius=12*s, fill=(217, 166, 121))
    # sparkles
    for cx, cy, r in [(240, 200, 26), (820, 230, 20), (720, 150, 14)]:
        d.polygon([(cx*s,(cy-r)*s),((cx+r//3)*s,(cy-r//3)*s),((cx+r)*s,cy*s),((cx+r//3)*s,(cy+r//3)*s),
                   (cx*s,(cy+r)*s),((cx-r//3)*s,(cy+r//3)*s),((cx-r)*s,cy*s),((cx-r//3)*s,(cy-r//3)*s)], fill=(249,217,118))
    return img

os.makedirs(os.path.join(ROOT, 'resources'), exist_ok=True)
icon = draw_book(1024)
icon.save(os.path.join(ROOT, 'resources/icon.png'))
splash = Image.new('RGB', (2732, 2732), (255, 247, 249))
splash.paste(draw_book(1400), ((2732-1400)//2, (2732-1400)//2))
splash.save(os.path.join(ROOT, 'resources/splash.png'))

res = os.path.join(ROOT, 'android/app/src/main/res')
if os.path.isdir(res):
    for folder, px in [('mipmap-mdpi',48),('mipmap-hdpi',72),('mipmap-xhdpi',96),
                       ('mipmap-xxhdpi',144),('mipmap-xxxhdpi',192)]:
        path = os.path.join(res, folder)
        os.makedirs(path, exist_ok=True)
        for name in ('ic_launcher.png', 'ic_launcher_round.png', 'ic_launcher_foreground.png'):
            icon.resize((px, px), Image.LANCZOS).save(os.path.join(path, name))
    print('android mipmaps written')
print('resources/icon.png + resources/splash.png written')
