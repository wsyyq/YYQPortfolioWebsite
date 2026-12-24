"""Pack registered edits of the studio photograph into runtime sprite sheets.

Pillow and NumPy are authoring dependencies only. Supply the ImageGen empty mug
and Zachary variants at the original 1672×941 registration.
"""
import argparse
from pathlib import Path
from math import sin, cos, pi

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

parser = argparse.ArgumentParser()
parser.add_argument("--cup", required=True, type=Path)
parser.add_argument("--book", required=True, type=Path)
parser.add_argument("--pad", type=Path, help="Registered 88:56 face-button crop, recessed")
args = parser.parse_args()
art = Path(__file__).resolve().parents[4] / "art"
base = Image.open(art / "studio-v2.png").convert("RGB")


def variant(path):
    image = Image.open(path).convert("RGB")
    if image.size != base.size:
        raise ValueError(f"{path.name}: register to {base.size} first, got {image.size}")
    return image


def paste_rgba(image, mask):
    result = image.convert("RGBA")
    result.putalpha(mask)
    return result


def smooth(x):
    x = np.clip(x, 0, 1)
    return x * x * (3 - 2 * x)


def alpha(amount):
    return Image.fromarray(np.uint8(np.clip(amount, 0, 1) * 255))


def ellipse(point, radius, grid, softness=.18):
    x, y = grid
    nx, ny = (x - point[0]) / radius[0], (y - point[1]) / radius[1]
    return smooth((1 - np.hypot(nx, ny)) / softness)


presses = Image.new("RGBA", (512, 144))
cup_box = (344, 411, 472, 451)
full = base.crop(cup_box)
empty = variant(args.cup).crop(cup_box)
y, x = np.mgrid[411:451, 344:472]
rim = ellipse((408, 430), (56, 14), (x, y), .28)
for i in range(4):
    edge = 431 + i * 3.2 + 1.7 * ((x - 408) / 50) ** 2
    weight = smooth((edge - y + 1.2) / 2.4) if i < 3 else np.ones_like(x)
    state = full if not i else Image.composite(empty, full, alpha(weight))
    presses.paste(paste_rgba(state, alpha(rim)), (128 * i, 0))

pad_box = (345, 547, 433, 603)
pad = base.crop(pad_box)
raw = np.array(pad).astype(float)
alternative = Image.open(args.pad).convert("RGB").resize(pad.size) if args.pad else None
y, x = np.mgrid[547:603, 345:433]
for i, (cx, cy) in enumerate(((371.5, 572), (392, 565), (385, 581), (407, 574))):
    mask = ellipse((cx, cy + 1), (11.5, 7.4), (x, y), .30)
    if alternative:
        darkened = np.asarray(alternative, dtype=float)
    else:
        # Sub-pixel resampling of the actual cap: compress the side wall
        # while translating the lit face into the recessed rim.
        src = np.clip(y - 547 - 2.4 * mask * (1 - smooth((y - cy) / 5)), 0, 54.999)
        iy = src.astype(int)
        f = (src - iy)[..., None]
        col = x - 345
        darkened = (raw[iy, col] * (1 - f) + raw[iy + 1, col] * f)
        darkened *= (1 - .20 * mask)[..., None]
    image = Image.fromarray(np.uint8(np.clip(darkened, 0, 255)))
    presses.paste(paste_rgba(image, alpha(mask)), (88 * i, 40))

for idx, box in enumerate(((692, 541, 741, 566), (1169, 600, 1234, 634))):
    x0,y0,x1,y1 = box
    ry,rx = np.mgrid[y0:y1,x0:x1]
    mask = ellipse(((x1+x0)/2, (y1+y0)/2), ((x1-x0)*.5,(y1-y0)*.5), (rx,ry), .65)
    low = Image.blend(base.crop(box), Image.new("RGB", (x1-x0,y1-y0), "#100d0c"), .35)
    presses.paste(paste_rgba(low, alpha(mask)), (80*idx, 96))
presses.save(art / "studio-presses.webp", lossless=True, method=6)

