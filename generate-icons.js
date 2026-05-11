const { PNG } = require('pngjs');
const fs = require('fs');
const path = require('path');

function createIcon(size, isForeground = false) {
  const png = new PNG({ width: size, height: size });
  const s = size;
  const cx = s / 2;
  const cy = s * 0.45;

  // Helper to set pixel
  function setPixel(x, y, r, g, b, a) {
    if (x < 0 || x >= s || y < 0 || y >= s) return;
    const idx = (s * y + x) << 2;
    // Alpha blend
    const srcA = a / 255;
    const dstA = png.data[idx + 3] / 255;
    const outA = srcA + dstA * (1 - srcA);
    if (outA > 0) {
      png.data[idx] = Math.round((r * srcA + png.data[idx] * dstA * (1 - srcA)) / outA);
      png.data[idx + 1] = Math.round((g * srcA + png.data[idx + 1] * dstA * (1 - srcA)) / outA);
      png.data[idx + 2] = Math.round((b * srcA + png.data[idx + 2] * dstA * (1 - srcA)) / outA);
      png.data[idx + 3] = Math.round(outA * 255);
    }
  }

  // Fill background
  if (!isForeground) {
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        // Gradient from top-left to bottom-right
        const t = (x + y) / (s * 2);
        const r = Math.round(26 + (13 - 26) * t);
        const g = Math.round(10 + (5 - 10) * t);
        const b = Math.round(46 + (24 - 46) * t);
        
        // Subtle radial glow
        const dx = (x - cx) / s;
        const dy = (y - cy) / s;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const glow = Math.max(0, 1 - dist * 2) * 0.15;
        
        png.data[(s * y + x) << 2] = Math.min(255, r + Math.round(glow * 139));
        png.data[((s * y + x) << 2) + 1] = Math.min(255, g + Math.round(glow * 92));
        png.data[((s * y + x) << 2) + 2] = Math.min(255, b + Math.round(glow * 246));
        png.data[((s * y + x) << 2) + 3] = 255;
      }
    }
  }

  // Draw chain links (simplified pixel art)
  const linkSize = s * 0.18;
  const linkWidth = Math.max(2, s * 0.055);
  
  // Top chain link (oval)
  drawOval(png, cx - linkSize * 0.3, cy - linkSize * 0.15, linkSize * 0.5, linkSize * 0.35, -0.5, linkWidth, 200, 180, 255, 150, isForeground);
  
  // Bottom chain link (oval, interlocked)
  drawOval(png, cx + linkSize * 0.3, cy + linkSize * 0.25, linkSize * 0.5, linkSize * 0.35, -0.5, linkWidth, 200, 180, 255, 130, isForeground);

  // Draw "KM" text
  drawText(png, 'KM', cx, cy + s * 0.22, s * 0.22, 255, 255, 255, 240, isForeground);
  
  // Draw "MENTOR" tagline
  drawText(png, 'MENTOR', cx, cy + s * 0.38, s * 0.065, 200, 180, 255, 150, isForeground);

  return png;
}

function drawOval(png, cx, cy, rx, ry, angle, width, r, g, b, a, isForeground) {
  const s = png.width;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  
  for (let y = Math.floor(cy - ry - width); y <= Math.ceil(cy + ry + width); y++) {
    for (let x = Math.floor(cx - rx - width); x <= Math.ceil(cx + rx + width); x++) {
      if (x < 0 || x >= s || y < 0 || y >= s) continue;
      
      // Rotate point
      const dx = x - cx;
      const dy = y - cy;
      const rx2 = dx * cos + dy * sin;
      const ry2 = -dx * sin + dy * cos;
      
      // Check if on oval border
      const dist = Math.sqrt((rx2 / rx) ** 2 + (ry2 / ry) ** 2);
      const borderDist = Math.abs(dist - 1) * Math.max(rx, ry);
      
      if (borderDist < width / 2) {
        const alpha = Math.max(0, 1 - borderDist / (width / 2)) * a;
        if (isForeground) {
          setPixelDirect(png, x, y, r, g, b, alpha);
        } else {
          setPixelWithBlend(png, x, y, r, g, b, alpha);
        }
      }
    }
  }
}

