/**
 * يولّد ملفات Lottie من نفس مسارات شخصية يُسر (src/components/Yosr.tsx).
 * التشغيل: npm run lottie
 */
import { writeFileSync } from 'node:fs'

const FPS = 60
const rgb = (hex) => [1, 3, 5].map((i) => +(parseInt(hex.slice(i, i + 2), 16) / 255).toFixed(3))

// ── أدوات التنسيق ──────────────────────────────────────────────────
const fix = (k) => ({ a: 0, k })
/** keys: [[frame, value], …] بحركة ناعمة */
const anim = (keys, linear) => ({
  a: 1,
  k: keys.map(([t, v], i) => {
    const s = Array.isArray(v) ? v : [v]
    return i === keys.length - 1 ? { t, s } : { t, s, i: { x: s.map(() => 0.6), y: s.map(() => (linear ? 0.6 : 1)) }, o: { x: s.map(() => 0.4), y: s.map(() => (linear ? 0.4 : 0)) } }
  }),
})
const val = (v) => (Array.isArray(v) && Array.isArray(v[0]) ? anim(v) : fix(v))

/** مسار SVG (M C L Z) إلى أشكال Lottie */
function path(d) {
  const shapes = []
  let cur
  for (const [, cmd, args] of d.matchAll(/([MCLZ])([^MCLZ]*)/g)) {
    const n = (args.match(/-?\d+(\.\d+)?/g) ?? []).map(Number)
    if (cmd === 'M') shapes.push((cur = { v: [[n[0], n[1]]], i: [[0, 0]], o: [[0, 0]], c: false }))
    if (cmd === 'L') for (let k = 0; k < n.length; k += 2) (cur.v.push([n[k], n[k + 1]]), cur.i.push([0, 0]), cur.o.push([0, 0]))
    if (cmd === 'C')
      for (let k = 0; k < n.length; k += 6) {
        const [px, py] = cur.v.at(-1)
        cur.o[cur.o.length - 1] = [n[k] - px, n[k + 1] - py]
        cur.v.push([n[k + 4], n[k + 5]])
        cur.i.push([n[k + 2] - n[k + 4], n[k + 3] - n[k + 5]])
        cur.o.push([0, 0])
      }
    if (cmd === 'Z') {
      cur.c = true
      const [a, z] = [cur.v[0], cur.v.at(-1)]
      if (cur.v.length > 1 && a[0] === z[0] && a[1] === z[1]) {
        cur.i[0] = cur.i.at(-1)
        for (const key of ['v', 'i', 'o']) cur[key].pop()
      }
    }
  }
  return shapes.map((k) => ({ ty: 'sh', ks: fix(k) }))
}
const ellipse = (x, y, w, h = w) => ({ ty: 'el', p: fix([x, y]), s: fix([w, h]) })
const fill = (hex, o = 100) => ({ ty: 'fl', c: fix([...rgb(hex), 1]), o: fix(o), r: 1 })
const stroke = (hex, w, o = 100) => ({ ty: 'st', c: fix([...rgb(hex), 1]), o: val(o), w: fix(w), lc: 2, lj: 2 })
const gradient = (stops, s, e) => ({ ty: 'gf', o: fix(100), r: 1, t: 1, s: fix(s), e: fix(e), g: { p: stops.length, k: fix(stops.flatMap(([at, hex]) => [at, ...rgb(hex)])) } })
const trim = (e) => ({ ty: 'tm', s: fix(0), e: val(e), o: fix(0), m: 1 })
const group = (...it) => ({ ty: 'gr', it: [...it, { ty: 'tr', p: fix([0, 0]), a: fix([0, 0]), s: fix([100, 100]), r: fix(0), o: fix(100) }] })

/** الطبقات تُكتب من الأمام إلى الخلف. pivot نقطة الدوران والتكبير، move الإزاحة عنها */
function comp(name, w, h, frames, layers) {
  const move = (p, [x, y], linear) => (p && Array.isArray(p[0]) ? anim(p.map(([t, [dx, dy]]) => [t, [x + dx, y + dy, 0]]), linear) : fix([x + (p?.[0] ?? 0), y + (p?.[1] ?? 0), 0]))
  const scale = (s) => (s && Array.isArray(s[0]) ? anim(s.map(([t, [a, b]]) => [t, [a, b, 100]])) : fix([...(s ?? [100, 100]), 100]))
  const json = {
    v: '5.13.0', fr: FPS, ip: 0, op: frames, w, h, nm: name, ddd: 0, assets: [],
    layers: layers.map((l, i) => {
      const pivot = l.pivot ?? [0, 0]
      return {
        ddd: 0, ind: i + 1, ty: 4, nm: l.nm, sr: 1, ip: 0, op: frames, st: 0, bm: 0,
        ks: { o: val(l.opacity ?? 100), r: val(l.rotate ?? 0), p: move(l.move, pivot, l.linear), a: fix([...pivot, 0]), s: scale(l.scale) },
        shapes: l.shapes,
      }
    }),
  }
  writeFileSync(new URL(`../src/assets/lottie/${name}.json`, import.meta.url), JSON.stringify(json))
}

