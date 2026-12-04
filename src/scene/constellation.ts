import * as THREE from 'three'
import { projects } from '../data/projects'

export type SceneHandle = { dispose: () => void }
export type SceneOptions = {
  onSelect?: (index: number) => void
  onHover?: (index: number, x: number, y: number) => void
}

// The ring follows the project data: a new tool adds a node in its own accent
// colour, the same one its card and its spoke in the spine use.
const NODE_COLORS = projects.map((project) => parseInt(project.accent.slice(1), 16))
const NODE_COUNT = NODE_COLORS.length
const RING_RADIUS = 2.5

function makeGlowTexture(): THREE.Texture {
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  gradient.addColorStop(0, 'rgba(255,255,255,0.95)')
  gradient.addColorStop(0.22, 'rgba(255,255,255,0.45)')
  gradient.addColorStop(0.5, 'rgba(255,255,255,0.1)')
  gradient.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, size, size)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

export function createConstellation(container: HTMLElement, options: SceneOptions = {}): SceneHandle {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100)
  let baseDepth = 8.4
  camera.position.set(0, 0, baseDepth)

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8))
  renderer.setClearColor(0x000000, 0)
  renderer.domElement.style.display = 'block'
  renderer.domElement.style.width = '100%'
  renderer.domElement.style.height = '100%'
  container.appendChild(renderer.domElement)

  const root = new THREE.Group()
  scene.add(root)

  const glowTexture = makeGlowTexture()
  const disposables: Array<{ dispose: () => void }> = [glowTexture]

  // ---- core ----------------------------------------------------------------
  const coreGeometry = new THREE.IcosahedronGeometry(0.98, 1)
  const coreMaterial = new THREE.MeshBasicMaterial({
    color: 0x0b7f6b,
    wireframe: true,
    transparent: true,
    opacity: 0.52,
  })
  const core = new THREE.Mesh(coreGeometry, coreMaterial)
  root.add(core)
  disposables.push(coreGeometry, coreMaterial)

  const haloGeometry = new THREE.IcosahedronGeometry(1.55, 0)
  const haloMaterial = new THREE.MeshBasicMaterial({
    color: 0x5646be,
    wireframe: true,
    transparent: true,
    opacity: 0.16,
  })
  const halo = new THREE.Mesh(haloGeometry, haloMaterial)
  root.add(halo)
  disposables.push(haloGeometry, haloMaterial)

  const coreGlowMaterial = new THREE.SpriteMaterial({
    map: glowTexture,
    color: 0x59d6bd,
    transparent: true,
    opacity: 0.32,
    depthWrite: false,
  })
  const coreGlow = new THREE.Sprite(coreGlowMaterial)
  coreGlow.scale.setScalar(4.4)
  root.add(coreGlow)
  disposables.push(coreGlowMaterial)

  const seedGeometry = new THREE.SphereGeometry(0.3, 24, 24)
  const seedMaterial = new THREE.MeshBasicMaterial({ color: 0x0b7f6b, transparent: true, opacity: 0.95 })
  const seed = new THREE.Mesh(seedGeometry, seedMaterial)
  root.add(seed)
  disposables.push(seedGeometry, seedMaterial)

  // ---- one orbiting node per tool ------------------------------------------
  const nodePositions: THREE.Vector3[] = []
  const nodeSprites: THREE.Sprite[] = []
  const nodeDots: THREE.Mesh[] = []
  const hitTargets: THREE.Mesh[] = []

  for (let i = 0; i < NODE_COUNT; i += 1) {
    const angle = (i / NODE_COUNT) * Math.PI * 2 - Math.PI / 2
    const position = new THREE.Vector3(Math.cos(angle) * RING_RADIUS, Math.sin(angle) * RING_RADIUS, 0)
    nodePositions.push(position)

    const color = NODE_COLORS[i % NODE_COLORS.length]

    const dotGeometry = new THREE.SphereGeometry(0.088, 18, 18)
    const dotMaterial = new THREE.MeshBasicMaterial({ color })
    const dot = new THREE.Mesh(dotGeometry, dotMaterial)
    dot.position.copy(position)
    root.add(dot)
    nodeDots.push(dot)
    disposables.push(dotGeometry, dotMaterial)

    const spriteMaterial = new THREE.SpriteMaterial({
      map: glowTexture,
      color,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
    })
    const sprite = new THREE.Sprite(spriteMaterial)
    sprite.position.copy(position)
    sprite.scale.setScalar(0.95)
    root.add(sprite)
    nodeSprites.push(sprite)
    disposables.push(spriteMaterial)

    // generous invisible hit area so the nodes are easy to click
    const hitGeometry = new THREE.SphereGeometry(0.42, 8, 8)
    const hitMaterial = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
      colorWrite: false,
    })
    const hit = new THREE.Mesh(hitGeometry, hitMaterial)
    hit.position.copy(position)
    hit.userData.index = i
    root.add(hit)
    hitTargets.push(hit)
    disposables.push(hitGeometry, hitMaterial)
  }

  // click ripple that expands from the node that was chosen
  const rippleMaterial = new THREE.SpriteMaterial({
    map: glowTexture,
    color: 0x59d6bd,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  })
  const ripple = new THREE.Sprite(rippleMaterial)
  ripple.visible = false
  root.add(ripple)
  disposables.push(rippleMaterial)
  let rippleTime = -1

  // spokes
  const spokeVertices: number[] = []
  nodePositions.forEach((p) => {
    spokeVertices.push(0, 0, 0, p.x, p.y, p.z)
  })
  const spokeGeometry = new THREE.BufferGeometry()
  spokeGeometry.setAttribute('position', new THREE.Float32BufferAttribute(spokeVertices, 3))
  const spokeMaterial = new THREE.LineBasicMaterial({
    color: 0x0b7f6b,
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
  })
  const spokes = new THREE.LineSegments(spokeGeometry, spokeMaterial)
  root.add(spokes)
  disposables.push(spokeGeometry, spokeMaterial)

  // hexagon ring
  const ringGeometry = new THREE.BufferGeometry().setFromPoints(nodePositions)
  const ringMaterial = new THREE.LineBasicMaterial({
    color: 0x5646be,
    transparent: true,
    opacity: 0.44,
    depthWrite: false,
  })
  const ring = new THREE.LineLoop(ringGeometry, ringMaterial)
  root.add(ring)
  disposables.push(ringGeometry, ringMaterial)

  // ---- dust ---------------------------------------------------------------
  const DUST = 900
  const dustPositions = new Float32Array(DUST * 3)
  const dustColors = new Float32Array(DUST * 3)
  const palette = NODE_COLORS.map((hex) => new THREE.Color(hex))
  for (let i = 0; i < DUST; i += 1) {
    const radius = 3.1 + Math.random() * 5.2
    const theta = Math.random() * Math.PI * 2
    const phi = Math.acos(2 * Math.random() - 1)
    dustPositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta)
    dustPositions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta) * 0.72
    dustPositions[i * 3 + 2] = radius * Math.cos(phi) * 0.6
    const color = palette[i % palette.length]
    dustColors[i * 3] = color.r
    dustColors[i * 3 + 1] = color.g
    dustColors[i * 3 + 2] = color.b
  }
  const dustGeometry = new THREE.BufferGeometry()
  dustGeometry.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3))
  dustGeometry.setAttribute('color', new THREE.BufferAttribute(dustColors, 3))
  const dustMaterial = new THREE.PointsMaterial({
    size: 0.055,
    map: glowTexture,
    vertexColors: true,
    transparent: true,
    opacity: 0.55,
    sizeAttenuation: true,
    depthWrite: false,
  })
  const dust = new THREE.Points(dustGeometry, dustMaterial)
  scene.add(dust)
  disposables.push(dustGeometry, dustMaterial)

  // ---- sizing -------------------------------------------------------------
  const resize = () => {
    const width = container.clientWidth || 1
    const height = container.clientHeight || 1
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    const zoom = width < 620 ? 1.28 : 1
    baseDepth = 8.4 * zoom
    camera.position.z = baseDepth
    camera.updateProjectionMatrix()
  }
  resize()

  const resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(container)

  // ---- pointer, hover and click -------------------------------------------
  const pointer = { x: 0, y: 0 }
  const smoothed = { x: 0, y: 0 }
  const ndc = new THREE.Vector2()
  const raycaster = new THREE.Raycaster()
  let hoverIndex = -1

  const updateNdc = (event: { clientX: number; clientY: number }) => {
    const rect = renderer.domElement.getBoundingClientRect()
    ndc.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
    ndc.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
  }

  const projected = new THREE.Vector3()

  const emitHover = () => {
    if (!options.onHover) return
    if (hoverIndex < 0) {
      options.onHover(-1, 0, 0)
      return
    }
    projected.copy(nodePositions[hoverIndex]).applyMatrix4(root.matrixWorld).project(camera)
    const rect = renderer.domElement.getBoundingClientRect()
    options.onHover(
      hoverIndex,
      (projected.x * 0.5 + 0.5) * rect.width,
      (-projected.y * 0.5 + 0.5) * rect.height,
    )
  }

  const onPointerMove = (event: PointerEvent) => {
    pointer.x = (event.clientX / window.innerWidth) * 2 - 1
    pointer.y = (event.clientY / window.innerHeight) * 2 - 1

    updateNdc(event)
    raycaster.setFromCamera(ndc, camera)
    const hits = raycaster.intersectObjects(hitTargets, false)
    const next = hits.length ? (hits[0].object.userData.index as number) : -1
    if (next !== hoverIndex) {
      hoverIndex = next
      renderer.domElement.style.cursor = hoverIndex >= 0 ? 'pointer' : 'default'
      emitHover()
    }
  }

  const onPointerLeave = () => {
    hoverIndex = -1
    renderer.domElement.style.cursor = 'default'
    emitHover()
  }

  const onClick = (event: MouseEvent) => {
    updateNdc(event)
    raycaster.setFromCamera(ndc, camera)
    const hits = raycaster.intersectObjects(hitTargets, false)
    if (!hits.length) return
    const index = hits[0].object.userData.index as number
    ripple.position.copy(nodePositions[index])
    rippleMaterial.color.setHex(NODE_COLORS[index % NODE_COLORS.length])
    rippleTime = 0
    ripple.visible = true
    options.onSelect?.(index)
  }

  window.addEventListener('pointermove', onPointerMove, { passive: true })
  renderer.domElement.addEventListener('pointerleave', onPointerLeave)
  renderer.domElement.addEventListener('click', onClick)

  // ---- scroll dolly -------------------------------------------------------
  let scrollProgress = 0
  const onScroll = () => {
    const height = container.clientHeight || 1
    scrollProgress = Math.min(1, Math.max(0, window.scrollY / (height * 0.9)))
  }
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })

  // ---- animation ----------------------------------------------------------
  let frameId = 0
  let running = true
  const clock = new THREE.Clock()
  let rippleClock = 0

  const renderFrame = () => {
    const time = clock.getElapsedTime()
    const delta = rippleClock ? Math.min(0.05, time - rippleClock) : 0
    rippleClock = time

    if (rippleTime >= 0) {
      rippleTime += delta
      const progress = rippleTime / 0.85
      if (progress >= 1) {
        rippleTime = -1
        ripple.visible = false
        rippleMaterial.opacity = 0
      } else {
        ripple.scale.setScalar(0.9 + progress * 5.2)
        rippleMaterial.opacity = 0.8 * (1 - progress) ** 2
      }
    }

    if (hoverIndex >= 0) emitHover()
    smoothed.x += (pointer.x - smoothed.x) * 0.045
    smoothed.y += (pointer.y - smoothed.y) * 0.045

    root.rotation.y = time * 0.16 + smoothed.x * 0.42
    root.rotation.x = Math.sin(time * 0.28) * 0.08 + smoothed.y * 0.28
    root.position.y = Math.sin(time * 0.42) * 0.09 - (reduced ? 0 : scrollProgress * 0.55)

    halo.rotation.y = -time * 0.22
    halo.rotation.z = time * 0.1
    core.rotation.y = time * 0.34
    core.rotation.x = time * 0.12

    nodeSprites.forEach((sprite, i) => {
      const pulse = 0.95 + Math.sin(time * 1.4 + i * 0.9) * 0.2
      const emphasis = i === hoverIndex ? 1.6 : 1
      sprite.scale.setScalar(pulse * emphasis)
    })
    nodeDots.forEach((dot, i) => {
      const target = i === hoverIndex ? 1.55 : 1
      dot.scale.lerp(new THREE.Vector3(target, target, target), 0.15)
    })

    const glowPulse = 4.4 + Math.sin(time * 0.9) * 0.22
    coreGlow.scale.setScalar(glowPulse)

    if (!reduced) {
      camera.position.z += (baseDepth * (1 + scrollProgress * 0.26) - camera.position.z) * 0.08
    }

    dust.rotation.y = -time * 0.028
    dust.rotation.x = Math.sin(time * 0.16) * 0.06

    renderer.render(scene, camera)
  }

  const loop = () => {
    if (!running) return
    frameId = requestAnimationFrame(loop)
    renderFrame()
  }

  if (reduced) {
    renderFrame()
  } else {
    frameId = requestAnimationFrame(loop)
  }

  // pause when the hero scrolls away or the tab is hidden
  let inView = true
  const visibility = () => {
    const shouldRun = inView && !document.hidden && !reduced
    if (shouldRun && !running) {
      running = true
      clock.start()
      frameId = requestAnimationFrame(loop)
    } else if (!shouldRun && running) {
      running = false
      cancelAnimationFrame(frameId)
    }
  }

  const intersectionObserver = new IntersectionObserver(
    (entries) => {
      inView = entries[0]?.isIntersecting ?? true
      visibility()
    },
    { threshold: 0.02 },
  )
  intersectionObserver.observe(container)
  document.addEventListener('visibilitychange', visibility)

  return {
    dispose() {
      running = false
      cancelAnimationFrame(frameId)
      intersectionObserver.disconnect()
      resizeObserver.disconnect()
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('visibilitychange', visibility)
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave)
      renderer.domElement.removeEventListener('click', onClick)
      disposables.forEach((item) => item.dispose())
      scene.clear()
      renderer.dispose()
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement)
      }
    },
  }
}
