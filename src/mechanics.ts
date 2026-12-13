import {
  Color,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  InstancedMesh,
  Mesh,
  MeshStandardMaterial,
  Path,
  PerspectiveCamera,
  PMREMGenerator,
  Scene,
  Shape,
  TorusGeometry,
  WebGLRenderer,
  type BufferGeometry,
} from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { rearShock } from './models'

const tau = 2 * Math.PI
function ease(t: number) {
  t = Math.min(1, Math.max(0, t))
  return t * t * (3 - 2 * t)
}

// Model the hub, floating brake rotor, mounting hardware and caliper around a common axle.
function brake() {
  const assembly = new Group()
  const carrier = new Group(),
    rotor = new Group(),
    hat = new Group()
  const clamp = new Group(),
    lock = new Group(),
    hardware = new Group()
  assembly.add(carrier, rotor, hat, clamp, lock, hardware)
  const metal = (color: number, roughness = 0.26, metalness = 0.9) =>
    new MeshStandardMaterial({ color, roughness, metalness })
  const steel = metal(0xbbbdc2),
    graphite = metal(0x363639, 0.34),
    dark = metal(0x151619, 0.38, 0.7)
  const gold = metal(0xe3a54a, 0.25),
    red = metal(0xe31119, 0.23, 0.48),
    bright = metal(0xefeded, 0.23)
  const make = (
    group: Group,
    geo: BufferGeometry,
    mat: MeshStandardMaterial,
    z: number,
    x = 0,
    y = 0,
  ) => {
    const mesh = new Mesh(geo, mat)
    mesh.position.set(x, y, z)
    group.add(mesh)
    return mesh
  }
  const ring = (outer: number, inner: number, segments = 96) => {
    const shape = new Shape()
    for (let i = 0; i <= segments; i++) {
      const x = outer * Math.cos((tau * i) / segments),
        y = outer * Math.sin((tau * i) / segments)
      if (!i) shape.moveTo(x, y)
      else shape.lineTo(x, y)
    }
    if (inner) shape.holes.push(new Path().absarc(0, 0, inner, 0, tau, true))
    return shape
  }
  const solid = (shape: Shape, depth: number, bevel = 0.008) =>
    new ExtrudeGeometry(shape, {
      depth,
      curveSegments: 8,
      bevelEnabled: bevel > 0,
      bevelSegments: 2,
      bevelSize: bevel,
      bevelThickness: bevel,
    }).translate(0, 0, -depth / 2)
  const repeat = (
    count: number,
    r: number,
    fn: (x: number, y: number, a: number) => void,
    angle = 0,
  ) => {
    for (let i = 0; i < count; i++) {
      const a = angle + (i * tau) / count
      fn(r * Math.cos(a), r * Math.sin(a), a)
    }
  }
  // Two perforated braking surfaces with radial cooling vanes between them.
  const disk = ring(1.61, 0.99, 144)
  for (let row = 0; row < 4; row++) {
    repeat(
      26,
      1.08 + 0.143 * row,
      (x, y) => {
        const hole = new Path()
        for (let n = 0; n < 10; n++) {
          const px = x + 0.029 * Math.cos((-tau * n) / 10),
            py = y + 0.029 * Math.sin((-tau * n) / 10)
          if (n === 0) hole.moveTo(px, py)
          else hole.lineTo(px, py)
        }
        disk.holes.push(hole)
      },
      row * 0.043,
    )
  }
  const discGeometry = solid(disk, 0.055, 0.003)
  make(rotor, discGeometry, steel, 0.08)
  make(rotor, discGeometry, graphite, -0.08)
  const fin = new RoundedBoxGeometry(0.52, 0.03, 0.11, 1, 0.005)
  repeat(60, 1.31, (x, y, a) => {
    make(rotor, fin, graphite, 0, x, y).rotation.z = a + 0.21
  })
  for (const radius of [1.01, 1.14, 1.27, 1.44, 1.59]) {
    make(rotor, new TorusGeometry(radius, 0.003, 4, 128), graphite, 0.109)
  }
  make(carrier, solid(ring(0.59, 0.25), 0.23), graphite, -0.04)
  make(carrier, solid(ring(1.05, 0.89), 0.135), graphite, 0)
  const spoke = new RoundedBoxGeometry(0.55, 0.16, 0.13, 2, 0.025)
  const rivet = solid(ring(0.074, 0.039), 0.08)
  const center = solid(ring(0.036, 0, 6), 0.08)
  repeat(12, 0.705, (x, y, a) => {
    make(carrier, spoke, graphite, 0, x, y).rotation.z = a - 0.29
    make(carrier, rivet, gold, 0.1, x * 1.397, y * 1.397)
    make(carrier, center, dark, 0.1, x * 1.397, y * 1.397)
  })
  make(hat, solid(ring(0.56, 0.26), 0.14), dark, 0.16)
  make(hat, solid(ring(0.39, 0.252), 0.17), steel, 0.24)
  make(hat, solid(ring(0.52, 0.5), 0.025), red, 0.24)
  const pin = solid(ring(0.047, 0, 6), 0.08)
  repeat(8, 0.45, (x, y) => {
    make(hardware, pin, bright, 0.27, x, y)
  })
  make(lock, solid(ring(0.3, 0.17, 12), 0.16), gold, 0.39)
  make(lock, solid(ring(0.195, 0.145), 0.175), graphite, 0.406)
  make(lock, solid(ring(0.17, 0), 0.045), dark, 0.327)
  make(lock, new TorusGeometry(0.177, 0.008, 8, 64), bright, 0.497)
  const bell = solid(ring(0.79, 0.56, 36), 0.12)
  make(carrier, bell, steel, -0.32)
  make(carrier, solid(ring(0.69, 0.22), 0.13), dark, -0.23)
  // Cast housing with three piston pockets and two bridge bolts.
  const housing = new RoundedBoxGeometry(0.52, 1.37, 0.27, 4, 0.12)
  for (const z of [-0.266, 0.266]) {
    make(clamp, housing, red, z, 1.356)
    make(clamp, new RoundedBoxGeometry(0.46, 1.1, 0.045, 2, 0.02), dark, z * 0.52, 1.33)
  }
  const cap = solid(ring(0.132, 0), 0.07)
  const screw = solid(ring(0.05, 0.021, 6), 0.075)
  for (const y of [-0.43, 0, 0.43]) {
    make(clamp, cap, red, 0.384, 1.33, y)
    make(clamp, new RoundedBoxGeometry(0.165, 0.23, 0.59, 3, 0.045), red, 0, 1.641, y)
  }
  for (const y of [-0.22, 0.22]) make(clamp, screw, bright, 0.394, 1.46, y)
  clamp.rotation.z = 0.32

  function position(progress: number, spread: number) {
    assembly.rotation.set(
      -0.24 + progress * 0.54,
      -0.36 - spread * 0.61 - progress * 0.18,
      -0.2 + progress * 0.32,
    )
    assembly.scale.setScalar(1 - spread * 0.21)
    rotor.rotation.z = carrier.rotation.z = hat.rotation.z = hardware.rotation.z = progress * 2.55
    lock.rotation.z = progress * 2.55 + spread * 1.9
    rotor.position.z = -spread * 1.05
    carrier.position.z = -spread * 0.4
    hat.position.z = spread * 0.38
    lock.position.z = spread * 1.88
    hardware.position.z = spread * 1.12
    clamp.position.x = 0.41 * spread
    clamp.position.z = -spread * 1.05
  }
  // Identical hardware on a shared moving part needs only one draw per material and geometry.
  for (const group of [rotor, carrier, hardware]) {
    const batches = new Map<string, Mesh[]>()
    for (const part of group.children) {
      if (!(part instanceof Mesh)) continue
      const key = part.geometry.uuid + part.material.uuid
      if (!batches.has(key)) batches.set(key, [])
      batches.get(key)!.push(part)
    }
    for (const parts of batches.values()) {
      if (parts.length < 2) continue
      const batch = new InstancedMesh(parts[0].geometry, parts[0].material, parts.length)
      parts.forEach((part, index) => {
        part.updateMatrix()
        batch.setMatrixAt(index, part.matrix)
      })
      group.remove(...parts)
      group.add(batch)
    }
  }
  return { assembly, position }
}