// ── loading: يُسر يمشي بحقيبته ─────────────────────────────────────────
{
  const STEP = 44 // دورة خطوتين
  const TURNS = 4
  const END = STEP * TURNS
  /** يكرر مفاتيح دورة واحدة (0..1) على طول المشهد */
  const cycle = (keys) => [...Array(TURNS).keys()].flatMap((n) => keys.slice(0, -1).map(([t, v]) => [(n + t) * STEP, v])).concat([[END, keys.at(-1)[1]]])
  const bob = (up, extra = 0) => cycle([[0, [0, extra]], [0.25, [0, up]], [0.5, [0, extra]], [0.75, [0, up]], [1, [0, extra]]])

  const BODY = 'M217 127C246 125 275 125 303 125C355 128 385 170 393 227C397 255 398 285 396 315C395 375 375 402 343 412C315 419 290 420 257 420C225 420 195 419 172 412C135 398 120 365 118 320C117 290 117 262 118 233C122 175 155 130 217 127Z'
  const ARM = 'M147 295C157 300 158 318 156 335C150 365 140 398 116 398C97 398 90 380 93 358C98 330 118 300 147 295Z'
  const BAG = 'M150 235C85 238 61 262 59 300C57 315 57 325 57 335C59 358 72 370 97 372L150 372Z'
  const LEG_A = 'M172 405C166 425 166 440 173 448C180 456 190 458 201 458C213 458 223 455 229 445C234 435 234 425 234 405L234 385L172 385Z'
  const LEG_B = 'M280 405C279 425 279 436 285 446C291 455 300 458 312 458C324 458 335 455 341 446C346 437 346 425 343 405L343 385L280 385Z'
  const arm = gradient([[0, '#11a6e3'], [1, '#0579b8']], [120, 295], [130, 398])
  const bag = gradient([[0, '#165a90'], [1, '#0b3d6b']], [60, 240], [180, 340])
  const legs = fill('#036ba5')
  // قدم على الأرض تتأخر، ثم ترتفع وتتقدم
  const stepA = cycle([[0, [24, 0]], [0.5, [-24, 0]], [0.75, [2, -24]], [1, [24, 0]]])
  const stepB = cycle([[0, [-24, 0]], [0.25, [2, -24]], [0.5, [24, 0]], [1, [-24, 0]]])
  const squash = cycle([[0, [102, 97]], [0.25, [99, 102]], [0.5, [102, 97]], [0.75, [99, 102]], [1, [102, 97]]])
  const lean = cycle([[0, -1.5], [0.5, 1.5], [1, -1.5]])
  const base = { pivot: [257, 420], move: bob(-12), scale: squash, rotate: lean }

  comp('loading', 512, 512, END, [
    { nm: 'arm', pivot: [146, 300], move: bob(-12), rotate: cycle([[0, 20], [0.5, -16], [1, 20]]), shapes: [group(...path(ARM), arm)] },
    {
      nm: 'eyes', pivot: [279, 224], move: bob(-14, 1),
      scale: [[0, [100, 100]], [STEP * 1.6, [100, 100]], [STEP * 1.7, [100, 8]], [STEP * 1.8, [100, 100]], [END, [100, 100]]],
      shapes: [group(ellipse(240, 227, 21.6), ellipse(326, 220, 20.8), fill('#ffffff'))],
    },
    { nm: 'smile', move: bob(-14, 1), shapes: [group(...path('M256 257C256 253 258 252 262 252C279 254 297 253 313 248C317 247 319 249 319 253C317 272 305 285 288 285C270 285 258 273 256 257Z'), fill('#ffffff'))] },
    { nm: 'light', ...base, shapes: [group(ellipse(278, 374, 23.4), fill('#1bdc3e'))] },
    { nm: 'strap', ...base, shapes: [group(...path('M120 270C152 274 167 297 167 328C167 355 158 375 142 392'), stroke('#0f4a7a', 19))] },
    { nm: 'body', ...base, shapes: [group(...path(BODY), gradient([[0, '#14b9f4'], [0.45, '#078ccb'], [1, '#005a92']], [165, 140], [345, 420]))] },
    { nm: 'legA', move: stepA, shapes: [group(...path(LEG_A), legs)] },
    { nm: 'legB', move: stepB, shapes: [group(...path(LEG_B), legs)] },
    {
      // الحقيبة تتأخر قليلًا عن الجسم
      nm: 'bag', pivot: [150, 250], move: cycle([[0, [0, -5]], [0.25, [0, -2]], [0.5, [0, -5]], [0.75, [0, -2]], [1, [0, -5]]]), rotate: cycle([[0, 5], [0.25, -3], [0.5, 5], [0.75, -3], [1, 5]]),
      shapes: [group(...path(BAG), bag), group(...path('M87 256C85 222 95 205 126 205'), stroke('#165a90', 16.5))],
    },
    { nm: 'shadow', pivot: [257, 468], scale: cycle([[0, [100, 100]], [0.25, [86, 100]], [0.5, [100, 100]], [0.75, [86, 100]], [1, [100, 100]]]), shapes: [group(ellipse(257, 468, 260, 20), fill('#0a4a6e', 18))] },
    // الطريق يمر من تحته
    ...[0, 1, 2, 3].map((n) => {
      const from = 470
      const span = 440
      const at = (t) => from - ((t + n / 4) % 1) * span
      const wrap = (1 - n / 4) * END
      const keys = n === 0 ? [[0, [at(0), 0]], [END, [from - span, 0]]] : [[0, [at(0), 0]], [wrap - 1, [from - span, 0]], [wrap, [from, 0]], [END, [at(0), 0]]]
      const seen = n === 0 ? [[0, 0], [END * 0.15, 100], [END * 0.85, 100], [END, 0]] : [[0, 100], [wrap - 14, 100], [wrap - 1, 0], [wrap, 0], [Math.min(wrap + 14, END - 1), 100], [END, 100]]
      return { nm: `road${n}`, linear: true, move: keys, opacity: seen, shapes: [group(...path('M0 494L34 494'), stroke('#0a7cb3', 8, 45))] }
    }),
  ])
}

