import {
  CatmullRomCurve3,
  Group,
  LatheGeometry,
  Mesh,
  MeshStandardMaterial,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  type BufferGeometry,
} from 'three'

const tau = Math.PI * 2
const upperSeat = 1.68
const lowerSeat = -2.1
const travel = 1.02
const wire = 0.119

// Bake both ends of the stroke once. Only the pitch changes, not the wire thickness.
function winding(stroke: number) {
  const points: Vector3[] = []
  for (let i = 0; i <= 256; i++) {
    const t = i / 256
    const angle = tau * (7.25 * t - 0.18)
    const pitch = t - 0.045 * Math.sin(t * tau)
    const y = upperSeat - wire - pitch * (upperSeat - lowerSeat - 2 * wire - stroke)
    points.push(new Vector3(0.76 * Math.cos(angle), y, 0.76 * Math.sin(angle)))
  }
  return new TubeGeometry(new CatmullRomCurve3(points), 320, wire, 14, false)
}

// Local Y follows the shock shaft. The reservoir and the upper spring seat stay
// fixed to the body while the rod, lower spring seat and lower eye travel together.
export function rearShock() {
  const assembly = new Group()
  const body = new Group()
  const slider = new Group()
  assembly.add(body)
  body.add(slider)
  const finish = (color: number, metalness = 0.85, roughness = 0.24) =>
    new MeshStandardMaterial({ color, metalness, roughness })
  const alloy = finish(0xbfc4cc)
  const polished = finish(0xe9eaf0, 0.93, 0.13)
  const black = finish(0x191a20, 0.68, 0.32)
  const graphite = finish(0x44434a)
  const gold = finish(0xe5982c, 0.76)
  const red = finish(0xe31321, 0.53)
  const yellow = finish(0xffc416, 0.22, 0.19)

  function add(parent: Group, geometry: BufferGeometry, material: MeshStandardMaterial, y: number) {
    const part = new Mesh(geometry, material)
    part.position.y = y
    parent.add(part)
    return part
  }

  // Turn a bevelled, optionally hollow section around its centreline.
  function sleeve(
    parent: Group,
    material: MeshStandardMaterial,
    y: number,
    radius: number,
    length: number,
    bore = 0,
    bevel = 0.025,
    sides = 48,
  ) {
    const h = length / 2
    const b = Math.min(bevel, h * 0.8, (radius - bore) / 2)
    const profile = [
      [bore, -h],
      [radius - b, -h],
      [radius, -h + b],
      [radius, h - b],
      [radius - b, h],
      [bore, h],
      [bore, -h],
    ]
    const geometry = new LatheGeometry(
      profile.map(([r, y]) => new Vector2(r, y)),
      sides,
    )
    return add(parent, geometry, material, y)
  }

  function eye(parent: Group, y: number) {
    const bearing = new Group()
    bearing.position.y = y
    bearing.rotation.x = Math.PI / 2
    parent.add(bearing)
    sleeve(bearing, alloy, 0, 0.387, 0.445, 0.255, 0.07)
    sleeve(bearing, black, 0, 0.259, 0.47, 0.203)
    sleeve(bearing, polished, 0, 0.208, 0.56, 0.142)
    for (const side of [-1, 1]) {
      add(bearing, new TorusGeometry(0.276, 0.015, 8, 48), graphite, side * 0.22).rotation.x =
        Math.PI / 2
    }
  }

  eye(body, 3.38)
  sleeve(body, alloy, 2.87, 0.28, 0.55)
  sleeve(body, black, 2.87, 0.292, 0.09)
  sleeve(body, alloy, 2.5, 0.56, 0.63, 0, 0.095)
  sleeve(body, gold, 2.18, 0.645, 0.35)
  sleeve(body, graphite, 0.8, 0.514, 2.55)
  sleeve(body, black, 0.33, 0.524, 1.45)
  for (let i = 0; i < 9; i++) sleeve(body, alloy, 1.09 + i * 0.073, 0.547, 0.04)
  sleeve(body, gold, -0.4, 0.535, 0.21)
  sleeve(body, graphite, -0.54, 0.47, 0.12)
  sleeve(body, black, -0.63, 0.335, 0.08)
  // Preload lock rings, spring retainers and tool recesses.
  sleeve(body, red, 2.035, 0.759, 0.14, 0, 0.03, 12)
  sleeve(body, black, 1.938, 0.766, 0.055)
  sleeve(body, gold, 1.83, 0.859, 0.17)
  sleeve(body, graphite, 1.71, 0.906, 0.065)
  for (let i = 0; i < 16; i++) {
    const a = (tau * i) / 16
    const hole = sleeve(body, black, 1.836, 0.049, 0.02, 0, 0.003, 12)
    hole.position.x = 0.852 * Math.sin(a)
    hole.position.z = 0.852 * Math.cos(a)
    hole.rotation.set(Math.PI / 2, a, 0, 'YXZ')
  }

  sleeve(slider, polished, -1.14, 0.18, 2.1)
  sleeve(slider, black, -1.87, 0.335, 0.475, 0, 0.07)
  sleeve(slider, graphite, -1.965, 0.427, 0.18)
  sleeve(slider, graphite, lowerSeat - 0.04, 0.895, 0.08)
  sleeve(slider, alloy, -2.251, 0.855, 0.151, 0, 0.042)
  sleeve(slider, black, -2.35, 0.635, 0.08)
  sleeve(slider, alloy, -2.49, 0.441, 0.228)
  sleeve(slider, gold, -2.69, 0.371, 0.193, 0, 0.024, 6)
  sleeve(slider, graphite, -2.92, 0.243, 0.46)
  sleeve(slider, red, -2.89, 0.294, 0.112, 0, 0.02, 12)
  eye(slider, -3.38)

  // Piggyback gas reservoir, manifold and a pair of damping adjusters.
  const canister = new Group()
  canister.position.set(1.445, 0, 0.04)
  body.add(canister)
  const bridge = sleeve(body, alloy, 2.53, 0.325, 1.53)
  bridge.rotation.z = Math.PI / 2
  bridge.position.x = 0.73
  sleeve(canister, alloy, 2.475, 0.455, 0.69, 0, 0.086)
  sleeve(canister, black, 2.95, 0.347, 0.27)
  sleeve(canister, gold, 2.951, 0.367, 0.065)
  sleeve(canister, gold, 1.442, 0.443, 1.49, 0, 0.063)
  for (const y of [0.86, 0.94, 2.05, 2.14]) sleeve(canister, graphite, y, 0.449, 0.028)
  sleeve(canister, black, 0.667, 0.414, 0.138)
  sleeve(canister, gold, 0.568, 0.321, 0.078)
  for (const [i, material] of [red, black].entries()) {
    const dial = new Group()
    dial.position.set(0.445 + i * 0.594, 2.53, 0.32)
    dial.rotation.x = Math.PI / 2
    body.add(dial)
    sleeve(dial, graphite, 0, 0.264, 0.17)
    sleeve(dial, material, 0.11, 0.229, 0.15, 0, 0.035, 12)
    sleeve(dial, gold, 0.193, 0.13, 0.05, 0, 0.014, 6)
    sleeve(dial, black, 0.224, 0.06, 0.022, 0, 0.005, 6)
  }

  const coil = winding(0)
  const compressed = winding(travel)
  for (const key of ['position', 'normal'] as const) {
    coil.morphAttributes[key] = [compressed.getAttribute(key)]
  }
  const spring = add(body, coil, yellow, 0)

  function position(progress: number, aspect: number) {
    // Compress on entry and ease back out as the section leaves the viewport.
    const compression = Math.sin(progress * Math.PI) ** 2
    const stroke = travel * compression
    slider.position.y = stroke
    body.position.y = -stroke * 0.5
    spring.morphTargetInfluences![0] = compression

    // Use the long diagonal of the section, including on portrait screens.
    const angle = Math.atan(0.78 / aspect)
    assembly.rotation.set(0.14 * (2 * progress - 1), -0.58 + progress * 0.94, angle - Math.PI / 2, 'ZXY')
    const height = 7.65 * Math.sin(angle) + 1.32 * Math.cos(angle)
    const width = 7.65 * Math.cos(angle) + 1.85 * Math.sin(angle)
    assembly.scale.setScalar(3.92 * Math.min(1 / height, aspect / width))
  }
  return { assembly, position }
}
