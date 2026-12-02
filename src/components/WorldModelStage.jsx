import { useEffect, useRef, useState } from 'react'
import clsx from 'clsx'

import {
  ArrowRightIcon,
  DiffusionGlyph,
  JepaGlyph,
  MedAIGlyph,
  ThreeDVisionGlyph,
  WorldModelGlyph,
} from '@/components/Icons'

const MODES = [
  {
    id: 'world',
    label: 'World Models',
    Icon: WorldModelGlyph,
    title: 'TARDIS & STRIDE',
    desc: 'Spatio-temporal rollouts across observations, coordinates, and actions.',
    hint: 'Move pointer to steer',
    href: '#tardis-stride',
    linkLabel: 'View paper',
  },
  {
    id: 'jepa',
    label: 'JEPA',
    Icon: JepaGlyph,
    title: 'Health world models',
    desc: 'Joint-embedding predictions over longitudinal labs, imaging, and history.',
    hint: 'Move pointer vertically',
    href: '#experience',
    linkLabel: 'See role',
  },
  {
    id: '3d',
    label: '3D Vision',
    Icon: ThreeDVisionGlyph,
    title: 'DermDepth & D-Synth',
    desc: 'Monocular metric 3D geometry and surface normals from a single photo.',
    hint: 'Move pointer to orbit',
    href: '#dermdepth',
    linkLabel: 'View paper',
  },
  {
    id: 'diffusion',
    label: 'Diffusion',
    Icon: DiffusionGlyph,
    title: 'cgDDI & FEDD',
    desc: 'Controllable diffusion generation and features across diverse skin tones.',
    hint: 'Sweep pointer left to right',
    href: '#cgddi',
    linkLabel: 'View paper',
  },
  {
    id: 'med',
    label: 'Med AI',
    Icon: MedAIGlyph,
    title: 'HealNet & bioelectronics',
    desc: 'Self-supervised stage discovery and closed-loop wearable actuation.',
    hint: 'Move pointer to modulate',
    href: '#healnet',
    linkLabel: 'View paper',
  },
]

const CLAY = [223, 140, 104]
const GREEN = [121, 189, 139]
const BLUE = [106, 164, 232]
const SAND = [224, 220, 211]
const MUTED = [150, 156, 158]

function rgba(rgb, a) {
  const alpha = a < 0 ? 0 : a > 1 ? 1 : a
  return `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha.toFixed(3)})`
}