# Calibrated page outlines, TL / TR / BR / BL in studio-v2.png pixels.
right = np.array(((525, 676), (835, 681), (812, 883), (428, 875)), dtype=float)
left = np.array(((524, 676), (252, 680), (82, 873), (428, 875)), dtype=float)
book_box = (64, 556, 848, 900)
w, h = book_box[2]-book_box[0], book_box[3]-book_box[1]
paper_base = base.crop(book_box).convert("RGBA")
paper_new = paper_base.copy()
title_box = (530, 684, 779, 739)
title = variant(args.book).crop(title_box)
edge = Image.new("L", title.size)
ImageDraw.Draw(edge).rounded_rectangle((8, 6, title.width-8, title.height-6), 8, fill=255)
paper_new.paste(title, (title_box[0]-book_box[0], title_box[1]-book_box[1]), edge.filter(ImageFilter.GaussianBlur(4)))


def flatten(image, quad):
    return image.transform((384, 256), Image.Transform.QUAD, tuple(quad[[0,3,2,1]].flatten()), Image.Resampling.BICUBIC)


def paste_quad(target, texture, dest, side_coordinate, shade):
    ox, oy = max(0, int(dest[:,0].min())-1), max(0, int(dest[:,1].min())-1)
    ex, ey = min(w, int(dest[:,0].max())+2), min(h, int(dest[:,1].max())+2)
    ab, ad = dest[1]-dest[0], dest[3]-dest[0]
    if ex<=ox or ey<=oy or abs(ab[0]*ad[1]-ab[1]*ad[0])<.12:
        return
    source = np.array(((side_coordinate[0], 0), (side_coordinate[1], 0),
                       (side_coordinate[1], 255), (side_coordinate[0], 255)))
    a, b = [], []
    for (x,y),(u,v) in zip(dest - [ox,oy],source):
        a.extend([[x,y,1,0,0,0,-x*u,-y*u], [0,0,0,x,y,1,-x*v,-y*v]])
        b.extend((u,v))
    try:
        matrix = np.linalg.solve(a,b)
    except np.linalg.LinAlgError:
        return
    out = texture.transform((ex-ox,ey-oy), Image.Transform.PERSPECTIVE, tuple(matrix), Image.Resampling.BILINEAR)
    out = Image.blend(out, Image.new("RGB", out.size, "#322521"), shade)
    mask = Image.new("L", out.size)
    ImageDraw.Draw(mask).polygon([tuple(p) for p in dest-[ox,oy]], fill=255)
    target.paste(out, (ox,oy), mask)


front, back = flatten(base,right), flatten(base,left)
book = Image.new("RGBA", (w*5,h*3))
region_y, region_x = np.mgrid[:h,:w]
feather = smooth(np.minimum(np.minimum(region_x,w-1-region_x),np.minimum(region_y,h-1-region_y))/8)


def spine_point(s, v, p):
    angle=pi*p + sin(pi*p)*(s-.42)*.86
    f=(1-cos(angle))/2
    top=right[0]+((1-f)*(right[1]-right[0])+f*(left[1]-left[0]))*s
    lower=right[3]+((1-f)*(right[2]-right[3])+f*(left[2]-left[3]))*s
    point=(1-v)*top+v*lower
    point[1]-=sin(angle)*(103-21*v)*s
    return point-np.array(book_box[:2])


for i in range(1,15):
    p=i/14
    frame=paper_new.copy()
    if i<14:
        shadow=Image.new("L",(w,h))
        quad=[spine_point(s,v,p)+[4,12] for s,v in ((0,0),(1,0),(1,1),(0,1))]
        ImageDraw.Draw(shadow).polygon([tuple(z) for z in quad],fill=int(92*sin(pi*p)))
        frame.paste("#30221c", (0,0,w,h), shadow.filter(ImageFilter.GaussianBlur(14)))
        for strip in range(19):
            u0=strip/19
            u1=min(1,(strip+1.055)/19)
            strip_quad=np.array([spine_point(s,v,p) for s,v in ((u0,0),(u1,0),(u1,1),(u0,1))])
            rear=cos(pi*p+sin(pi*p)*((u0+u1)*.5-.42)*.86)<0
            shade=.12 + .19*sin(pi*p) + .08*sin(pi*u0) if rear else .14*sin(pi*p)
            paste_quad(frame,back if rear else front,strip_quad,(383*u0,383*u1),shade)
    # Keep only changed pixels, preventing a tile edge when the preview is active.
    change=np.max(np.abs(np.asarray(frame,dtype=float)[:,:,:3]-np.asarray(paper_base,dtype=float)[:,:,:3]),axis=2)
    frame.putalpha(alpha(feather*smooth(change/3)))
    book.paste(frame, (i%5*w,i//5*h))
book.save(art / "studio-page-turn.webp", quality=87, method=6)
print("Packed photographic cup, buttons and 15 page frames.")
