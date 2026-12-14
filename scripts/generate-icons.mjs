import { copyFile, mkdir } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const root = path.resolve(import.meta.dirname, '..')
const iconSource = path.join(root, 'scripts/icons/icon.svg')
const maskableSource = path.join(root, 'scripts/icons/icon-maskable.svg')
const publicDir = path.join(root, 'public')
const iconsDir = path.join(publicDir, 'icons')

await mkdir(iconsDir, { recursive: true })
await copyFile(iconSource, path.join(publicDir, 'favicon.svg'))

const jobs = [
  [iconSource, path.join(iconsDir, 'icon-192.png'), 192],
  [iconSource, path.join(iconsDir, 'icon-512.png'), 512],
  [maskableSource, path.join(iconsDir, 'icon-maskable-512.png'), 512],
  [iconSource, path.join(publicDir, 'apple-touch-icon.png'), 180],
  [iconSource, path.join(publicDir, 'favicon-32x32.png'), 32],
  [iconSource, path.join(publicDir, 'favicon-16x16.png'), 16],
]

for (const [source, destination, size] of jobs) {
  await sharp(source, { density: 384 })
    .resize(size, size)
    .png({ compressionLevel: 9 })
    .toFile(destination)
  console.log(`✓ ${path.relative(root, destination)} (${size}×${size})`)
}

await sharp(path.join(root, 'scripts/og-image.svg'))
  .resize(1200, 630)
  .png({ compressionLevel: 9 })
  .toFile(path.join(publicDir, 'og-image.png'))
console.log('✓ public/og-image.png (1200×630)')
console.log('✓ public/favicon.svg')
