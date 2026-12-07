'use client'

import React, { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import * as THREE from 'three'
import { CSS3DRenderer, CSS3DObject } from 'three/examples/jsm/renderers/CSS3DRenderer.js'
import { DompiMascot } from '@/components/brand/dompi-mascot'

export type PhoneChatItem =
  | {
      id: string
      sender: 'user'
      text: string
    }
  | {
      id: string
      sender: 'bot'
      headline: string
      rows: Array<{
        title: string
        wallet: string
        amountText: string
        isIncome?: boolean
      }>
      footer: string
    }

type Phone3DStageProps = {
  messages: PhoneChatItem[]
  inputValue: string
  onInputChange: (val: string) => void
  onSendMessage: (rawText: string) => void
  onResetChat: () => void
  inputRef: React.RefObject<HTMLInputElement | null>
  bounceKey: number
}

function createRoundedRectShape(width: number, height: number, radius: number) {
  const shape = new THREE.Shape()
  const x = -width / 2
  const y = -height / 2
  shape.moveTo(x + radius, y)
  shape.lineTo(x + width - radius, y)
  shape.quadraticCurveTo(x + width, y, x + width, y + radius)
  shape.lineTo(x + width, y + height - radius)
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height)
  shape.lineTo(x + radius, y + height)
  shape.quadraticCurveTo(x, y + height, x, y + height - radius)
  shape.lineTo(x, y + radius)
  shape.quadraticCurveTo(x, y, x + radius, y)
  return shape
}

function createSparkleShape(size: number) {
  const shape = new THREE.Shape()
  const inner = size * 0.25
  shape.moveTo(0, size)
  shape.lineTo(inner, inner)
  shape.lineTo(size, 0)
  shape.lineTo(inner, -inner)
  shape.lineTo(0, -size)
  shape.lineTo(-inner, -inner)
  shape.lineTo(-size, 0)
  shape.lineTo(-inner, inner)
  shape.closePath()
  return shape
}

