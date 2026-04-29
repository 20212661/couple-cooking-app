/**
 * Generate simple tabBar PNG icons for WeChat mini-program.
 * Creates 81x81 grayscale icons with simple shapes.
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

// Circle helper
function inCircle(x, y, cx, cy, r) {
  return ((x - cx) ** 2 + (y - cy) ** 2) <= r ** 2
}

// Rounded rect helper
function inRoundedRect(x, y, x1, y1, x2, y2, r) {
  if (x < x1 || x > x2 || y < y1 || y > y2) return false
  // Check corners
  const corners = [[x1 + r, y1 + r], [x2 - r, y1 + r], [x1 + r, y2 - r], [x2 - r, y2 - r]]
  for (const [cx, cy] of corners) {
    if ((x < x1 + r || x > x2 - r) && (y < y1 + r || y > y2 - r)) {
      if (!inCircle(x, y, cx, cy, r)) return false
    }
  }
  return true
}

const OUT_DIR = path.join(__dirname, '..', 'frontend', 'src', 'static', 'tabbar')

// Menu icon: fork and knife (simplified as a circle plate with lines)
function menuIcon(x, y, w, h) {
  const cx = w / 2, cy = h / 2
  // Outer circle (plate)
  if (inCircle(x, y, cx, cy, 32) && !inCircle(x, y, cx, cy, 28)) {
    return [153, 153, 153, 255] // #999
  }
  return [0, 0, 0, 0]
}

function menuIconActive(x, y, w, h) {
  const cx = w / 2, cy = h / 2
  if (inCircle(x, y, cx, cy, 32) && !inCircle(x, y, cx, cy, 28)) {
    return [255, 107, 129, 255] // #ff6b81
  }
  return [0, 0, 0, 0]
}

// Order icon: document with lines
function orderIcon(x, y, w, h) {
  const cx = w / 2, cy = h / 2
  const x1 = cx - 22, y1 = cy - 28, x2 = cx + 22, y2 = cy + 28
  if (inRoundedRect(x, y, x1, y1, x2, y2, 4)) {
    // Top line
    if (y > y1 + 10 && y < y1 + 14 && x > x1 + 8 && x < x2 - 8) return [153, 153, 153, 255]
    // Middle line
    if (y > y1 + 22 && y < y1 + 26 && x > x1 + 8 && x < x2 - 14) return [153, 153, 153, 255]
    // Bottom line
    if (y > y1 + 34 && y < y1 + 38 && x > x1 + 8 && x < x2 - 8) return [153, 153, 153, 255]
    // Last line
    if (y > y1 + 46 && y < y1 + 50 && x > x1 + 8 && x < x2 - 16) return [153, 153, 153, 255]
  }
  return [0, 0, 0, 0]
}

function orderIconActive(x, y, w, h) {
  const cx = w / 2, cy = h / 2
  const x1 = cx - 22, y1 = cy - 28, x2 = cx + 22, y2 = cy + 28
  if (inRoundedRect(x, y, x1, y1, x2, y2, 4)) {
    if (y > y1 + 10 && y < y1 + 14 && x > x1 + 8 && x < x2 - 8) return [255, 107, 129, 255]
    if (y > y1 + 22 && y < y1 + 26 && x > x1 + 8 && x < x2 - 14) return [255, 107, 129, 255]
    if (y > y1 + 34 && y < y1 + 38 && x > x1 + 8 && x < x2 - 8) return [255, 107, 129, 255]
    if (y > y1 + 46 && y < y1 + 50 && x > x1 + 8 && x < x2 - 16) return [255, 107, 129, 255]
  }
  return [0, 0, 0, 0]
}

// My icon: person silhouette
function myIcon(x, y, w, h) {
  const cx = w / 2, cy = h / 2
  // Head
  if (inCircle(x, y, cx, cy - 14, 12)) return [153, 153, 153, 255]
  // Body (half ellipse approximated)
  if (y > cy + 4) {
    const bodyW = 26
    const bodyH = 22
    const relY = (y - (cy + 4)) / bodyH
    if (relY <= 1) {
      const halfW = bodyW * Math.sqrt(1 - relY * relY)
      if (x > cx - halfW && x < cx + halfW) return [153, 153, 153, 255]
    }
  }
  return [0, 0, 0, 0]
}

function myIconActive(x, y, w, h) {
  const cx = w / 2, cy = h / 2
  if (inCircle(x, y, cx, cy - 14, 12)) return [255, 107, 129, 255]
  if (y > cy + 4) {
    const bodyW = 26, bodyH = 22
    const relY = (y - (cy + 4)) / bodyH
    if (relY <= 1) {
      const halfW = bodyW * Math.sqrt(1 - relY * relY)
      if (x > cx - halfW && x < cx + halfW) return [255, 107, 129, 255]
    }
  }
  return [0, 0, 0, 0]
}

const icons = [
  { name: 'menu.png', fn: menuIcon },
  { name: 'menu-active.png', fn: menuIconActive },
  { name: 'order.png', fn: orderIcon },
  { name: 'order-active.png', fn: orderIconActive },
  { name: 'my.png', fn: myIcon },
  { name: 'my-active.png', fn: myIconActive },
]

for (const icon of icons) {
  const png = createPNG(SIZE, SIZE, icon.fn)
  fs.writeFileSync(path.join(OUT_DIR, icon.name), png)
  console.log(`Created ${icon.name} (${png.length} bytes)`)
}
