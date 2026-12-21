// Original illustrated surface patterns. Run once at authoring time. Each
// panel has a dark perimeter to keep neighbouring colours out of mip levels.
import { chromium } from 'playwright'
import { mkdirSync, writeFileSync } from 'node:fs'
const browser = await chromium.launch({ executablePath: '/usr/bin/chromium' })
try {
  const page = await browser.newPage()
  const encoded = await page.evaluate(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 1024
    canvas.height = 768
    const ctx = canvas.getContext('2d')
    const wine = '#88253a',
      blue = '#132854',
      gold = '#edb961',
      ivory = '#ffecc2',
      forest = '#35857e'
    let seed = 47
    const rand = () =>
      (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
    function tile(x, y, w, h, color, paint) {
      ctx.save()
      ctx.translate(x, y)
      ctx.beginPath()
      ctx.rect(0, 0, w, h)
      ctx.clip()
      ctx.fillStyle = color
      ctx.fillRect(0, 0, w, h)
      paint(w, h)
      ctx.restore()
    }
    function path(data, color, width = 0) {
      const p = new Path2D(data)
      if (width) {
        ctx.strokeStyle = color
        ctx.lineWidth = width
        ctx.stroke(p)
      } else {
        ctx.fillStyle = color
        ctx.fill(p)
      }
    }
    function dot(x, y, r, color) {
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.arc(x, y, r, 0, Math.PI * 2)
      ctx.fill()
    }
    function at(x, y, r, fn) {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(r)
      fn()
      ctx.restore()
    }
    function rect(w, h, s, color, width = 1) {
      ctx.lineWidth = width
      ctx.strokeStyle = color
      ctx.strokeRect(s, s, w - 2 * s, h - 2 * s)
    }
    function blossom(x, y, r, col = gold) {
      for (let i = 0; i < 8; i++)
        at(x, y, (i * Math.PI) / 4, () => {
          ctx.scale(r / 20, r / 20)
          path('M0 -2 Q-6 -11 0 -20 Q6 -11 0 -2', i % 2 ? col : ivory)
          path('M0 -5 L0 -14', '#6a3930', 1.5)
        })
      dot(x, y, r * 0.22, wine)
      dot(x, y, r * 0.11, gold)
    }
    function border(w, h, gap, step, r) {
      for (const [x, y, l, a] of [
        [gap, gap, w - 2 * gap, 0],
        [w - gap, gap, h - 2 * gap, Math.PI / 2],
        [w - gap, h - gap, w - 2 * gap, Math.PI],
        [gap, h - gap, h - 2 * gap, -Math.PI / 2],
      ]) {
        const n = Math.round(l / step),
          u = l / n
        at(x, y, a, () => {
          for (let i = 0; i < n; i++)
            at(u * i, 0, 0, () => {
              path(
                'M0 0 Q' + [u * 0.25, r * 1.7, u * 0.5, 0] + ' T' + [u, 0],
                gold,
                1.55,
              )
              for (const sign of [-1, 1])
                at(u / 2, 0, sign * 0.94, () =>
                  path(
                    'M0 0 Q-4 -8 0 -12 Q4 -8 0 0',
                    sign === 1 ? forest : ivory,
                  ),
                )
              blossom(0, 0, r, i % 2 ? gold : '#eb6852')
            })
        })
      }
    }
    function medallion(x, y, r) {
      at(x, y, 0, () => {
        for (const [scale, color] of [
          [1, gold],
          [0.96, blue],
          [0.9, '#b94b49'],
          [0.86, blue],
        ]) {
          let d = ''
          for (let i = 0; i < 32; i++) {
            const a = (i * Math.PI) / 16,
              b = r * scale * (i % 2 ? 0.76 : 1)
            d += (i ? 'L' : 'M') + [Math.cos(a) * b, Math.sin(a) * b]
          }
          path(d + 'Z', color)
        }
        for (let i = 0; i < 16; i++)
          at(0, 0, (i * Math.PI) / 8, () =>
            blossom(0, r * 0.637, r * 0.125, i % 2 ? forest : gold),
          )
        dot(0, 0, r * 0.514, gold)
        dot(0, 0, r * 0.477, wine)
        blossom(0, 0, r * 0.43)
      })
    }
    function damask(w, h, s, color) {
      for (let j = -1; j < h / s + 1; j++)
        for (let k = -1; k < w / s + 1; k++) {
          at((k + (j % 2) * 0.5) * s, j * s, 0, () => {
            ctx.scale(s / 64, s / 64)
            for (const a of [0, Math.PI])
              at(0, 0, a, () => {
                path(
                  'M0 32 C0 13 -32 19 -32 0 C-32 -19 0 -13 0 -32',
                  color,
                  1.55,
                )
                path(
                  'M0 18 Q-6 6 0 0 Q6 6 0 18 M-3 4 Q-18 4 -14 13 Q-10 9 -3 4 M3 4 Q18 4 14 13 Q10 9 3 4',
                  color,
                )
              })
          })
        }
    }
    tile(0, 0, 1024, 768, blue, () => {})
    tile(0, 0, 660, 460, '#8d2339', (w, h) => {
      damask(w, h, 39, '#bb4f43')
      rect(w, h, 29, blue, 38)
      for (const i of [6, 10, 14, 44, 48, 55, 59])
        rect(w, h, i, i === 48 ? ivory : gold, 2)
      border(w, h, 29, 43, 12)
      for (const x of [68, w - 68])
        for (const y of [68, h - 68]) {
          medallion(x, y, 55)
        }
      for (const x of [156, w - 156]) {
        medallion(x, 230, 75)
        for (const y of [105, 355]) blossom(x, y, 24)
      }
      medallion(330, 230, 143)
      for (const i of [-1, 1])
        for (const j of [-1, 1])
          at(330, 230, 0, () => {
            ctx.scale(i, j)
            path(
              'M18 132 Q83 161 127 90 Q145 53 102 55 C74 56 89 93 103 76',
              gold,
              4,
            )
            blossom(123, 98, 16)
            blossom(64, 137, 12)
          })
    })
    // Winter valley. Several ridges descend to a winding river and village.
    tile(664, 0, 360, 276, blue, (w, h) => {
      const sky = ctx.createLinearGradient(0, 0, 0, 190)
      sky.addColorStop(0, '#142459')
      sky.addColorStop(0.56, '#617fbb')
      sky.addColorStop(1, '#ffc9a2')
      ctx.fillStyle = sky
      ctx.fillRect(0, 0, w, h)
      for (let i = 0; i < 130; i++)
        dot(rand() * w, rand() * 112, 0.2 + rand() * 0.89, ivory)
      dot(253, 57, 24, ivory)
      for (let j = 0; j < 3; j++)
        for (let k = 0; k < 6; k++) {
          const x = k * 83 - 40 + rand() * 40,
            y = 79 + rand() * 44 + j * 31
          path(
            'M' + [x - 109, 224] + 'L' + [x, y] + 'L' + [x + 138, 224] + 'Z',
            ['#536697', '#384f81', '#213663'][j],
          )
          path(
            'M' +
              [x - 45, y + 38] +
              'L' +
              [x, y] +
              'L' +
              [x + 44, y + 32] +
              'l-36 -14 -6 17 -9 -11Z',
            '#d1dcec',
          )
        }
      path('M0 175 Q60 153 169 187 T360 156 V276 H0Z', '#9fbcdd')
      path(
        'M198 184 C75 209 296 192 137 236 L70 276 H204 C331 202 137 215 198 184',
        '#426aab',
      )
      for (let i = 0; i < 16; i++) {
        const x = 45 + rand() * 112,
          y = 181 + rand() * 27
        at(x, y, 0, () => {
          ctx.fillStyle = '#433653'
          ctx.fillRect(0, 0, 15, 11)
          path('M-3 0L7 -9 19 0Z', '#e3ecf5')
          for (const a of [3, 10]) {
            ctx.fillStyle = '#ffcb6a'
            ctx.fillRect(a, 3, 3, 5)
          }
        })
      }
      for (let i = 0; i < 26; i++) {
        const x = i % 2 ? 260 + rand() * 106 : rand() * 93,
          y = 207 + rand() * 75,
          r = rand() * 0.68 + 0.39
        at(x, y, 0, () => {
          ctx.scale(r, r)
          for (let j = 0; j < 7; j++) {
            const a = 6 + j * 3,
              b = -133 + j * 18
            path('M0 ' + b + 'l' + [-a, 41, a, -5, a, 5] + 'Z', '#102841')
            path('M0 ' + b + 'l' + [-a, 40, a - 2, -15] + 'Z', '#a8c2d9')
          }
        })
      }
      rect(w, h, 5, gold, 3)
      rect(w, h, 10, ivory)
    })
    tile(664, 280, 360, 180, '#13284b', (w, h) => {
      for (let i = 0; i < 220; i++)
        dot(rand() * w, rand() * h, rand() * 1.43, ivory)
      for (const x of [101, 259])
        at(x, 90, 0, () => {
          for (const r of [73, 68, 47, 26, 9]) {
            ctx.beginPath()
            ctx.arc(0, 0, r, 0, 2 * Math.PI)
            ctx.strokeStyle = gold
            ctx.lineWidth = 1.6
            ctx.stroke()
          }
          for (let i = 0; i < 12; i++)
            at(0, 0, (i * Math.PI) / 6, () => path('M0 0 V72', gold, 0.6))
          path('M-58 23L-41 -1 -23 6 -10 -35 17 -18 25 -34 51 21', ivory, 2)
          for (const [u, v] of [
            [-58, 23],
            [-41, -1],
            [-23, 6],
            [-10, -35],
            [17, -18],
            [25, -34],
            [51, 21],
          ])
            dot(u, v, 3, gold)
        })
      rect(w, h, 4, gold, 2)
    })
    for (const [x, w, c, f] of [
      [0, 400, blue, '#39588b'],
      [404, 304, wine, '#c2514f'],
    ])
      tile(x, 464, w, 304, c, (w, h) => {
        damask(w, h, 51, f)
        for (const i of [6, 10, 30, 34]) rect(w, h, i, gold, 2)
        border(w, h, 20, 44, 8)
        medallion(w / 2, h / 2, x ? 70 : 80)
        for (const sign of [-1, 1])
          at(w / 2, h / 2, 0, () => {
            ctx.scale(sign, 1)
            for (const a of [-1, 1])
              at(0, 0, 0, () => {
                ctx.scale(1, a)
                path('M-95 6C-64 15 -52 111 -10 78 Q15 52 -16 45', gold, 2)
                blossom(-83, 39, 13)
              })
          })
      })
    tile(712, 464, 156, 304, '#efe0bc', (w, h) => {
      for (const i of [5, 9, 22]) rect(w, h, i, '#ad8243', 1.7)
      for (const x of [15, w - 15])
        for (const y of [15, h - 15]) {
          dot(x, y, 12, blue)
          blossom(x, y, 10)
        }
      ctx.fillStyle = '#cfb791'
      ctx.fillRect(25, 26, w - 50, h - 52)
      ctx.fillStyle = '#f9ebd0'
      ctx.fillRect(27, 29, w - 54, h - 58)
    })
    tile(872, 464, 152, 304, '#69311d', (w, h) => {
      for (let i = 0; i < 160; i++)
        path(
          'M' + [i, 0] + 'q' + [rand() * 9, 90, 0, 195] + 't0 120',
          i % 2 ? '#793f29' : '#562114',
          1,
        )
      for (const i of [5, 10]) rect(w, h, i, gold, 2)
      for (const [s, c] of [
        [0, gold],
        [4, '#3d1d19'],
        [8, '#8f4a2a'],
        [11, '#4b251b'],
      ])
        at(76, 151, 0, () => {
          ctx.scale(1 - s / 60, 1 - s / 129)
          path('M-57 130V-64 Q-57 -106 0 -132 Q57 -106 57 -64V130Z', c)
        })
      medallion(76, 110, 34)
      path('M76 148V246 M51 174L76 207 101 174 M51 207L76 239 101 207', gold, 2)
    })
    const pixels = ctx.getImageData(0, 0, 1024, 768)
    for (let i = 0; i < pixels.data.length; i += 4) {
      const noise = (rand() - 0.5) * 14 + ((i >> 12) % 2 ? 3 : -3)
      for (let k = 0; k < 3; k++) pixels.data[i + k] += noise
    }
    ctx.putImageData(pixels, 0, 0)
    return canvas.toDataURL('image/jpeg', 0.92).split(',')[1]
  })
  mkdirSync('public/assets/residence', { recursive: true })
  writeFileSync(
    'public/assets/residence/patterns.jpg',
    Buffer.from(encoded, 'base64'),
  )
} finally {
  await browser.close()
}
