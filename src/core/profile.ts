import type { WebGLRenderer } from 'three'

// Bounded samples for an opt-in device walk. No server or persistent storage.
export class Samples {
  private data: Float32Array
  count = 0
  constructor(size = 72000) {
    this.data = new Float32Array(size)
  }
  add(value: number) {
    this.data[this.count++ % this.data.length] = value
  }
  report() {
    const values = this.data.slice(0, this.count).sort()
    const n = values.length
    if (!n) return { n }
    const mean = values.reduce((total, v) => total + v, 0) / n
    return {
      n,
      mean,
      p95: values[Math.ceil(n * 0.95) - 1],
      p99: values[Math.ceil(n * 0.99) - 1],
      peak: values[n - 1],
    }
  }
}

export function recordWalk(
  renderer: WebGLRenderer,
  dialog: HTMLDialogElement,
  fixed: boolean,
) {
  const gl = renderer.getContext()
  const debug = gl.getExtension('WEBGL_debug_renderer_info')
  const device = debug
    ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)
    : 'unknown'
  const frame = new Samples(),
    calls = new Samples(),
    triangles = new Samples()
  const clock = new Samples(4096)
  const hour = dialog.querySelector<HTMLInputElement>('#hour')!
  let inputTime: number | undefined
  hour.addEventListener('input', () => {
    inputTime ??= performance.now()
  })
  const changes: { ms: number; state: string }[] = []
  let last: number | undefined
  let firstRenderMs: number | undefined
  let previous = ''
  const save = document.createElement('button')
  save.type = 'button'
  save.textContent = 'Save walk report'
  dialog.querySelector('button')!.before(save)
  document.addEventListener('visibilitychange', () => {
    last = undefined
  })
  save.onclick = () => {
    const intervalsMs = frame.report()
    const report = {
      browser: navigator.userAgent,
      device,
      dpr: devicePixelRatio,
      firstRenderMs,
      note: 'Visible consecutive animation frames only. Up to 72000 latest samples. Counts include all visible submissions. Startup ends at first render submission.',
      intervalsMs,
      meanFps: intervalsMs.mean ? 1000 / intervalsMs.mean : null,
      clockInputToSubmissionMs: clock.report(),
      calls: calls.report(),
      triangles: triangles.report(),
      memory: renderer.info.memory,
      programs: renderer.info.programs?.length,
      changes,
    }
    const a = document.createElement('a')
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' }),
    )
    a.download = 'Moonpine-walk.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 30000)
  }
  return (now: number, rendered: boolean, paused: boolean, state: string) => {
    if (rendered && firstRenderMs === undefined)
      firstRenderMs = performance.now()
    if (!rendered || document.hidden) {
      last = undefined
      return
    }
    if (inputTime !== undefined) {
      clock.add(performance.now() - inputTime)
      inputTime = undefined
    }
    const label = [
      gl.drawingBufferWidth,
      gl.drawingBufferHeight,
      state,
      fixed ? 'fixed' : paused ? 'paused' : 'live',
    ].join(' ')
    if (previous !== label) {
      if (changes.length < 2048) changes.push({ ms: now, state: label })
      previous = label
    }
    if (!fixed && !paused && last !== undefined && now > last)
      frame.add(now - last)
    last = fixed || paused ? undefined : now
    calls.add(renderer.info.render.calls)
    triangles.add(renderer.info.render.triangles)
  }
}