function drawText(png, text, cx, cy, fontSize, r, g, b, a, isForeground) {
  const s = png.width;
  const charWidth = fontSize * 0.65;
  const charHeight = fontSize;
  const startX = cx - (text.length * charWidth) / 2;
  const startY = cy - charHeight / 2;
  
  // Simple bitmap font for KM and MENTOR
  const chars = {
    'K': [
      [1,0,0,1],
      [1,0,1,0],
      [1,1,0,0],
      [1,0,1,0],
      [1,0,0,1],
    ],
    'M': [
      [1,0,0,0,1],
      [1,1,0,1,1],
      [1,0,1,0,1],
      [1,0,0,0,1],
      [1,0,0,0,1],
    ],
    'E': [
      [1,1,1],
      [1,0,0],
      [1,1,0],
      [1,0,0],
      [1,1,1],
    ],
    'N': [
      [1,0,0,0,1],
      [1,1,0,0,1],
      [1,0,1,0,1],
      [1,0,0,1,1],
      [1,0,0,0,1],
    ],
    'T': [
      [1,1,1],
      [0,1,0],
      [0,1,0],
      [0,1,0],
      [0,1,0],
    ],
    'O': [
      [0,1,0],
      [1,0,1],
      [1,0,1],
      [1,0,1],
      [0,1,0],
    ],
    'R': [
      [1,1,0],
      [1,0,1],
      [1,1,0],
      [1,0,1],
      [1,0,1],
    ],
  };
  
  let offsetX = 0;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const bitmap = chars[char];
    if (!bitmap) continue;
    
    const bw = bitmap[0].length;
    const bh = bitmap.length;
    const scale = charHeight / bh;
    const charX = startX + offsetX;
    
    for (let by = 0; by < bh; by++) {
      for (let bx = 0; bx < bw; bx++) {
        if (bitmap[by][bx]) {
          const px = Math.floor(charX + bx * scale);
          const py = Math.floor(startY + by * scale);
          const ps = Math.ceil(scale);
          
          for (let dy = 0; dy < ps; dy++) {
            for (let dx = 0; dx < ps; dx++) {
              const x = px + dx;
              const y = py + dy;
              if (x >= 0 && x < s && y >= 0 && y < s) {
                if (isForeground) {
                  setPixelDirect(png, x, y, r, g, b, a);
                } else {
                  setPixelWithBlend(png, x, y, r, g, b, a);
                }
              }
            }
          }
        }
      }
    }
    
    offsetX += bw * scale + scale * 0.3;
  }
}

function setPixelDirect(png, x, y, r, g, b, a) {
  const idx = (png.width * y + x) << 2;
  png.data[idx] = r;
  png.data[idx + 1] = g;
  png.data[idx + 2] = b;
  png.data[idx + 3] = Math.round(a);
}

function setPixelWithBlend(png, x, y, r, g, b, a) {
  const idx = (png.width * y + x) << 2;
  const srcA = a / 255;
  const dstA = png.data[idx + 3] / 255;
  const outA = srcA + dstA * (1 - srcA);
  if (outA > 0) {
    png.data[idx] = Math.round((r * srcA + png.data[idx] * dstA * (1 - srcA)) / outA);
    png.data[idx + 1] = Math.round((g * srcA + png.data[idx + 1] * dstA * (1 - srcA)) / outA);
    png.data[idx + 2] = Math.round((b * srcA + png.data[idx + 2] * dstA * (1 - srcA)) / outA);
    png.data[idx + 3] = Math.round(outA * 255);
  }
}

// Generate all icons
const sizes = {
  'mipmap-mdpi': 48,
  'mipmap-hdpi': 72,
  'mipmap-xhdpi': 96,
  'mipmap-xxhdpi': 144,
  'mipmap-xxxhdpi': 192,
};

const androidBase = 'C:\\Users\\qiu\\.openclaw\\workspace\\kink-mentor-app\\android\\app\\src\\main\\res';

Object.entries(sizes).forEach(([folder, size]) => {
  const dir = path.join(androidBase, folder);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  // Full icon
  const icon = createIcon(size, false);
  const buffer = PNG.sync.write(icon);
  fs.writeFileSync(path.join(dir, 'ic_launcher.png'), buffer);
  fs.writeFileSync(path.join(dir, 'ic_launcher_round.png'), buffer);

  // Foreground
  const fg = createIcon(size, true);
  const fgBuffer = PNG.sync.write(fg);
  fs.writeFileSync(path.join(dir, 'ic_launcher_foreground.png'), fgBuffer);

  console.log(`${folder}: ${size}x${size} ✓`);
});

// Public icons
const publicDir = 'C:\\Users\\qiu\\.openclaw\\workspace\\kink-mentor-app\\public';

const favicon = createIcon(32, false);
fs.writeFileSync(path.join(publicDir, 'favicon.png'), PNG.sync.write(favicon));

const icon192 = createIcon(192, false);
fs.writeFileSync(path.join(publicDir, 'icon-192.png'), PNG.sync.write(icon192));

const icon512 = createIcon(512, false);
fs.writeFileSync(path.join(publicDir, 'icon-512.png'), PNG.sync.write(icon512));

console.log('');
console.log('Public icons ✓');
console.log('');
console.log('Done!');
