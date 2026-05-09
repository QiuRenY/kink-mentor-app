const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const svgPath = path.join(__dirname, 'public', 'icon.svg');
const svg = fs.readFileSync(svgPath);

const outDir = path.join(__dirname, 'public', 'icons');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

async function generate() {
  console.log('Generating icons...');

  // App icons - all sizes needed for iOS & Android
  const iconSizes = [
    // iOS
    { name: 'icon-20.png', size: 20 },
    { name: 'icon-20@2x.png', size: 40 },
    { name: 'icon-20@3x.png', size: 60 },
    { name: 'icon-29.png', size: 29 },
    { name: 'icon-29@2x.png', size: 58 },
    { name: 'icon-29@3x.png', size: 87 },
    { name: 'icon-40.png', size: 40 },
    { name: 'icon-40@2x.png', size: 80 },
    { name: 'icon-40@3x.png', size: 120 },
    { name: 'icon-60@2x.png', size: 120 },
    { name: 'icon-60@3x.png', size: 180 },
    { name: 'icon-76.png', size: 76 },
    { name: 'icon-76@2x.png', size: 152 },
    { name: 'icon-83.5@2x.png', size: 167 },
    { name: 'icon-1024.png', size: 1024 },
    // Android
    { name: 'mdpi-48.png', size: 48 },
    { name: 'hdpi-72.png', size: 72 },
    { name: 'xhdpi-96.png', size: 96 },
    { name: 'xxhdpi-144.png', size: 144 },
    { name: 'xxxhdpi-192.png', size: 192 },
    // PWA
    { name: 'icon-192.png', size: 192 },
    { name: 'icon-512.png', size: 512 },
  ];

  for (const { name, size } of iconSizes) {
    await sharp(svg).resize(size, size, { fit: 'cover' }).png().toFile(path.join(outDir, name));
    console.log(`  ✓ ${name} (${size}x${size})`);
  }

  // Also copy main ones to public root
  await sharp(svg).resize(192, 192).png().toFile(path.join(__dirname, 'public', 'icon-192.png'));
  await sharp(svg).resize(512, 512).png().toFile(path.join(__dirname, 'public', 'icon-512.png'));
  await sharp(svg).resize(32, 32).png().toFile(path.join(__dirname, 'public', 'favicon.png'));

  console.log('\nGenerating splash screens...');

  // Splash screens - gradient background + centered icon
  const splashSizes = [
    { name: 'splash-2732x2732.png', w: 2732, h: 2732 },  // iPad Pro 12.9"
    { name: 'splash-1290x2796.png', w: 1290, h: 2796 },  // iPhone 15 Pro Max
    { name: 'splash-1179x2556.png', w: 1179, h: 2556 },  // iPhone 15 Pro
    { name: 'splash-1170x2532.png', w: 1170, h: 2532 },  // iPhone 14
    { name: 'splash-1284x2778.png', w: 1284, h: 2778 },  // iPhone 14 Plus
    { name: 'splash-1125x2436.png', w: 1125, h: 2436 },  // iPhone X/XS
    { name: 'splash-828x1792.png', w: 828, h: 1792 },    // iPhone XR
    { name: 'splash-750x1334.png', w: 750, h: 1334 },    // iPhone 8
    { name: 'splash-1080x1920.png', w: 1080, h: 1920 },  // Android common
    { name: 'splash-1440x2560.png', w: 1440, h: 2560 },  // Android QHD
  ];

  // Create gradient background + centered icon for splash
  const iconSize = 300;
  const iconBuffer = await sharp(svg).resize(iconSize, iconSize).png().toBuffer();

  for (const { name, w, h } of splashSizes) {
    // Create gradient background (dark purple to darker purple)
    const background = Buffer.from(`
      <svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style="stop-color:#4c1d95"/>
            <stop offset="50%" style="stop-color:#3b0764"/>
            <stop offset="100%" style="stop-color:#1e1b4b"/>
          </linearGradient>
        </defs>
        <rect width="${w}" height="${h}" fill="url(#g)"/>
      </svg>
    `);

    // Calculate center position
    const left = Math.round((w - iconSize) / 2);
    const top = Math.round((h - iconSize) / 2) - 100; // slightly above center

    await sharp(background)
      .composite([{
        input: iconBuffer,
        left,
        top,
      }])
      .png()
      .toFile(path.join(outDir, name));

    console.log(`  ✓ ${name} (${w}x${h})`);
  }

  console.log('\nDone! All icons and splash screens generated.');
}

generate().catch(console.error);