export function WorldModelStage() {
  const [modeId, setModeId] = useState('world')
  const wrapRef = useRef(null)
  const canvasRef = useRef(null)
  const modeRef = useRef('world')

  modeRef.current = modeId
  const activeMode = MODES.find((m) => m.id === modeId) || MODES[0]

  useEffect(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    if (!wrap || !canvas || !canvas.getContext) return

    const ctx = canvas.getContext('2d')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    let w = 0
    let h = 0
    let running = false
    let inView = true
    let rafId = 0
    let t0 = performance.now()

    // Smoothed pointer normalized in [-1, 1]
    let ptrActive = false
    let tx = 0
    let ty = 0
    let px = 0
    let py = 0

    // Pre-seeded deterministic diffusion particles
    const diffParticles = Array.from({ length: 168 }, (_, i) => {
      const cluster = i % 3
      const angle = ((i * 2.399963) % (Math.PI * 2))
      const rad = 0.25 + ((i * 37) % 100) / 135
      return {
        cluster,
        nx: ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1,
        ny: ((Math.sin(i * 78.233) * 19341.231) % 1 + 1) % 1,
        angle,
        rad,
        phase: (i * 0.43) % (Math.PI * 2),
        size: 1.8 + (i % 3) * 0.7,
      }
    })

    // Pre-seeded JEPA multimodal latent nodes
    const jepaCols = [0.16, 0.36, 0.56, 0.78]
    const jepaNodes = jepaCols.map((cx, colIdx) =>
      Array.from({ length: 5 }, (_, r) => ({
        cx,
        cy: 0.22 + (r / 4) * 0.56,
        phase: colIdx * 1.1 + r * 0.7,
      }))
    )

    function resize() {
      w = wrap.clientWidth
      h = wrap.clientHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      draw(performance.now())
    }

    // 1. World Models: Autonomous road-graph horizon + LiDAR ego-vehicle + branching rollouts + robot arm
    function drawWorldModels(t) {
      const horizonY = h * 0.33
      const vanishX = w * 0.5 + px * w * 0.08
      const steer = px * 0.65

      // Perspective road plane grid
      ctx.lineWidth = 1
      const lanes = 10
      for (let i = -lanes; i <= lanes; i++) {
        const bx = w * 0.5 + i * (w * 0.095)
        ctx.strokeStyle = rgba(MUTED, i === 0 ? 0.26 : 0.12)
        ctx.beginPath()
        ctx.moveTo(vanishX, horizonY)
        ctx.lineTo(bx, h)
        ctx.stroke()
      }

      const speed = (t * 0.42) % 1
      for (let k = 0; k < 10; k++) {
        const z = ((k + speed) / 10)
        const y = horizonY + Math.pow(z, 1.85) * (h - horizonY)
        ctx.strokeStyle = rgba(MUTED, 0.06 + z * 0.16)
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(w, y)
        ctx.stroke()
      }

      // Horizon line glow + subtle spatial coordinate markers along horizon
      const hg = ctx.createLinearGradient(0, horizonY - 24, 0, horizonY + 24)
      hg.addColorStop(0, rgba(CLAY, 0))
      hg.addColorStop(0.5, rgba(CLAY, 0.2))
      hg.addColorStop(1, rgba(CLAY, 0))
      ctx.fillStyle = hg
      ctx.fillRect(0, horizonY - 24, w, 48)

      for (let m = -5; m <= 5; m++) {
        const mx = vanishX + m * (w * 0.085)
        ctx.strokeStyle = rgba(SAND, 0.24)
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(mx, horizonY - 5)
        ctx.lineTo(mx, horizonY + 5)
        ctx.stroke()
      }

      // Left-side 3D spatial waypoint beacon ring (symmetric anchor balancing robot arm)
      if (w > 540) {
        const gx = w * 0.16
        const gy = h * 0.64
        const rPulse = 1 + 0.06 * Math.sin(t * 1.4)
        ctx.strokeStyle = rgba(BLUE, 0.42)
        ctx.lineWidth = 1.25
        ctx.beginPath()
        ctx.ellipse(gx, gy, 32 * rPulse, 13 * rPulse, 0, 0, Math.PI * 2)
        ctx.stroke()
        ctx.strokeStyle = rgba(GREEN, 0.6)
        ctx.beginPath()
        ctx.ellipse(gx, gy - 14, 18 * rPulse, 7.5 * rPulse, 0, 0, Math.PI * 2)
        ctx.stroke()
        ctx.strokeStyle = rgba(SAND, 0.3)
        ctx.beginPath()
        ctx.moveTo(gx, gy)
        ctx.lineTo(gx, gy - 42)
        ctx.stroke()
        ctx.fillStyle = rgba(GREEN, 0.92)
        ctx.beginPath()
        ctx.arc(gx, gy - 42, 3.8, 0, Math.PI * 2)
        ctx.fill()
      }

      // Ego-vehicle position
      const carX = w * 0.5 + px * w * 0.05
      const carY = h * 0.78

      // Expanding LiDAR perception rings from roof sensor
      for (let r = 0; r < 3; r++) {
        const phase = (t * 0.55 + r / 3) % 1
        const rx = 28 + phase * Math.min(w * 0.24, 210)
        const ry = rx * 0.34
        ctx.lineWidth = 1.2
        ctx.strokeStyle = rgba(BLUE, (1 - phase) * 0.55)
        ctx.beginPath()
        ctx.ellipse(carX, carY - 12, rx, ry, 0, Math.PI * 1.05, Math.PI * 1.95)
        ctx.stroke()
      }

      // Three counterfactual future rollout trajectories (baseline left, baseline right, optimal green center)
      const paths = [
        { offset: -0.22 + steer * 0.4, color: MUTED, dashed: true, alpha: 0.45, width: 1.4 },
        { offset: 0.22 + steer * 0.4, color: CLAY, dashed: true, alpha: 0.55, width: 1.5 },
        { offset: steer * 0.55, color: GREEN, dashed: false, alpha: 0.92, width: 2.4 },
      ]

      paths.forEach((p) => {
        ctx.save()
        if (p.dashed) ctx.setLineDash([5, 6])
        ctx.lineWidth = p.width
        ctx.strokeStyle = rgba(p.color, p.alpha)
        ctx.beginPath()
        ctx.moveTo(carX, carY - 14)
        const endX = vanishX + p.offset * w * 0.35
        const endY = horizonY + 18
        const cpX = carX + p.offset * w * 0.14
        const cpY = h * 0.56
        ctx.quadraticCurveTo(cpX, cpY, endX, endY)
        ctx.stroke()
        ctx.restore()

        // Predicted horizon state waypoints
        if (!p.dashed) {
          ;[0.32, 0.62, 0.92].forEach((u) => {
            const inv = 1 - u
            const wx = inv * inv * carX + 2 * inv * u * cpX + u * u * endX
            const wy = inv * inv * (carY - 14) + 2 * inv * u * cpY + u * u * endY
            ctx.fillStyle = rgba(GREEN, 0.95)
            ctx.beginPath()
            ctx.arc(wx, wy, 4, 0, Math.PI * 2)
            ctx.fill()
            ctx.strokeStyle = rgba(GREEN, 0.35)
            ctx.lineWidth = 1.2
            ctx.beginPath()
            ctx.arc(wx, wy, 9, 0, Math.PI * 2)
            ctx.stroke()
          })
        }
      })

      // Crisp autonomous vehicle wireframe
      ctx.save()
      ctx.translate(carX, carY)
      ctx.lineWidth = 1.6
      ctx.fillStyle = rgba(CLAY, 0.22)
      ctx.strokeStyle = rgba(CLAY, 0.95)
      ctx.beginPath()
      ctx.roundRect(-28, -16, 56, 30, 8)
      ctx.fill()
      ctx.stroke()
      ctx.strokeStyle = rgba(SAND, 0.7)
      ctx.beginPath()
      ctx.roundRect(-18, -11, 36, 16, 4)
      ctx.stroke()
      ctx.fillStyle = rgba(BLUE, 0.95)
      ctx.beginPath()
      ctx.arc(0, -4, 3.5, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()

      // Embodied robotics articulated 3-DOF arm silhouette (right horizon panel)
      if (w > 540) {
        const bx = w * 0.84
        const by = h * 0.78
        const q1 = -1.25 + Math.sin(t * 0.95) * 0.18 + py * 0.14
        const q2 = 0.85 + Math.cos(t * 0.95) * 0.22 - px * 0.18
        const sx = bx
        const sy = by - 12
        const ex = sx + Math.cos(q1) * 52
        const ey = sy + Math.sin(q1) * 52
        const wx = ex + Math.cos(q1 + q2) * 44
        const wy = ey + Math.sin(q1 + q2) * 44

        ctx.strokeStyle = rgba(CLAY, 0.72)
        ctx.fillStyle = rgba(CLAY, 0.18)
        ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.moveTo(bx - 22, by)
        ctx.lineTo(bx + 22, by)
        ctx.lineTo(bx + 14, by - 12)
        ctx.lineTo(bx - 14, by - 12)
        ctx.closePath()
        ctx.fill()
        ctx.stroke()

        ctx.lineWidth = 2.4
        ctx.beginPath()
        ctx.moveTo(sx, sy)
        ctx.lineTo(ex, ey)
        ctx.lineTo(wx, wy)
        ctx.stroke()

        const ga = q1 + q2
        const nx = -Math.sin(ga)
        const ny = Math.cos(ga)
        const fx = Math.cos(ga)
        const fy = Math.sin(ga)
        const jaw = 8 + Math.sin(t * 1.8) * 2.5
        ctx.lineWidth = 1.5
        ctx.strokeStyle = rgba(GREEN, 0.9)
        ctx.beginPath()
        ctx.moveTo(wx + nx * jaw, wy + ny * jaw)
        ctx.lineTo(wx - nx * jaw, wy - ny * jaw)
        ctx.moveTo(wx + nx * jaw, wy + ny * jaw)
        ctx.lineTo(wx + nx * jaw + fx * 15, wy + ny * jaw + fy * 15)
        ctx.moveTo(wx - nx * jaw, wy - ny * jaw)
        ctx.lineTo(wx - nx * jaw + fx * 15, wy - ny * jaw + fy * 15)
        ctx.stroke()

        ;[
          [sx, sy, CLAY],
          [ex, ey, CLAY],
          [wx, wy, GREEN],
        ].forEach(([jx, jy, col]) => {
          ctx.fillStyle = rgba(col, 0.95)
          ctx.beginPath()
          ctx.arc(jx, jy, 4, 0, Math.PI * 2)
          ctx.fill()
        })
      }
    }

    // 2. JEPA: Multimodal latent manifold -> predicted clinical trajectory horizons
    function drawJepa(t) {
      const steerY = py * h * 0.16

      // Subtle vertical temporal slice planes
      jepaCols.forEach((cx, ci) => {
        const x = cx * w
        ctx.strokeStyle = rgba(MUTED, ci === 2 ? 0.28 : 0.13)
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(x, h * 0.12)
        ctx.lineTo(x, h * 0.88)
        ctx.stroke()
      })

      // Latent predictor edges across time slices
      for (let c = 0; c < jepaNodes.length - 1; c++) {
        const left = jepaNodes[c]
        const right = jepaNodes[c + 1]
        left.forEach((a, i) => {
          right.forEach((b, j) => {
            if (Math.abs(i - j) > 1) return
            const ax = a.cx * w
            const ay = a.cy * h + Math.sin(t * 1.1 + a.phase) * 6
            const bx = b.cx * w
            const by =
              b.cy * h +
              Math.sin(t * 1.1 + b.phase) * 6 +
              (c === 2 ? steerY * 0.65 : 0)
            const pulse = 0.5 + 0.5 * Math.sin(t * 2.1 - c * 0.9 + i * 0.4)
            ctx.lineWidth = c === 2 ? 1.5 : 1.0
            ctx.strokeStyle = rgba(c === 2 ? GREEN : CLAY, 0.14 + pulse * 0.24)
            ctx.beginPath()
            ctx.moveTo(ax, ay)
            ctx.bezierCurveTo(
              ax + (bx - ax) * 0.5,
              ay,
              ax + (bx - ax) * 0.5,
              by,
              bx,
              by
            )
            ctx.stroke()
          })
        })
      }

      // Draw latent state nodes
      jepaNodes.forEach((col, ci) => {
        col.forEach((n) => {
          const x = n.cx * w
          const y =
            n.cy * h +
            Math.sin(t * 1.1 + n.phase) * 6 +
            (ci === 3 ? steerY * 0.65 : 0)
          const colRgb = ci === 3 ? GREEN : ci === 2 ? BLUE : CLAY
          ctx.fillStyle = rgba(colRgb, 0.9)
          ctx.beginPath()
          ctx.arc(x, y, ci === 3 ? 4.5 : 3.6, 0, Math.PI * 2)
          ctx.fill()
        })
      })

      // Forward trajectory confidence band extending to right edge
      const startX = jepaCols[2] * w
      const startY = h * 0.5
      const endX = w * 0.93
      const endOptY = h * 0.34 + steerY
      const endBaseY = h * 0.64 + steerY * 0.35

      // Confidence envelope fill
      ctx.fillStyle = rgba(GREEN, 0.11)
      ctx.beginPath()
      ctx.moveTo(startX, startY)
      ctx.quadraticCurveTo((startX + endX) / 2, endOptY - 18, endX, endOptY - 26)
      ctx.lineTo(endX, endOptY + 26)
      ctx.quadraticCurveTo((startX + endX) / 2, endOptY + 18, startX, startY)
      ctx.closePath()
      ctx.fill()

      // Baseline dashed drift
      ctx.save()
      ctx.setLineDash([5, 6])
      ctx.lineWidth = 1.4
      ctx.strokeStyle = rgba(MUTED, 0.55)
      ctx.beginPath()
      ctx.moveTo(startX, startY)
      ctx.quadraticCurveTo((startX + endX) / 2, h * 0.56, endX, endBaseY)
      ctx.stroke()
      ctx.restore()

      // Optimal predicted trajectory
      ctx.lineWidth = 2.4
      ctx.strokeStyle = rgba(GREEN, 0.95)
      ctx.beginPath()
      ctx.moveTo(startX, startY)
      ctx.quadraticCurveTo((startX + endX) / 2, (startY + endOptY) / 2 - 10, endX, endOptY)
      ctx.stroke()

      ctx.fillStyle = rgba(GREEN, 1)
      ctx.beginPath()
      ctx.arc(endX, endOptY, 5, 0, Math.PI * 2)
      ctx.fill()
    }

    // 3. 3D Vision: Metric 3D topographic surface mesh + animated surface normals
    function drawThreeDVision(t) {
      const yaw = px * 0.42 + Math.sin(t * 0.35) * 0.14
      const pitch = 0.64 + py * 0.18
      const cosY = Math.cos(yaw)
      const sinY = Math.sin(yaw)
      const cosP = Math.cos(pitch)
      const sinP = Math.sin(pitch)
      const scale = Math.min(w * 0.32, h * 0.68)

      const proj = (x, y, z) => {
        const x1 = x * cosY - z * sinY
        const z1 = x * sinY + z * cosY
        const y2 = y * cosP - z1 * sinP
        const z2 = y * sinP + z1 * cosP
        const f = 3.2 / (3.2 - z2 * 0.52)
        return { x: w * 0.5 + x1 * scale * f, y: h * 0.64 + y2 * scale * f }
      }

      const heightFn = (u, v) => {
        const r1 = u * u + v * v
        const peak1 = 0.58 * Math.exp(-r1 * 2.8)
        const r2 = (u - 0.55) * (u - 0.55) + (v + 0.35) * (v + 0.35)
        const peak2 = 0.24 * Math.exp(-r2 * 5.2)
        const ripple = 0.04 * Math.sin(u * 5.5 + t * 0.9) * Math.cos(v * 5.5)
        return -(peak1 + peak2 + ripple)
      }

      const N = 16
      const pts = []
      for (let i = 0; i <= N; i++) {
        const row = []
        const u = (i / N) * 2 - 1
        for (let j = 0; j <= N; j++) {
          const v = (j / N) * 2 - 1
          const y = heightFn(u, v)
          row.push({ p: proj(u, y, v), u, v, y })
        }
        pts.push(row)
      }

      // Draw wireframe surface mesh
      for (let i = 0; i <= N; i++) {
        for (let j = 0; j <= N; j++) {
          const cur = pts[i][j]
          const elev = Math.min(1, Math.max(0, -cur.y * 1.6))
          const col = [
            Math.round(CLAY[0] + (GREEN[0] - CLAY[0]) * elev),
            Math.round(CLAY[1] + (GREEN[1] - CLAY[1]) * elev),
            Math.round(CLAY[2] + (GREEN[2] - CLAY[2]) * elev),
          ]
          ctx.strokeStyle = rgba(col, 0.26 + elev * 0.45)
          ctx.lineWidth = 1
          if (i < N) {
            ctx.beginPath()
            ctx.moveTo(cur.p.x, cur.p.y)
            ctx.lineTo(pts[i + 1][j].p.x, pts[i + 1][j].p.y)
            ctx.stroke()
          }
          if (j < N) {
            ctx.beginPath()
            ctx.moveTo(cur.p.x, cur.p.y)
            ctx.lineTo(pts[i][j + 1].p.x, pts[i][j + 1].p.y)
            ctx.stroke()
          }
        }
      }

      // Sample crisp surface-normal vectors
      const eps = 0.03
      for (let i = 2; i <= N - 2; i += 3) {
        for (let j = 2; j <= N - 2; j += 3) {
          const cell = pts[i][j]
          const dydu = (heightFn(cell.u + eps, cell.v) - heightFn(cell.u - eps, cell.v)) / (2 * eps)
          const dydv = (heightFn(cell.u, cell.v + eps) - heightFn(cell.u, cell.v - eps)) / (2 * eps)
          const nx = dydu
          const ny = -1
          const nz = dydv
          const len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1
          const tip = proj(
            cell.u + (nx / len) * 0.16,
            cell.y + (ny / len) * 0.16,
            cell.v + (nz / len) * 0.16
          )
          ctx.strokeStyle = rgba(BLUE, 0.72)
          ctx.lineWidth = 1.25
          ctx.beginPath()
          ctx.moveTo(cell.p.x, cell.p.y)
          ctx.lineTo(tip.x, tip.y)
          ctx.stroke()
          ctx.fillStyle = rgba(GREEN, 0.92)
          ctx.beginPath()
          ctx.arc(tip.x, tip.y, 2.2, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    }

    // 4. Diffusion: Interactive denoising flow from Gaussian noise -> balanced structured clusters
    function drawDiffusion(t) {
      const denoise = ptrActive
        ? Math.min(1, Math.max(0, (px + 1) * 0.5))
        : 0.5 + 0.45 * Math.sin(t * 0.55)
      const ease = denoise * denoise * (3 - 2 * denoise)

      const centers = [
        { x: w * 0.28, y: h * 0.5, col: CLAY },
        { x: w * 0.5, y: h * 0.5, col: SAND },
        { x: w * 0.72, y: h * 0.5, col: GREEN },
      ]

      // Faint target ring guides as denoising converges
      centers.forEach((c) => {
        ctx.strokeStyle = rgba(c.col, 0.08 + ease * 0.28)
        ctx.lineWidth = 1.2
        ctx.beginPath()
        ctx.arc(c.x, c.y, Math.min(w * 0.09, 64), 0, Math.PI * 2)
        ctx.stroke()
      })

      diffParticles.forEach((p) => {
        const c = centers[p.cluster]
        const startX = (0.08 + p.nx * 0.84) * w + Math.sin(t + p.phase) * 8
        const startY = (0.14 + p.ny * 0.72) * h + Math.cos(t + p.phase) * 8
        const ringR = Math.min(w * 0.085, 60) * p.rad
        const ang = p.angle + t * 0.25 * (p.cluster === 1 ? -1 : 1)
        const targetX = c.x + Math.cos(ang) * ringR
        const targetY = c.y + Math.sin(ang) * ringR

        const x = startX + (targetX - startX) * ease
        const y = startY + (targetY - startY) * ease

        // Subtle score trail vector
        if (ease > 0.08 && ease < 0.96) {
          ctx.strokeStyle = rgba(c.col, 0.16)
          ctx.lineWidth = 0.9
          ctx.beginPath()
          ctx.moveTo(x + (startX - targetX) * 0.06, y + (startY - targetY) * 0.06)
          ctx.lineTo(x, y)
          ctx.stroke()
        }

        ctx.fillStyle = rgba(c.col, 0.38 + ease * 0.56)
        ctx.beginPath()
        ctx.arc(x, y, p.size, 0, Math.PI * 2)
        ctx.fill()
      })
    }

    // 5. Med AI: Physiological ECG/biomarker waveforms + closed-loop cellular healing rings
    function drawMedAI(t) {
      const splitX = w > 620 ? w * 0.64 : w * 0.94
      const midY = h * 0.5
      const ampMod = 1 + py * 0.28

      // Subtle oscilloscope grid
      ctx.strokeStyle = rgba(MUTED, 0.1)
      ctx.lineWidth = 1
      for (let gx = 40; gx < splitX; gx += 48) {
        ctx.beginPath()
        ctx.moveTo(gx, 24)
        ctx.lineTo(gx, h - 24)
        ctx.stroke()
      }
      for (let gy = 48; gy < h - 24; gy += 48) {
        ctx.beginPath()
        ctx.moveTo(24, gy)
        ctx.lineTo(splitX, gy)
        ctx.stroke()
      }

      // Secondary smooth biomarker harmonic curve
      ctx.lineWidth = 1.6
      ctx.strokeStyle = rgba(CLAY, 0.72)
      ctx.beginPath()
      for (let x = 24; x <= splitX; x += 4) {
        const u = (x - 24) / Math.max(1, splitX - 24)
        const y =
          midY +
          38 +
          Math.sin(u * 9 - t * 1.6) * 16 * ampMod +
          Math.cos(u * 4 + t * 0.9) * 8
        if (x === 24) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.stroke()

      // Primary ECG PQRST waveform
      ctx.lineWidth = 2.2
      ctx.strokeStyle = rgba(GREEN, 0.94)
      ctx.beginPath()
      const period = 150
      const scroll = (t * 85) % period
      for (let x = 24; x <= splitX; x += 2) {
        const phase = ((x + scroll) % period) / period
        let v = 0
        if (phase > 0.16 && phase < 0.24) {
          v = -10 * Math.sin(((phase - 0.16) / 0.08) * Math.PI)
        } else if (phase >= 0.28 && phase < 0.31) {
          v = 12 * ((phase - 0.28) / 0.03)
        } else if (phase >= 0.31 && phase < 0.35) {
          v = 12 - 74 * ((phase - 0.31) / 0.04)
        } else if (phase >= 0.35 && phase < 0.39) {
          v = -62 + 84 * ((phase - 0.35) / 0.04)
        } else if (phase >= 0.39 && phase < 0.43) {
          v = 22 * (1 - (phase - 0.39) / 0.04)
        } else if (phase > 0.54 && phase < 0.68) {
          v = -16 * Math.sin(((phase - 0.54) / 0.14) * Math.PI)
        }
        const y = midY - 10 + v * ampMod
        if (x === 24) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.stroke()

      // Right side: Closed-loop bioelectronic actuation & tissue-repair rings
      if (w > 620) {
        const cx = w * 0.82
        const cy = h * 0.5
        const maxR = Math.min(w * 0.13, h * 0.36)

        ;[1, 0.72, 0.46].forEach((frac, idx) => {
          const pulse = 1 + 0.035 * Math.sin(t * 2.0 - idx * 0.8)
          ctx.lineWidth = idx === 0 ? 1.5 : 1.2
          ctx.strokeStyle = rgba(idx === 2 ? GREEN : CLAY, 0.35 + idx * 0.22)
          ctx.beginPath()
          ctx.arc(cx, cy, maxR * frac * pulse, 0, Math.PI * 2)
          ctx.stroke()
        })

        // Orbiting ion-delivery electrodes around the wearable ring
        for (let k = 0; k < 6; k++) {
          const ang = (k / 6) * Math.PI * 2 + t * 0.35
          const ex = cx + Math.cos(ang) * maxR
          const ey = cy + Math.sin(ang) * maxR
          ctx.fillStyle = rgba(k % 2 === 0 ? BLUE : GREEN, 0.9)
          ctx.beginPath()
          ctx.arc(ex, ey, 3.5, 0, Math.PI * 2)
          ctx.fill()
        }

        ctx.fillStyle = rgba(GREEN, 0.22)
        ctx.beginPath()
        ctx.arc(cx, cy, maxR * 0.26, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    function draw(now) {
      if (!w || !h) return
      const t = reducedMotion.matches ? 2.4 : (now - t0) / 1000

      if (!ptrActive) {
        tx = Math.sin(t * 0.45) * 0.18
        ty = Math.cos(t * 0.35) * 0.12
      }
      px += (tx - px) * 0.08
      py += (ty - py) * 0.08

      ctx.clearRect(0, 0, w, h)

      const mode = modeRef.current
      if (mode === 'world') drawWorldModels(t)
      else if (mode === 'jepa') drawJepa(t)
      else if (mode === '3d') drawThreeDVision(t)
      else if (mode === 'diffusion') drawDiffusion(t)
      else drawMedAI(t)
    }

    function loop(now) {
      if (!running) return
      draw(now)
      rafId = requestAnimationFrame(loop)
    }

    function start() {
      if (running || reducedMotion.matches) return
      running = true
      rafId = requestAnimationFrame(loop)
    }

    function stop() {
      running = false
      cancelAnimationFrame(rafId)
    }

    const onPointerMove = (e) => {
      const rect = wrap.getBoundingClientRect()
      tx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1
      ty = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1
      ptrActive = true
      if (reducedMotion.matches) draw(performance.now())
    }

    const onPointerLeave = () => {
      ptrActive = false
    }

    wrap.addEventListener('pointermove', onPointerMove)
    wrap.addEventListener('pointerleave', onPointerLeave)

    resize()

    let ro = null
    if ('ResizeObserver' in window) {
      ro = new ResizeObserver(resize)
      ro.observe(wrap)
    } else {
      window.addEventListener('resize', resize)
    }

    const onVisibility = () => {
      if (document.hidden) stop()
      else if (inView) start()
    }
    document.addEventListener('visibilitychange', onVisibility)

    let io = null
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver((entries) => {
        inView = entries[0].isIntersecting
        if (inView && !document.hidden) start()
        else stop()
      })
      io.observe(wrap)
    } else {
      start()
    }

    return () => {
      stop()
      wrap.removeEventListener('pointermove', onPointerMove)
      wrap.removeEventListener('pointerleave', onPointerLeave)
      document.removeEventListener('visibilitychange', onVisibility)
      if (ro) ro.disconnect()
      else window.removeEventListener('resize', resize)
      if (io) io.disconnect()
    }
  }, [])

  // Redraw immediately on mode change when reduced motion is enabled
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const event = new Event('resize')
    window.dispatchEvent(event)
  }, [modeId])

  return (
    <div className="wm-stage">
      <div className="wm-stage-bar">
        <div
          className="wm-segmented"
          role="tablist"
          aria-label="Interactive research domains"
        >
          {MODES.map(({ id, label, Icon }) => {
            const active = modeId === id
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                className={clsx('wm-tab', active && 'is-active')}
                onClick={() => setModeId(id)}
              >
                <Icon className="h-4 w-4" />
                <span>{label}</span>
              </button>
            )
          })}
        </div>

        <a href={activeMode.href} className="wm-stage-jump">
          <span>{activeMode.linkLabel}</span>
          <ArrowRightIcon className="h-4 w-4" />
        </a>
      </div>

      <div className="wm-canvas-wrap" ref={wrapRef}>
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={`${activeMode.label}: ${activeMode.desc}`}
        />
      </div>

      <div className="wm-stage-caption">
        <span>
          <strong>{activeMode.title}</strong>: {activeMode.desc}
        </span>
        <span className="wm-stage-hint">{activeMode.hint}</span>
      </div>
    </div>
  )
}
