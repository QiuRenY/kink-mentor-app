from PIL import Image, ImageDraw, ImageFont
import math
import os

def draw_rounded_rect(draw, xy, radius, fill):
    x0, y0, x1, y1 = xy
    draw.rectangle([x0 + radius, y0, x1 - radius, y1], fill=fill)
    draw.rectangle([x0, y0 + radius, x1, y1 - radius], fill=fill)
    draw.pieslice([x0, y0, x0 + 2*radius, y0 + 2*radius], 180, 270, fill=fill)
    draw.pieslice([x1 - 2*radius, y0, x1, y0 + 2*radius], 270, 360, fill=fill)
    draw.pieslice([x0, y1 - 2*radius, x0 + 2*radius, y1], 90, 180, fill=fill)
    draw.pieslice([x1 - 2*radius, y1 - 2*radius, x1, y1], 0, 90, fill=fill)

def create_icon(size, output_path):
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # Background with gradient effect (purple)
    for i in range(size):
        ratio = i / size
        r = int(108 + (162 - 108) * ratio)
        g = int(92 + (155 - 92) * ratio)
        b = int(231 + (254 - 231) * ratio)
        draw.line([(0, i), (size, i)], fill=(r, g, b, 255))
    
    # Create mask for rounded corners
    mask = Image.new('L', (size, size), 0)
    mask_draw = ImageDraw.Draw(mask)
    corner_radius = int(size * 0.21)
    draw_rounded_rect(mask_draw, (0, 0, size, size), corner_radius, 255)
    
    # Apply mask
    img.putalpha(mask)
    
    # Speech bubble
    bubble_padding = int(size * 0.25)
    bubble_top = int(size * 0.23)
    bubble_bottom = int(size * 0.63)
    bubble_left = bubble_padding
    bubble_right = size - bubble_padding
    bubble_corner = int(size * 0.06)
    
    # Bubble body
    draw_rounded_rect(draw, (bubble_left, bubble_top, bubble_right, bubble_bottom), bubble_corner, (255, 255, 255, 245))
    
    # Bubble tail
    tail_x = int(size * 0.38)
    tail_y = bubble_bottom
    tail_points = [
        (tail_x, tail_y - 2),
        (tail_x + int(size * 0.08), tail_y + int(size * 0.09)),
        (tail_x + int(size * 0.15), tail_y - 2),
    ]
    draw.polygon(tail_points, fill=(255, 255, 255, 245))
    
    # Heart inside bubble
    heart_cx = size // 2
    heart_cy = int(size * 0.41)
    heart_size = int(size * 0.14)
    
    # Draw heart using two circles and a triangle
    r = heart_size // 2
    draw.ellipse([heart_cx - heart_size, heart_cy - r, heart_cx, heart_cy + r], fill=(108, 92, 231, 230))
    draw.ellipse([heart_cx, heart_cy - r, heart_cx + heart_size, heart_cy + r], fill=(108, 92, 231, 230))
    draw.polygon([
        (heart_cx - heart_size, heart_cy + 2),
        (heart_cx + heart_size, heart_cy + 2),
        (heart_cx, heart_cy + heart_size + int(r * 0.6))
    ], fill=(108, 92, 231, 230))
    
    # Whisper sound waves
    wave_y_base = int(size * 0.74)
    for wave_i in range(3):
        wave_y = wave_y_base + wave_i * int(size * 0.04)
        wave_alpha = int(150 - wave_i * 40)
        wave_width = int(size * (0.55 - wave_i * 0.08))
        wave_start_x = (size - wave_width) // 2
        wave_amplitude = int(size * 0.015)
        
        points = []
        for x in range(0, wave_width, 2):
            px = wave_start_x + x
            py = wave_y + int(wave_amplitude * math.sin(x / wave_width * math.pi * 2))
            points.append((px, py))
        
        if len(points) > 1:
            draw.line(points, fill=(255, 255, 255, wave_alpha), width=max(1, int(size * 0.006)))
    
    img.save(output_path, 'PNG')
    print(f"Created {output_path} ({size}x{size})")

def create_avatar(size, output_path):
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # Circular background with gradient
    for y in range(size):
        for x in range(size):
            dx = x - size/2
            dy = y - size/2
            dist = math.sqrt(dx*dx + dy*dy)
            if dist <= size/2:
                ratio = dist / (size/2)
                r = int(108 + (162 - 108) * (y/size))
                g = int(92 + (155 - 92) * (y/size))
                b = int(231 + (254 - 231) * (y/size))
                img.putpixel((x, y), (r, g, b, 255))
    
    # Speech bubble
    pad = int(size * 0.25)
    bubble_top = int(size * 0.25)
    bubble_bottom = int(size * 0.62)
    draw_rounded_rect(draw, (pad, bubble_top, size - pad, bubble_bottom), int(size * 0.08), (255, 255, 255, 245))
    
    # Bubble tail
    tail_x = int(size * 0.37)
    draw.polygon([
        (tail_x, bubble_bottom - 2),
        (tail_x + int(size * 0.09), bubble_bottom + int(size * 0.1)),
        (tail_x + int(size * 0.17), bubble_bottom - 2),
    ], fill=(255, 255, 255, 245))
    
    # Heart
    hcx = size // 2
    hcy = int(size * 0.42)
    hs = int(size * 0.15)
    r = hs // 2
    draw.ellipse([hcx - hs, hcy - r, hcx, hcy + r], fill=(108, 92, 231, 230))
    draw.ellipse([hcx, hcy - r, hcx + hs, hcy + r], fill=(108, 92, 231, 230))
    draw.polygon([
        (hcx - hs, hcy + 2),
        (hcx + hs, hcy + 2),
        (hcx, hcy + hs + int(r * 0.6))
    ], fill=(108, 92, 231, 230))
    
    # Whisper waves
    wave_y_base = int(size * 0.76)
    for wi in range(2):
        wave_y = wave_y_base + wi * int(size * 0.05)
        wave_alpha = int(160 - wi * 50)
        wave_w = int(size * (0.5 - wi * 0.1))
        sx = (size - wave_w) // 2
        amp = int(size * 0.02)
        pts = []
        for x in range(0, wave_w, 2):
            px = sx + x
            py = wave_y + int(amp * math.sin(x / wave_w * math.pi * 2))
            pts.append((px, py))
        if len(pts) > 1:
            draw.line(pts, fill=(255, 255, 255, wave_alpha), width=max(1, int(size * 0.008)))
    
    img.save(output_path, 'PNG')
    print(f"Created {output_path} ({size}x{size})")

# Generate icons
base = r'C:\Users\qiu\.openclaw\workspace\kink-mentor-app\public'
create_icon(512, os.path.join(base, 'icon-512.png'))
create_icon(192, os.path.join(base, 'icon-192.png'))
create_icon(48, os.path.join(base, 'favicon.png'))
create_avatar(128, os.path.join(base, 'avatar-128.png'))

print("All icons generated!")
