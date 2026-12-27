/**
 * Generate simple tabBar PNG icons for WeChat mini-program.
 * Creates 81x81 line icons; colors must match tabBar in frontend/src/pages.json.
 */
const fs = require('fs')
const zlib = require('zlib')
const path = require('path')

const SIZE = 81

function crc32(buf) {
  let crc = 0xFFFFFFFF
  const table = new Int32Array(256)
  for (let i = 0; i < 256; i++) {
    let c = i
    for (let j = 0; j < 8; j++) {
      c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1)
    }
    table[i] = c
  }
  for (let i = 0; i < buf.length; i++) {
    crc = table[(crc ^ buf[i]) & 0xFF] ^ (crc >>> 8)
  }
  return (crc ^ 0xFFFFFFFF) >>> 0
}

function makeChunk(type, data) {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length, 0)
  const typeB = Buffer.from(type)
  const crcVal = crc32(Buffer.concat([typeB, data]))
  const crcB = Buffer.alloc(4)
  crcB.writeUInt32BE(crcVal, 0)
  return Buffer.concat([len, typeB, data, crcB])
}

function createPNG(width, height, colorFn) {
  const raw = Buffer.alloc((width * 4 + 1) * height)
  for (let y = 0; y < height; y++) {
    raw[y * (width * 4 + 1)] = 0 // filter: none
    for (let x = 0; x < width; x++) {
      const [r, g, b, a] = colorFn(x, y, width, height)
      const offset = y * (width * 4 + 1) + 1 + x * 4
      raw[offset] = r
      raw[offset + 1] = g
      raw[offset + 2] = b
      raw[offset + 3] = a
    }
  }

  const deflated = zlib.deflateSync(raw)

  const chunks = []
  chunks.push(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))

  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(width, 0)
  ihdr.writeUInt32BE(height, 4)
  ihdr[8] = 8  // bit depth
  ihdr[9] = 6  // RGBA
  chunks.push(makeChunk('IHDR', ihdr))
  chunks.push(makeChunk('IDAT', deflated))
  chunks.push(makeChunk('IEND', Buffer.alloc(0)))

  return Buffer.concat(chunks)
}

const OUT_DIR = path.join(__dirname, '..', 'frontend', 'src', 'static', 'tabbar')
const STROKE = 4.5

const COLORS = {
  '': [0x73, 0x72, 0x6c],
  '-active': [0xba, 0x56, 0x36],
}

// 以下函数返回点 (x, y) 到图形轮廓的距离
function toSegment(x, y, x1, y1, x2, y2) {
  const dx = x2 - x1, dy = y2 - y1
  const t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy)))
  return Math.hypot(x - x1 - t * dx, y - y1 - t * dy)
}

function toCircle(x, y, cx, cy, r) {
  return Math.abs(Math.hypot(x - cx, y - cy) - r)
}

function toRoundedRect(x, y, cx, cy, halfW, halfH, r) {
  const qx = Math.abs(x - cx) - halfW + r
  const qy = Math.abs(y - cy) - halfH + r
  return Math.abs(Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r)
}

/** 上半圆弧，两端垂直向下延伸到 bottom */
function toArch(x, y, cx, cy, r, bottom) {
  if (y <= cy) return toCircle(x, y, cx, cy, r)
  return Math.min(toSegment(x, y, cx - r, cy, cx - r, bottom), toSegment(x, y, cx + r, cy, cx + r, bottom))
}

const SHAPES = {
  // 带盖的汤锅
  menu: (x, y) => Math.min(
    toSegment(x, y, 10, 34, 71, 34),
    toSegment(x, y, 18, 34, 18, 56),
    toSegment(x, y, 63, 34, 63, 56),
    toSegment(x, y, 26, 65, 55, 65),
    x < 26 && y > 56 ? toCircle(x, y, 27, 56, 9) : Infinity,
    x > 55 && y > 56 ? toCircle(x, y, 54, 56, 9) : Infinity,
    toSegment(x, y, 24, 23, 57, 23),
    toSegment(x, y, 40.5, 14, 40.5, 23),
  ),
  // 清单
  order: (x, y) => Math.min(
    toRoundedRect(x, y, 40.5, 40.5, 23, 28, 7),
    toSegment(x, y, 29, 30, 52, 30),
    toSegment(x, y, 29, 41, 52, 41),
    toSegment(x, y, 29, 52, 42, 52),
  ),
  // 人像
  my: (x, y) => Math.min(
    toCircle(x, y, 40.5, 26, 12.5),
    toArch(x, y, 40.5, 68, 24, 69),
  ),
}

for (const [name, distance] of Object.entries(SHAPES)) {
  for (const [suffix, color] of Object.entries(COLORS)) {
    const png = createPNG(SIZE, SIZE, (px, py) => {
      // 边缘一个像素内渐变，避免锯齿
      const coverage = Math.max(0, Math.min(1, STROKE / 2 + 0.5 - distance(px + 0.5, py + 0.5)))
      return [...color, Math.round(coverage * 255)]
    })
    fs.writeFileSync(path.join(OUT_DIR, `${name}${suffix}.png`), png)
    console.log(`Created ${name}${suffix}.png (${png.length} bytes)`)
  }
}