export default function Phone3DStage({
  messages,
  inputValue,
  onInputChange,
  onSendMessage,
  onResetChat,
  inputRef,
  bounceKey,
}: Phone3DStageProps) {
  const stageRef = useRef<HTMLDivElement>(null)
  const chatScrollRef = useRef<HTMLDivElement>(null)

  const [cssScreenContainer, setCssScreenContainer] = useState<HTMLDivElement | null>(null)
  const [useFallback2D, setUseFallback2D] = useState(false)
  const [isInputFocused, setIsInputFocused] = useState(false)

  const isFocusedRef = useRef(false)
  const bounceVelocityRef = useRef(0)
  const coinBoostRef = useRef(0)

  useEffect(() => {
    isFocusedRef.current = isInputFocused
  }, [isInputFocused])

  useEffect(() => {
    if (bounceKey > 0) {
      bounceVelocityRef.current = 0.22
      coinBoostRef.current = 1.6
    }
  }, [bounceKey])

  // Auto-scroll chat messages when updated
  useEffect(() => {
    const el = chatScrollRef.current
    if (el) {
      el.scrollTop = el.scrollHeight
    }
  }, [messages])

  useEffect(() => {
    if (typeof window === 'undefined') return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion) {
      const id = window.setTimeout(() => setUseFallback2D(true), 0)
      return () => window.clearTimeout(id)
    }

    const stage = stageRef.current
    if (!stage) return

    let webglRenderer: THREE.WebGLRenderer
    try {
      webglRenderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      })
    } catch {
      const id = window.setTimeout(() => setUseFallback2D(true), 0)
      return () => window.clearTimeout(id)
    }

    const width = stage.clientWidth || 420
    const height = stage.clientHeight || 620

    webglRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    webglRenderer.setSize(width, height)
    webglRenderer.setClearColor(0x000000, 0)
    webglRenderer.domElement.style.position = 'absolute'
    webglRenderer.domElement.style.inset = '0'
    webglRenderer.domElement.style.width = '100%'
    webglRenderer.domElement.style.height = '100%'
    webglRenderer.domElement.style.zIndex = '10'
    webglRenderer.domElement.style.pointerEvents = 'none'

    const cssRenderer = new CSS3DRenderer()
    cssRenderer.setSize(width, height)
    cssRenderer.domElement.style.position = 'absolute'
    cssRenderer.domElement.style.inset = '0'
    cssRenderer.domElement.style.width = '100%'
    cssRenderer.domElement.style.height = '100%'
    cssRenderer.domElement.style.zIndex = '20'
    cssRenderer.domElement.style.pointerEvents = 'none'

    stage.appendChild(webglRenderer.domElement)
    stage.appendChild(cssRenderer.domElement)

    // Scene & Camera (matched across both renderers)
    const webglScene = new THREE.Scene()
    const cssScene = new THREE.Scene()

    const fov = 34
    const camera = new THREE.PerspectiveCamera(fov, width / height, 0.1, 100)
    const updateCameraFit = (w: number, h: number) => {
      const safeW = Math.max(w, 240)
      const safeH = Math.max(h, 360)
      const aspect = safeW / safeH
      const vFovRad = THREE.MathUtils.degToRad(fov)
      const tanHalfV = Math.tan(vFovRad / 2)
      const neededZForHeight = 7.15 / 2 / tanHalfV
      const neededZForWidth = 4.65 / 2 / (tanHalfV * Math.max(aspect, 0.42))
      camera.aspect = aspect
      camera.position.set(0, 0, Math.max(neededZForHeight, neededZForWidth))
      camera.lookAt(0, 0, 0)
      camera.updateProjectionMatrix()
    }
    updateCameraFit(width, height)

    // Studio Lighting matching Mint-Navy-Coin aesthetic
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.45)
    webglScene.add(ambientLight)

    const keyLight = new THREE.DirectionalLight(0xfffdf5, 1.55)
    keyLight.position.set(4.5, 6.0, 8.0)
    webglScene.add(keyLight)

    const mintRimLight = new THREE.DirectionalLight(0x34d3a5, 1.1)
    mintRimLight.position.set(-6.0, 2.0, -3.5)
    webglScene.add(mintRimLight)

    const coinFillLight = new THREE.DirectionalLight(0xf2b544, 0.55)
    coinFillLight.position.set(-3.5, -4.5, 4.0)
    webglScene.add(coinFillLight)

    // 3D Phone Group
    const phoneGroup = new THREE.Group()
    webglScene.add(phoneGroup)

    const disposables: Array<{ dispose: () => void }> = []

    // 1) Main Navy Chassis (3.46 x 5.78 units -> 346 x 578 px frame)
    const chassisShape = createRoundedRectShape(3.46, 5.78, 0.46)
    const chassisGeo = new THREE.ExtrudeGeometry(chassisShape, {
      depth: 0.26,
      bevelEnabled: true,
      bevelThickness: 0.045,
      bevelSize: 0.045,
      bevelSegments: 5,
      curveSegments: 18,
    })
    chassisGeo.center()
    disposables.push(chassisGeo)

    const chassisMat = new THREE.MeshStandardMaterial({
      color: 0x16324f,
      roughness: 0.36,
      metalness: 0.16,
    })
    disposables.push(chassisMat)

    const chassisMesh = new THREE.Mesh(chassisGeo, chassisMat)
    phoneGroup.add(chassisMesh)

    // 2) Neo-Brutalist Ink Contour Shell (BackSide outline)
    const outlineMat = new THREE.MeshBasicMaterial({
      color: 0x0f1b2d,
      side: THREE.BackSide,
    })
    disposables.push(outlineMat)

    const outlineMesh = new THREE.Mesh(chassisGeo, outlineMat)
    outlineMesh.scale.set(1.022, 1.016, 1.06)
    phoneGroup.add(outlineMesh)

    // 3) Inner screen backing plate so there's never any bleed-through
    const screenBackingShape = createRoundedRectShape(3.26, 5.58, 0.36)
    const screenBackingGeo = new THREE.ShapeGeometry(screenBackingShape, 16)
    disposables.push(screenBackingGeo)
    const screenBackingMat = new THREE.MeshBasicMaterial({ color: 0x0f1b2d })
    disposables.push(screenBackingMat)
    const screenBackingMesh = new THREE.Mesh(screenBackingGeo, screenBackingMat)
    screenBackingMesh.position.z = 0.178
    phoneGroup.add(screenBackingMesh)

    // 4) Rear camera accent module (visible when user drags 3D phone sideways)
    const camBumpGeo = new THREE.BoxGeometry(0.95, 0.95, 0.08)
    const camBumpMat = new THREE.MeshStandardMaterial({
      color: 0x0f1b2d,
      roughness: 0.3,
      metalness: 0.25,
    })
    const camLensGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.06, 20)
    const camLensMat = new THREE.MeshStandardMaterial({
      color: 0x34d3a5,
      roughness: 0.2,
      metalness: 0.6,
    })
    disposables.push(camBumpGeo, camBumpMat, camLensGeo, camLensMat)

    const camBump = new THREE.Mesh(camBumpGeo, camBumpMat)
    camBump.position.set(-0.85, 1.9, -0.18)
    phoneGroup.add(camBump)

    const lensPositions: Array<[number, number]> = [
      [-1.05, 2.1],
      [-0.65, 1.7],
    ]
    lensPositions.forEach(([lx, ly]) => {
      const lens = new THREE.Mesh(camLensGeo, camLensMat)
      lens.rotation.x = Math.PI / 2
      lens.position.set(lx, ly, -0.22)
      phoneGroup.add(lens)
    })

    // 5) Physical Side Buttons
    const btnMat = new THREE.MeshStandardMaterial({
      color: 0x0f1b2d,
      roughness: 0.35,
      metalness: 0.3,
    })
    disposables.push(btnMat)

    const addSideBtn = (w: number, h: number, d: number, x: number, y: number) => {
      const geo = new THREE.BoxGeometry(w, h, d)
      disposables.push(geo)
      const mesh = new THREE.Mesh(geo, btnMat)
      mesh.position.set(x, y, 0)
      phoneGroup.add(mesh)
    }
    // Left silent + vol up + vol down
    addSideBtn(0.08, 0.28, 0.12, -1.79, 1.48)
    addSideBtn(0.08, 0.46, 0.12, -1.79, 0.96)
    addSideBtn(0.08, 0.46, 0.12, -1.79, 0.38)
    // Right power button
    addSideBtn(0.08, 0.62, 0.12, 1.79, 0.85)

    // 6) Floating 3D Dompi Coin & Sparkles for unmistakable 3D depth
    const coinGroup = new THREE.Group()
    coinGroup.position.set(-1.92, 1.88, 0.55)
    webglScene.add(coinGroup)

    const coinGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.08, 28)
    const coinMat = new THREE.MeshStandardMaterial({
      color: 0xf2b544,
      roughness: 0.28,
      metalness: 0.35,
    })
    const coinRimGeo = new THREE.TorusGeometry(0.32, 0.032, 12, 32)
    const coinRimMat = new THREE.MeshBasicMaterial({ color: 0x0f1b2d })
    disposables.push(coinGeo, coinMat, coinRimGeo, coinRimMat)

    const coinMesh = new THREE.Mesh(coinGeo, coinMat)
    coinMesh.rotation.x = Math.PI / 2
    const coinRim = new THREE.Mesh(coinRimGeo, coinRimMat)
    coinGroup.add(coinMesh, coinRim)

    const sparkleGeo = new THREE.ExtrudeGeometry(createSparkleShape(0.22), {
      depth: 0.06,
      bevelEnabled: false,
    })
    sparkleGeo.center()
    const sparkleMintMat = new THREE.MeshStandardMaterial({
      color: 0x34d3a5,
      roughness: 0.3,
    })
    const sparkleOutlineMat = new THREE.MeshBasicMaterial({
      color: 0x0f1b2d,
      side: THREE.BackSide,
    })
    disposables.push(sparkleGeo, sparkleMintMat, sparkleOutlineMat)

    const sparkleGroup = new THREE.Group()
    sparkleGroup.position.set(1.98, -1.55, 0.48)
    const sparkleMesh = new THREE.Mesh(sparkleGeo, sparkleMintMat)
    const sparkleOut = new THREE.Mesh(sparkleGeo, sparkleOutlineMat)
    sparkleOut.scale.set(1.12, 1.12, 1.2)
    sparkleGroup.add(sparkleMesh, sparkleOut)
    webglScene.add(sparkleGroup)

    // Front face anchor for 1:1 CSS3D projection
    const screenAnchor = new THREE.Object3D()
    screenAnchor.position.set(0, 0, 0.184)
    phoneGroup.add(screenAnchor)

    // Detached container for React 19 createPortal
    const portalContainer = document.createElement('div')
    portalContainer.style.width = '322px'
    portalContainer.style.height = '554px'
    portalContainer.style.pointerEvents = 'none'

    const cssObject = new CSS3DObject(portalContainer)
    cssObject.scale.set(0.01, 0.01, 0.01)
    cssScene.add(cssObject)

    const portalInitId = window.setTimeout(() => {
      setCssScreenContainer(portalContainer)
    }, 0)

    // Interaction state
    const pointerTarget = { x: 0, y: 0 }
    const dragOffset = { x: 0, y: 0 }
    let isDragging = false
    let dragStart = { x: 0, y: 0 }
    let dragBase = { x: 0, y: 0 }

    const currentRot = { x: 0.05, y: -0.18, z: -0.025 }
    const currentPos = { y: 0 }

    const handlePointerMove = (e: PointerEvent) => {
      const rect = stage.getBoundingClientRect()
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1
      pointerTarget.x = THREE.MathUtils.clamp(nx, -1, 1)
      pointerTarget.y = THREE.MathUtils.clamp(ny, -1, 1)

      if (isDragging) {
        const dx = (e.clientX - dragStart.x) / 180
        const dy = (e.clientY - dragStart.y) / 220
        dragOffset.y = THREE.MathUtils.clamp(dragBase.y + dx, -0.52, 0.52)
        dragOffset.x = THREE.MathUtils.clamp(dragBase.x + dy, -0.26, 0.26)
      }
    }

    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null
      if (target && target.closest('input, button, a, textarea, form')) return
      isDragging = true
      dragStart = { x: e.clientX, y: e.clientY }
      dragBase = { ...dragOffset }
    }

    const handlePointerUp = () => {
      isDragging = false
    }

    const handlePointerLeave = () => {
      isDragging = false
      pointerTarget.x = 0
      pointerTarget.y = 0
    }

    stage.addEventListener('pointermove', handlePointerMove)
    stage.addEventListener('pointerdown', handlePointerDown)
    window.addEventListener('pointerup', handlePointerUp)
    stage.addEventListener('pointerleave', handlePointerLeave)

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width
        const h = entry.contentRect.height
        if (w > 0 && h > 0) {
          updateCameraFit(w, h)
          webglRenderer.setSize(w, h)
          cssRenderer.setSize(w, h)
        }
      }
    })
    resizeObserver.observe(stage)

    // Render loop
    let animId = 0
    const timer = new THREE.Timer()
    timer.connect(document)

    const animate = (timestamp?: number) => {
      animId = requestAnimationFrame(animate)
      timer.update(timestamp)
      const dt = Math.min(timer.getDelta(), 0.05)
      const elapsed = timer.getElapsed()

      if (!isDragging) {
        dragOffset.x = THREE.MathUtils.lerp(dragOffset.x, 0, 1 - Math.exp(-4.5 * dt))
        dragOffset.y = THREE.MathUtils.lerp(dragOffset.y, 0, 1 - Math.exp(-4.5 * dt))
      }

      // Auto-straighten cleanly when user focuses chat input
      let targetRotX = 0
      let targetRotY = 0
      let targetRotZ = 0

      if (!isFocusedRef.current) {
        targetRotX = 0.05 + pointerTarget.y * 0.13 + dragOffset.x
        targetRotY = -0.17 + pointerTarget.x * 0.24 + dragOffset.y
        targetRotZ = -0.02 + pointerTarget.x * -0.03
      } else {
        targetRotX = dragOffset.x * 0.35
        targetRotY = dragOffset.y * 0.35
        targetRotZ = 0
      }

      const rotLerp = 1 - Math.exp(-8 * dt)
      currentRot.x = THREE.MathUtils.lerp(currentRot.x, targetRotX, rotLerp)
      currentRot.y = THREE.MathUtils.lerp(currentRot.y, targetRotY, rotLerp)
      currentRot.z = THREE.MathUtils.lerp(currentRot.z, targetRotZ, rotLerp)

      // Damped micro-bounce when transaction is sent
      bounceVelocityRef.current = THREE.MathUtils.lerp(
        bounceVelocityRef.current,
        0,
        1 - Math.exp(-7 * dt)
      )
      const idleFloat = isFocusedRef.current ? 0 : Math.sin(elapsed * 1.45) * 0.075
      const targetPosY = idleFloat + bounceVelocityRef.current
      currentPos.y = THREE.MathUtils.lerp(currentPos.y, targetPosY, 1 - Math.exp(-10 * dt))

      phoneGroup.rotation.set(currentRot.x, currentRot.y, currentRot.z)
      phoneGroup.position.set(0, currentPos.y, 0)

      // Animate floating 3D coin & sparkle
      coinBoostRef.current = THREE.MathUtils.lerp(
        coinBoostRef.current,
        0,
        1 - Math.exp(-3 * dt)
      )
      coinGroup.position.y = 1.88 + Math.sin(elapsed * 1.9 + 0.5) * 0.12
      coinGroup.rotation.y = elapsed * 1.15 + coinBoostRef.current * 4.0
      coinGroup.rotation.z = Math.sin(elapsed * 1.3) * 0.18

      sparkleGroup.position.y = -1.55 + Math.cos(elapsed * 1.7) * 0.1
      sparkleGroup.rotation.y = -elapsed * 0.9
      sparkleGroup.rotation.z = Math.sin(elapsed * 1.5) * 0.2

      // Sync CSS3D screen exactly to 3D phone front face
      phoneGroup.updateMatrixWorld(true)
      screenAnchor.getWorldPosition(cssObject.position)
      screenAnchor.getWorldQuaternion(cssObject.quaternion)

      webglRenderer.render(webglScene, camera)
      cssRenderer.render(cssScene, camera)
    }

    animate()

    return () => {
      window.clearTimeout(portalInitId)
      cancelAnimationFrame(animId)
      resizeObserver.disconnect()
      stage.removeEventListener('pointermove', handlePointerMove)
      stage.removeEventListener('pointerdown', handlePointerDown)
      window.removeEventListener('pointerup', handlePointerUp)
      stage.removeEventListener('pointerleave', handlePointerLeave)

      disposables.forEach((d) => d.dispose())
      timer.dispose()
      webglRenderer.dispose()
      webglRenderer.domElement.remove()
      cssRenderer.domElement.remove()
      setCssScreenContainer(null)
    }
  }, [])

  const phoneScreenContent = (
    <div
      className="w-full h-full bg-white text-[#0F1B2D] flex flex-col overflow-hidden"
      style={{
        borderRadius: '34px',
        border: '2px solid #0F1B2D',
        pointerEvents: 'auto',
      }}
    >
      {/* Status Bar + Dynamic Island */}
      <div className="bg-[#D9F3EA] px-5 pt-3 pb-2 flex items-center justify-between text-[11px] font-extrabold text-[#0F1B2D] select-none shrink-0">
        <span className="tracking-tight">09:41</span>
        <div
          className="w-[82px] h-[20px] rounded-full bg-[#0F1B2D] flex items-center justify-end px-2"
          aria-hidden="true"
        >
          <span className="w-2 h-2 rounded-full bg-[#16324F] border border-[#19A98A]/50" />
        </div>
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <svg width="14" height="10" viewBox="0 0 16 12" fill="#0F1B2D">
            <rect x="0" y="7" width="3" height="5" rx="1" />
            <rect x="4.5" y="5" width="3" height="7" rx="1" />
            <rect x="9" y="2.5" width="3" height="9.5" rx="1" />
            <rect x="13.5" y="0" width="2.5" height="12" rx="1" />
          </svg>
          <svg width="20" height="11" viewBox="0 0 24 12" fill="none">
            <rect x="1" y="1" width="19" height="10" rx="2.5" stroke="#0F1B2D" strokeWidth="1.8" />
            <rect x="3.5" y="3.2" width="14" height="5.6" rx="1" fill="#0F1B2D" />
            <rect x="21.5" y="3.5" width="2" height="5" rx="1" fill="#0F1B2D" />
          </svg>
        </div>
      </div>

      {/* Chat App Header */}
      <div className="flex items-center justify-between gap-2 px-4 pt-1 pb-2.5 bg-[#D9F3EA] border-b-2 border-[#0F1B2D] shrink-0">
        <div className="flex items-center gap-2">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#0F1B2D"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polyline points="15 18 9 12 15 6" />
          </svg>
          <DompiMascot width={29} height={26} />
          <div>
            <div className="font-bold text-[14px] leading-tight text-[#0F1B2D]">Dompi</div>
            <div className="text-[10.5px] font-medium text-[#4A5B6B]">bot keuangan · online</div>
          </div>
        </div>
        <button
          type="button"
          onClick={onResetChat}
          className="text-[11px] font-bold text-[#16324F]/80 hover:text-[#0F1B2D] px-2 py-1 rounded-lg hover:bg-white/60 transition-colors cursor-pointer"
          title="Reset obrolan"
        >
          Reset
        </button>
      </div>

      {/* Chat Messages Area */}
      <div
        ref={chatScrollRef}
        className="px-3.5 py-3.5 flex flex-col gap-2.5 flex-1 overflow-y-auto chat-scroll bg-white"
      >
        {messages.map((msg) =>
          msg.sender === 'user' ? (
            <div
              key={msg.id}
              className="self-end max-w-[84%] px-3.5 py-2.5 rounded-[18px_18px_4px_18px] bg-[#16324F] text-[#F3FAF6] text-[12.5px] leading-[1.45] animate-pop"
            >
              {msg.text}
            </div>
          ) : (
            <div
              key={msg.id}
              className="self-start max-w-[92%] p-3 rounded-[18px_18px_18px_4px] bg-[#F3FAF6] border-2 border-[#0F1B2D] text-[12.5px] leading-[1.42] animate-pop"
            >
              <div className="font-bold text-[#0F1B2D]">{msg.headline}</div>
              <div className="mt-2 flex flex-col gap-1.5">
                {msg.rows.map((row, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-white border-[1.5px] border-dashed border-[#19A98A]"
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-medium text-[#0F1B2D]">{row.title}</span>
                      <span className="text-[10.5px] text-[#4A5B6B]">{row.wallet}</span>
                    </span>
                    <b
                      className={`font-bold whitespace-nowrap ${
                        row.isIncome ? 'text-[#0E7C66]' : 'text-[#0F1B2D]'
                      }`}
                    >
                      {row.amountText}
                    </b>
                  </div>
                ))}
              </div>
              <div className="mt-2 text-[10.5px] text-[#4A5B6B]">{msg.footer}</div>
            </div>
          )
        )}
      </div>

      {/* Phone Chat Input Bar */}
      <div className="px-3 pt-2 pb-2 border-t-2 border-[#0F1B2D] bg-white shrink-0">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (inputValue.trim()) {
              onSendMessage(inputValue)
            }
          }}
          className="flex items-center gap-2"
        >
          <input
            ref={inputRef}
            id="phoneChatInput"
            type="text"
            value={inputValue}
            onChange={(e) => onInputChange(e.target.value)}
            onFocus={() => setIsInputFocused(true)}
            onBlur={() => setIsInputFocused(false)}
            placeholder="Ketik santai di sini…"
            className="flex-1 min-w-0 px-3.5 py-2 rounded-full bg-[#F3FAF6] text-[12.5px] font-medium text-[#0F1B2D] placeholder:text-[#4A5B6B] focus:outline-none focus:ring-2 focus:ring-[#34D3A5]"
            autoComplete="off"
          />
          <button
            type="submit"
            className="w-9 h-9 rounded-full bg-[#34D3A5] border-2 border-[#0F1B2D] flex items-center justify-center shrink-0 hover:bg-[#19A98A] transition-colors cursor-pointer"
            aria-label="Kirim"
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#0F1B2D"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </button>
        </form>
        <div className="mt-2 mb-0.5 flex justify-center" aria-hidden="true">
          <div className="w-24 h-1 rounded-full bg-[#0F1B2D]/25" />
        </div>
      </div>
    </div>
  )

  if (useFallback2D) {
    return (
      <div className="relative w-full max-w-[332px] mx-auto transition-transform duration-300 sm:rotate-[1deg] hover:rotate-0 focus-within:rotate-0">
        <div className="relative w-full p-[10px] sm:p-[11px] rounded-[42px] sm:rounded-[46px] bg-[#16324F] border-[3px] border-[#0F1B2D] shadow-[8px_8px_0_#0F1B2D]">
          <div className="w-full h-[500px] sm:h-[548px]">{phoneScreenContent}</div>
        </div>
      </div>
    )
  }

  return (
    <div className="relative w-full flex flex-col items-center">
      <div
        ref={stageRef}
        style={{ touchAction: 'pan-y' }}
        className="w-full max-w-[430px] h-[490px] sm:h-[570px] lg:h-[600px] relative cursor-grab active:cursor-grabbing select-none"
      >
        {cssScreenContainer && createPortal(phoneScreenContent, cssScreenContainer)}
      </div>
      <div className="inline-flex items-center gap-2 -mt-2 px-3 py-1 rounded-full bg-white/85 dark:bg-[#12243A]/90 border border-[#0F1B2D]/25 dark:border-[#2A4766] text-[10.5px] sm:text-[11px] font-semibold text-[#4A5B6B] dark:text-[#9BB4CC] text-center">
        <span className="w-2 h-2 rounded-full bg-[#34D3A5] shrink-0" />
        <span>Mode 3D Interaktif · Geser untuk putar, klik layar untuk chat</span>
      </div>
    </div>
  )
}