// ── success: دائرة وعلامة صح ───────────────────────────────────────────
comp('success', 100, 100, 54, [
  { nm: 'check', shapes: [group(...path('M30 52L44 66L71 37'), trim([[14, 0], [32, 100]]), stroke('#ffffff', 9))] },
  { nm: 'disc', pivot: [50, 50], scale: [[0, [0, 0]], [16, [112, 112]], [26, [100, 100]]], shapes: [group(ellipse(50, 50, 84), fill('#00863a'))] },
  { nm: 'ring', pivot: [50, 50], scale: [[12, [84, 84]], [40, [118, 118]]], opacity: [[0, 0], [12, 0], [15, 60], [40, 0]], shapes: [group(ellipse(50, 50, 84), stroke('#00bf4f', 4))] },
])

// ── send: طائرة ورقية تحمل الطلب ───────────────────────────────────────
{
  const END = 96
  const float = [[0, [0, 0]], [24, [10, -14]], [48, [0, 0]], [72, [-8, 12]], [END, [0, 0]]]
  const trail = (nm, d, delay) => ({
    nm, move: [[delay, [0, 0]], [delay + 40, [-70, 26]]], opacity: [[delay, 0], [delay + 10, 100], [delay + 40, 0]],
    shapes: [group(...path(d), stroke('#14a9e6', 9))],
  })
  comp('send', 400, 300, END, [
    { nm: 'fold', move: float, rotate: [[0, 0], [24, -4], [72, 3], [END, 0]], pivot: [210, 140], shapes: [group(...path('M320 60L190 166L196 232L226 190Z'), fill('#075f8b'))] },
    {
      nm: 'plane', move: float, rotate: [[0, 0], [24, -4], [72, 3], [END, 0]], pivot: [210, 140],
      shapes: [group(...path('M320 60L190 166L112 138Z'), fill('#14a9e6')), group(...path('M320 60L212 174L272 204Z'), fill('#0a7cb3'))],
    },
    trail('t1', 'M150 200L110 215', 0),
    trail('t2', 'M170 240L120 258', 20),
    trail('t3', 'M110 170L76 182', 44),
  ])
}
