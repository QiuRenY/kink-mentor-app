from PIL import Image, ImageDraw
import math, os

def create_launcher_icon(size, output_path):
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # Background gradient (purple)
    for y in range(size):
        ratio = y / size
        r = int(108 + (162 - 108) * ratio)
        g = int(92 + (155 - 92) * ratio)
        b = int(231 + (254 - 231) * ratio)
        draw.line([(0, y), (size, y)], fill=(r, g, b, 255))
    
    # Circular mask
    mask = Image.new('L', (size, size), 0)
    mask_draw = ImageDraw.Draw(mask)
    mask_draw.ellipse([0, 0, size, size], fill=255)
    img.putalpha(mask)
    
    # Speech bubble
    pad = int(size * 0.22)
    bubble_top = int(size * 0.22)
    bubble_bottom = int(size * 0.60)
    corner = int(size * 0.06)
    
    # Rounded rect for bubble
    x0, y0, x1, y1 = pad, bubble_top, size - pad, bubble_bottom
    draw.rectangle([x0 + corner, y0, x1 - corner, y1], fill=(255, 255, 255, 245))
    draw.rectangle([x0, y0 + corner, x1, y1 - corner], fill=(255, 255, 255, 245))
    draw.pieslice([x0, y0, x0 + 2*corner, y0 + 2*corner], 180, 270, fill=(255, 255, 255, 245))
    draw.pieslice([x1 - 2*corner, y0, x1, y0 + 2*corner], 270, 360, fill=(255, 255, 255, 245))
    draw.pieslice([x0, y1 - 2*corner, x0 + 2*corner, y1], 90, 180, fill=(255, 255, 255, 245))
    draw.pieslice([x1 - 2*corner, y1 - 2*corner, x1, y1], 0, 90, fill=(255, 255, 255, 245))
    
    # Bubble tail
    tail_x = int(size * 0.38)
    draw.polygon([
        (tail_x, bubble_bottom - 2),
        (tail_x + int(size * 0.08), bubble_bottom + int(size * 0.09)),
        (tail_x + int(size * 0.15), bubble_bottom - 2),
    ], fill=(255, 255, 255, 245))
    
    # Heart
    hcx = size // 2
    hcy = int(size * 0.39)
    hs = int(size * 0.13)
    r = hs // 2
    draw.ellipse([hcx - hs, hcy - r, hcx, hcy + r], fill=(108, 92, 231, 230))
    draw.ellipse([hcx, hcy - r, hcx + hs, hcy + r], fill=(108, 92, 231, 230))
    draw.polygon([
        (hcx - hs, hcy + 2),
        (hcx + hs, hcy + 2),
        (hcx, hcy + hs + int(r * 0.6))
    ], fill=(108, 92, 231, 230))
    
    # Whisper waves
    wave_y_base = int(size * 0.73)
    for wi in range(3):
        wave_y = wave_y_base + wi * int(size * 0.04)
        wave_alpha = int(150 - wi * 40)
        wave_w = int(size * (0.5 - wi * 0.08))
        sx = (size - wave_w) // 2
        amp = int(size * 0.015)
        pts = []
        for x in range(0, wave_w, 2):
            px = sx + x
            py = wave_y + int(amp * math.sin(x / wave_w * math.pi * 2))
            pts.append((px, py))
        if len(pts) > 1:
            draw.line(pts, fill=(255, 255, 255, wave_alpha), width=max(1, int(size * 0.006)))
    
    img.save(output_path, 'PNG')
    print(f'Created {output_path} ({size}x{size})')

base = r'C:\Users\qiu\.openclaw\workspace\kink-mentor-app\android\app\src\main\res'

# Android mipmap sizes
sizes = {
    'mipmap-mdpi': 48,
    'mipmap-hdpi': 72,
    'mipmap-xhdpi': 96,
    'mipmap-xxhdpi': 144,
    'mipmap-xxxhdpi': 192,
}

for folder, size in sizes.items():
    out_dir = os.path.join(base, folder)
    os.makedirs(out_dir, exist_ok=True)
    create_launcher_icon(size, os.path.join(out_dir, 'ic_launcher.png'))
    create_launcher_icon(size, os.path.join(out_dir, 'ic_launcher_round.png'))

print('All launcher icons created!')
