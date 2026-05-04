"use client"

import { useEffect, useRef, useState } from "react"
import { motion, useScroll, useTransform, useSpring } from "framer-motion"

const FRAME_COUNT = 192 // Adjust based on your frame count
const IMAGE_PATH = "/frames-new/" // Your new frames folder

function getFramePath(index: number): string {
  const paddedIndex = index.toString().padStart(5, "0")
  return `${IMAGE_PATH}${paddedIndex}.jpg`
}

export default function YourNewScroll() {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [images, setImages] = useState<HTMLImageElement[]>([])
  const [loadingProgress, setLoadingProgress] = useState(0)
  const [isLoaded, setIsLoaded] = useState(false)
  const [successCount, setSuccessCount] = useState(0)

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  })

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  })

  // Preload all images
  useEffect(() => {
    const loadedImages: HTMLImageElement[] = []
    let loadedCount = 0
    let successfulLoads = 0

    for (let i = 0; i < FRAME_COUNT; i++) {
      const img = new Image()
      img.src = getFramePath(i)

      img.onload = () => {
        console.log(`Image ${i} loaded successfully: ${getFramePath(i)}`)
        loadedCount++
        successfulLoads++
        setLoadingProgress(Math.round((loadedCount / FRAME_COUNT) * 100))
        setSuccessCount(successfulLoads)

        if (loadedCount === FRAME_COUNT) {
          console.log(`Loading complete. Success count: ${successfulLoads}/${FRAME_COUNT}`)
          if (successfulLoads > 0) {
            setImages(loadedImages)
            setIsLoaded(true)
          } else {
            console.error('No images loaded successfully')
          }
        }
      }

      img.onerror = (error) => {
        console.error(`Failed to load image ${i}: ${getFramePath(i)}`, error)
        loadedCount++
        setLoadingProgress(Math.round((loadedCount / FRAME_COUNT) * 100))

        if (loadedCount === FRAME_COUNT) {
          console.log(`Loading complete. Success count: ${successfulLoads}/${FRAME_COUNT}`)
          if (successfulLoads > 0) {
            setImages(loadedImages)
            setIsLoaded(true)
          } else {
            console.error('No images loaded successfully')
          }
        }
      }

      loadedImages[i] = img
    }
  }, [])

  // Draw frame to canvas
  useEffect(() => {
    if (!isLoaded || images.length === 0) return

    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const render = () => {
      const frameIndex = Math.min(FRAME_COUNT - 1, Math.max(0, Math.floor(smoothProgress.get() * (FRAME_COUNT - 1))))

      const img = images[frameIndex]
      if (!img || !img.complete || img.naturalWidth === 0) return

      // Set canvas size to match image aspect ratio
      const dpr = window.devicePixelRatio || 1
      const containerWidth = canvas.clientWidth
      const containerHeight = canvas.clientHeight

      canvas.width = containerWidth * dpr
      canvas.height = containerHeight * dpr

      ctx.scale(dpr, dpr)
      ctx.clearRect(0, 0, containerWidth, containerHeight)

      const imgAspect = img.width / img.height
      const canvasAspect = containerWidth / containerHeight

      let drawWidth, drawHeight, drawX, drawY

      if (imgAspect > canvasAspect) {
        drawHeight = containerHeight
        drawWidth = containerHeight * imgAspect
        drawX = (containerWidth - drawWidth) / 2
        drawY = 0
      } else {
        drawWidth = containerWidth
        drawHeight = containerWidth / imgAspect
        drawX = 0
        drawY = (containerHeight - drawHeight) / 2
      }

      ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight)
    }

    render()
    const unsubscribe = smoothProgress.on("change", render)

    window.addEventListener("resize", render)
    return () => {
      unsubscribe()
      window.removeEventListener("resize", render)
    }
  }, [isLoaded, images, smoothProgress])

  // Customize your text animations here
  const titleOpacity = useTransform(scrollYProgress, [0, 0.12], [1, 0])
  const phase1Opacity = useTransform(scrollYProgress, [0.18, 0.28, 0.42, 0.52], [0, 1, 1, 0])
  const phase2Opacity = useTransform(scrollYProgress, [0.52, 0.62, 0.76, 0.86], [0, 1, 1, 0])
  const finalOpacity = useTransform(scrollYProgress, [0.88, 0.95], [0, 1])

  return (
    <>
      {/* Loading Screen */}
      {!isLoaded && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#050505]">
          <div className="mb-4 text-xl font-medium tracking-tight text-white/80">Your Product</div>
          <div className="mb-6">
            <motion.div
              className="h-[2px] w-56 overflow-hidden rounded-full bg-white/10"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <motion.div
                className="h-full bg-white/80"
                initial={{ width: 0 }}
                animate={{ width: `${loadingProgress}%` }}
                transition={{ duration: 0.2 }}
              />
            </motion.div>
          </div>
          <motion.p
            className="font-mono text-xs tracking-widest text-white/30"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            Loading {loadingProgress}%
          </motion.p>
          {loadingProgress === 100 && successCount === 0 && (
            <motion.p className="mt-4 text-xs text-red-400" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              No images loaded. Check image paths.
            </motion.p>
          )}
        </div>
      )}

      {/* Scroll Container */}
      <div ref={containerRef} className="relative h-[500vh]">
        {/* Sticky Canvas */}
        <div className="sticky top-0 flex h-screen w-full items-center justify-center overflow-hidden">
          <canvas ref={canvasRef} className="h-full w-full" />

          {/* Text Overlays - Customize these */}
          <div className="pointer-events-none absolute inset-0">
            <motion.div className="absolute inset-x-0 bottom-0" style={{ opacity: titleOpacity }}>
              <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/80 to-transparent" />
              <div className="relative px-6 pb-16 md:px-12 md:pb-20 lg:px-20">
                <motion.p
                  className="mb-4 text-[10px] font-semibold uppercase tracking-[0.5em] text-white/70"
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.3, duration: 0.6 }}
                >
                  Introducing
                </motion.p>
                <motion.h1
                  className="text-6xl font-bold tracking-tighter text-white md:text-8xl lg:text-9xl"
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.5, duration: 0.8 }}
                  style={{ textShadow: "0 4px 30px rgba(0,0,0,0.5)" }}
                >
                  Your Product
                </motion.h1>
                <motion.p
                  className="mt-4 max-w-md text-base font-normal tracking-wide text-white/70 md:text-lg"
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.7, duration: 0.8 }}
                >
                  Your tagline here.
                </motion.p>
              </div>
            </motion.div>

            {/* Add more text phases as needed */}
          </div>
        </div>
      </div>
    </>
  )
}