export function mount(stage: HTMLElement) {
  const canvas = stage.querySelector('canvas')!
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true })
  if (!context) return
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  renderer.setPixelRatio(Math.min(stage.clientWidth < 700 ? 1 : 1.35, devicePixelRatio))
  renderer.autoClear = false
  const scene = new Scene()
  const camera = new PerspectiveCamera(32, 1, 0.1, 32)
  camera.position.z = 7.6
  const studio = new RoomEnvironment()
  const generator = new PMREMGenerator(renderer)
  const lightMap = generator.fromScene(studio, 0.025)
  scene.environment = lightMap.texture
  scene.environmentIntensity = 0.86
  studio.dispose()
  generator.dispose()
  function light(color: number, intensity: number, x: number, y: number, z: number) {
    const lamp = new DirectionalLight(new Color(color), intensity)
    lamp.position.set(x, y, z)
    scene.add(lamp)
  }
  light(0xfff9ed, 3, 1, 4, 4)
  light(0xff1826, 2.1, -4, 1, -2)
  light(0xc6deff, 2, -2, -2, 3)
  const disc = brake()
  const shock = rearShock()
  scene.add(disc.assembly, shock.assembly)
  const experience = document.getElementById('experience')!
  const skills = document.getElementById('skills')!
  // Share the lights and GPU context. Each section owns a clipped viewport in the canvas.
  function renderSection(section: HTMLElement, bounds: DOMRect, isBrake: boolean) {
    const rect = section.getBoundingClientRect()
    if (rect.bottom <= 0 || rect.top >= innerHeight) return
    const y = Math.round(bounds.bottom - rect.bottom)
    const height = Math.round(bounds.bottom - rect.top) - y
    renderer.setViewport(0, y, stage.clientWidth, height)
    renderer.setScissor(0, y, stage.clientWidth, height)
    camera.aspect = stage.clientWidth / height
    const progress = ease((innerHeight - rect.top) / (innerHeight + height))
    disc.assembly.visible = isBrake
    shock.assembly.visible = !isBrake
    if (isBrake) {
      camera.position.z = 6.7 / Math.min(1, camera.aspect / 1.2)
      const spread = ease((progress - 0.16) / 0.32) * (1 - ease((progress - 0.54) / 0.31))
      disc.position(progress, spread)
    } else {
      camera.position.z = 7.6
      shock.position(progress, camera.aspect)
    }
    camera.updateProjectionMatrix()
    renderer.render(scene, camera)
  }

  let frame = 0
  function draw() {
    frame = 0
    const bounds = stage.getBoundingClientRect()
    if (bounds.bottom <= 0 || bounds.top >= innerHeight || !bounds.width || context?.isContextLost())
      return
    renderer.setScissorTest(false)
    renderer.clear()
    renderer.setScissorTest(true)
    renderSection(experience, bounds, false)
    renderSection(skills, bounds, true)
    stage.classList.add('loaded')
  }
  function requestDraw() {
    if (!frame) frame = requestAnimationFrame(draw)
  }
  const resize = new ResizeObserver(() => {
    if (!stage.clientWidth || !stage.clientHeight) return
    renderer.setSize(stage.clientWidth, stage.clientHeight, false)
    requestDraw()
  })
  resize.observe(stage)
  const fallback = () => stage.classList.remove('loaded')
  canvas.addEventListener('webglcontextlost', fallback)
  canvas.addEventListener('webglcontextrestored', requestDraw)
  window.addEventListener('scroll', requestDraw, { passive: true })
  window.addEventListener('resize', requestDraw)
  return () => {
    cancelAnimationFrame(frame)
    resize.disconnect()
    window.removeEventListener('scroll', requestDraw)
    window.removeEventListener('resize', requestDraw)
    canvas.removeEventListener('webglcontextlost', fallback)
    canvas.removeEventListener('webglcontextrestored', requestDraw)
    const resources = new Set<BufferGeometry | MeshStandardMaterial>()
    scene.traverse((obj) => {
      if (obj instanceof InstancedMesh) obj.dispose()
      if (obj instanceof Mesh) {
        resources.add(obj.geometry)
        resources.add(obj.material)
      }
    })
    resources.forEach((item) => item.dispose())
    lightMap.dispose()
    renderer.dispose()
  }
}
