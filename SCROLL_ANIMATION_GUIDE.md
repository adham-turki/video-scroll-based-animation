# Complete Guide: Creating Apple-Style Scroll Animations

## Table of Contents
1. [Overview](#overview)
2. [Prerequisites](#prerequisites)
3. [Step-by-Step Process](#step-by-step-process)
4. [Video to Frame Conversion](#video-to-frame-conversion)
5. [Component Setup](#component-setup)
6. [Customization Options](#customization-options)
7. [Optimization Techniques](#optimization-techniques)
8. [Advanced Features](#advanced-features)
9. [Troubleshooting](#troubleshooting)
10. [Best Practices](#best-practices)

---

## Overview

This guide teaches you how to create Apple-style scroll animations that transform video content into interactive, frame-by-frame animations controlled by user scrolling. The technique uses Framer Motion for scroll tracking and HTML5 Canvas for rendering.

### What You'll Create
- Smooth, video-like animations controlled by scroll position
- Synchronized text overlays that appear/disappear at specific scroll points
- Responsive, high-performance animations that work on all devices
- Professional product showcases similar to Apple's website

---

## Prerequisites

### Required Tools
- **Node.js** (v14 or higher)
- **Next.js** project setup
- **FFmpeg** (for video conversion)
- **Code editor** (VS Code recommended)

### Required Dependencies
```bash
npm install framer-motion
npm install @types/node @types/react @types/react-dom
```

### Project Structure
```
your-project/
├── public/
│   └── frames/           # Your frame images
│       ├── 00000.jpg
│       ├── 00001.jpg
│       └── ...
├── components/
│   └── your-scroll.tsx   # Animation component
└── app/
    └── page.tsx          # Main page
```

---

## Step-by-Step Process

### Step 1: Prepare Your Video

#### Video Requirements
- **Format**: MP4, MOV, or AVI
- **Resolution**: 1920x1080 (recommended)
- **Duration**: 5-10 seconds (for 192 frames at 30fps)
- **Content**: Product rotation or transformation

#### Video Tips
- Use a tripod for stable shots
- Ensure consistent lighting
- Plan your animation sequence
- Consider the 360° rotation path

### Step 2: Convert Video to Frames

#### Using FFmpeg (Recommended)

```bash
# Install FFmpeg
# Mac: brew install ffmpeg
# Windows: Download from ffmpeg.org
# Ubuntu: sudo apt install ffmpeg

# Basic conversion to 192 frames
ffmpeg -i your-video.mp4 -vf "fps=30,scale=1920:1080" -frames:v 192 frames/output_%05d.jpg

# High quality conversion
ffmpeg -i your-video.mp4 -vf "fps=30,scale=1920:1080" -quality good -crf 20 -frames:v 192 frames/output_%05d.jpg

# For longer videos (adjust frame count)
ffmpeg -i your-video.mp4 -vf "fps=30,scale=1920:1080" -frames:v 240 frames/output_%05d.jpg
```

#### FFmpeg Parameters Explained
- `-i your-video.mp4`: Input file
- `-vf "fps=30,scale=1920:1080"`: Video filters (30fps, 1080p)
- `-quality good -crf 20`: Quality settings (lower = better quality)
- `-frames:v 192`: Number of frames to extract
- `frames/output_%05d.jpg`: Output pattern (00000.jpg, 00001.jpg, etc.)

#### Alternative Methods

**Online Converters**
- Ezgif.com: Video to frame sequence
- CloudConvert: Batch image export
- Convertio: Video to image sequence

**Adobe Software**
- Adobe Media Encoder: Export as image sequence
- After Effects: Render as image sequence
- Premiere Pro: Export as JPEG sequence

### Step 3: Organize Frame Files

```bash
# Create frames directory
mkdir -p public/frames-your-product

# Move and rename frames
# Ensure naming: 00000.jpg, 00001.jpg, 00002.jpg, etc.
```

#### File Naming Convention
- Always use 5-digit padding: `00000.jpg` to `00191.jpg`
- Consistent extension: `.jpg` or `.png`
- Sequential numbering: No gaps in sequence

### Step 4: Create the Animation Component

Copy the template component and customize it for your needs:

```tsx
"use client"

import { useEffect, useRef, useState } from "react"
import { motion, useScroll, useTransform, useSpring } from "framer-motion"

// Configuration
const FRAME_COUNT = 192
const IMAGE_PATH = "/frames-your-product/"

function getFramePath(index: number): string {
  const paddedIndex = index.toString().padStart(5, "0")
  return `${IMAGE_PATH}${paddedIndex}.jpg`
}

export default function YourProductScroll() {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [images, setImages] = useState<HTMLImageElement[]>([])
  const [loadingProgress, setLoadingProgress] = useState(0)
  const [isLoaded, setIsLoaded] = useState(false)

  // Scroll tracking
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  })

  // Smooth animation
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  })

  // Image preloading
  useEffect(() => {
    const loadedImages: HTMLImageElement[] = []
    let loadedCount = 0
    let successfulLoads = 0

    for (let i = 0; i < FRAME_COUNT; i++) {
      const img = new Image()
      img.src = getFramePath(i)

      img.onload = () => {
        loadedCount++
        successfulLoads++
        setLoadingProgress(Math.round((loadedCount / FRAME_COUNT) * 100))

        if (loadedCount === FRAME_COUNT && successfulLoads > 0) {
          setImages(loadedImages)
          setIsLoaded(true)
        }
      }

      img.onerror = () => {
        loadedCount++
        setLoadingProgress(Math.round((loadedCount / FRAME_COUNT) * 100))
      }

      loadedImages[i] = img
    }
  }, [])

  // Canvas rendering
  useEffect(() => {
    if (!isLoaded || images.length === 0) return

    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const render = () => {
      const frameIndex = Math.min(FRAME_COUNT - 1, Math.max(0, 
        Math.floor(smoothProgress.get() * (FRAME_COUNT - 1))
      ))

      const img = images[frameIndex]
      if (!img || !img.complete) return

      // Canvas setup
      const dpr = window.devicePixelRatio || 1
      const containerWidth = canvas.clientWidth
      const containerHeight = canvas.clientHeight

      canvas.width = containerWidth * dpr
      canvas.height = containerHeight * dpr

      ctx.scale(dpr, dpr)
      ctx.clearRect(0, 0, containerWidth, containerHeight)

      // Aspect ratio handling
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

  // Text animations
  const titleOpacity = useTransform(scrollYProgress, [0, 0.12], [1, 0])
  const phase1Opacity = useTransform(scrollYProgress, [0.18, 0.28, 0.42, 0.52], [0, 1, 1, 0])
  const phase2Opacity = useTransform(scrollYProgress, [0.52, 0.62, 0.76, 0.86], [0, 1, 1, 0])
  const finalOpacity = useTransform(scrollYProgress, [0.88, 0.95], [0, 1])

  return (
    <>
      {/* Loading Screen */}
      {!isLoaded && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black">
          <div className="mb-4 text-xl font-medium tracking-tight text-white/80">Your Product</div>
          <div className="mb-6">
            <motion.div className="h-0.5 w-56 overflow-hidden rounded-full bg-white/10">
              <motion.div
                className="h-full bg-white/80"
                initial={{ width: 0 }}
                animate={{ width: `${loadingProgress}%` }}
                transition={{ duration: 0.2 }}
              />
            </motion.div>
          </div>
          <motion.p className="font-mono text-xs tracking-widest text-white/30">
            Loading {loadingProgress}%
          </motion.p>
        </div>
      )}

      {/* Scroll Container */}
      <div ref={containerRef} className="relative h-[500vh]">
        {/* Sticky Canvas */}
        <div className="sticky top-0 flex h-screen w-full items-center justify-center overflow-hidden">
          <canvas ref={canvasRef} className="h-full w-full" />

          {/* Text Overlays */}
          <div className="pointer-events-none absolute inset-0">
            {/* Title Phase */}
            <motion.div className="absolute inset-x-0 bottom-0" style={{ opacity: titleOpacity }}>
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-transparent" />
              <div className="relative px-6 pb-16 md:px-12 md:pb-20 lg:px-20">
                <motion.p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.5em] text-white/70">
                  Introducing
                </motion.p>
                <motion.h1 className="text-6xl font-bold tracking-tighter text-white md:text-8xl lg:text-9xl">
                  Your Product
                </motion.h1>
                <motion.p className="mt-4 max-w-md text-base font-normal tracking-wide text-white/70">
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
```

### Step 5: Integrate Component

```tsx
// app/page.tsx
import YourProductScroll from "@/components/your-product-scroll"

export default function Home() {
  return (
    <main className="relative bg-black">
      <YourProductScroll />
      
      {/* Other content sections */}
      <section className="min-h-screen">
        {/* Your content */}
      </section>
    </main>
  )
}
```

---

## Customization Options

### Frame Count Adjustment

```tsx
// For shorter animations
const FRAME_COUNT = 96   // Half the frames, faster loading

// For smoother animations  
const FRAME_COUNT = 240  // More frames, smoother but heavier

// Dynamic based on device
const FRAME_COUNT = typeof window !== 'undefined' && window.innerWidth < 768 ? 96 : 192
```

### Scroll Speed Control

```tsx
// Slower scroll (more scroll distance)
<div ref={containerRef} className="relative h-[800vh]">

// Faster scroll (less scroll distance)
<div ref={containerRef} className="relative h-[300vh]">

// Dynamic scroll height
<div ref={containerRef} className="relative h-[500vh] md:h-[700vh]">
```

### Animation Physics

```tsx
// More responsive (less damping)
const smoothProgress = useSpring(scrollYProgress, {
  stiffness: 200,
  damping: 20,
  restDelta: 0.001,
})

// Smoother (more damping)
const smoothProgress = useSpring(scrollYProgress, {
  stiffness: 50,
  damping: 40,
  restDelta: 0.001,
})
```

### Text Timing Customization

```tsx
// Phase 1: 0-15% of scroll
const phase1Opacity = useTransform(scrollYProgress, [0, 0.15], [1, 0])

// Phase 2: 20-60% of scroll with fade in/out
const phase2Opacity = useTransform(scrollYProgress, [0.2, 0.4, 0.6], [0, 1, 0])

// Complex timing with multiple points
const complexOpacity = useTransform(scrollYProgress, 
  [0, 0.1, 0.3, 0.5, 0.7, 0.9, 1], 
  [0, 1, 1, 0.5, 0.5, 1, 0]
)
```

---

## Optimization Techniques

### Image Optimization

```bash
# Optimize JPEGs for web
ffmpeg -i your-video.mp4 -vf "fps=30,scale=1920:1080" -quality good -crf 25 -frames:v 192 frames/output_%05d.jpg

# Further optimize with ImageMagick
mogrify -quality 85 -strip frames/*.jpg

# Create WebP versions (smaller files)
ffmpeg -i your-video.mp4 -vf "fps=30,scale=1920:1080" -frames:v 192 frames/output_%05d.webp
```

### Lazy Loading Strategy

```tsx
// Load frames on demand
const loadFrameRange = async (startIndex: number, endIndex: number) => {
  for (let i = startIndex; i <= endIndex; i++) {
    if (!images[i]) {
      const img = new Image()
      img.src = getFramePath(i)
      // Load logic...
    }
  }
}

// Load frames near current scroll position
useEffect(() => {
  const currentIndex = Math.floor(smoothProgress.get() * FRAME_COUNT)
  const range = 10 // Load 10 frames before and after
  loadFrameRange(Math.max(0, currentIndex - range), Math.min(FRAME_COUNT - 1, currentIndex + range))
}, [smoothProgress.get()])
```

### Performance Monitoring

```tsx
// Add performance monitoring
const [fps, setFps] = useState(0)
const lastTime = useRef(performance.now())

const render = () => {
  const currentTime = performance.now()
  const delta = currentTime - lastTime.current
  setFps(Math.round(1000 / delta))
  lastTime.current = currentTime
  
  // Your render logic...
}
```

### Memory Management

```tsx
// Cleanup unused images
useEffect(() => {
  return () => {
    images.forEach(img => {
      if (img.src.startsWith('blob:')) {
        URL.revokeObjectURL(img.src)
      }
    })
  }
}, [])
```

---

## Advanced Features

### Multiple Video Sections

```tsx
// Create multiple scroll animations
export default function Home() {
  return (
    <main>
      <ProductVideo1 />
      <ProductVideo2 />
      <ProductVideo3 />
    </main>
  )
}
```

### Interactive Elements

```tsx
// Add click interactions
const handleCanvasClick = (event: MouseEvent) => {
  const canvas = canvasRef.current
  if (!canvas) return
  
  const rect = canvas.getBoundingClientRect()
  const x = event.clientX - rect.left
  const y = event.clientY - rect.top
  
  // Calculate which frame was clicked
  const frameIndex = Math.floor((x / canvas.width) * FRAME_COUNT)
  console.log(`Clicked on frame ${frameIndex}`)
}

useEffect(() => {
  const canvas = canvasRef.current
  if (canvas) {
    canvas.addEventListener('click', handleCanvasClick)
    return () => canvas.removeEventListener('click', handleCanvasClick)
  }
}, [])
```

### Auto-Scroll Feature

```tsx
const [autoScroll, setAutoScroll] = useState(false)

useEffect(() => {
  if (autoScroll) {
    const interval = setInterval(() => {
      window.scrollBy(0, 2)
    }, 50)
    return () => clearInterval(interval)
  }
}, [autoScroll])

// Add control button
<button onClick={() => setAutoScroll(!autoScroll)}>
  {autoScroll ? 'Pause' : 'Play'} Animation
</button>
```

### Scroll Progress Indicator

```tsx
const ScrollProgress = () => {
  const { scrollYProgress } = useScroll()
  
  return (
    <motion.div 
      className="fixed top-0 left-0 right-0 h-1 bg-white/20 z-50"
      style={{ scaleX: scrollYProgress }}
    />
  )
}
```

---

## Troubleshooting

### Common Issues

#### Images Not Loading
```tsx
// Check file paths
console.log(getFramePath(0)) // Should show correct path

// Verify files exist
fetch(getFramePath(0)).then(response => {
  console.log('File exists:', response.ok)
})
```

#### Performance Issues
```tsx
// Reduce frame count for mobile
const FRAME_COUNT = typeof window !== 'undefined' && window.innerWidth < 768 ? 96 : 192

// Use requestAnimationFrame optimization
const rafId = useRef<number>()

const render = () => {
  // Render logic...
  rafId.current = requestAnimationFrame(render)
}
```

#### Memory Leaks
```tsx
// Proper cleanup
useEffect(() => {
  return () => {
    if (rafId.current) {
      cancelAnimationFrame(rafId.current)
    }
  }
}, [])
```

#### CORS Issues
```tsx
// For external images, use proxy or CORS headers
const getFramePath = (index: number) => {
  const paddedIndex = index.toString().padStart(5, "0")
  return `/api/proxy/image?path=frames/${paddedIndex}.jpg`
}
```

### Debug Mode

```tsx
// Add debug overlay
const DebugPanel = () => {
  const { scrollYProgress } = useScroll()
  const [currentFrame, setCurrentFrame] = useState(0)
  
  useEffect(() => {
    const frame = Math.floor(scrollYProgress.get() * FRAME_COUNT)
    setCurrentFrame(frame)
  }, [scrollYProgress])
  
  return (
    <div className="fixed top-4 right-4 bg-black/80 text-white p-4 rounded-lg text-xs">
      <div>Scroll: {Math.round(scrollYProgress.get() * 100)}%</div>
      <div>Frame: {currentFrame}/{FRAME_COUNT}</div>
      <div>FPS: {fps}</div>
    </div>
  )
}
```

---

## Best Practices

### File Organization
```
public/
├── frames-product1/
│   ├── 00000.jpg
│   └── ...
├── frames-product2/
│   ├── 00000.jpg
│   └── ...
└── frames-shared/
    ├── loading.jpg
    └── error.jpg
```

### Naming Conventions
- Components: `ProductScroll.tsx`, `VideoAnimation.tsx`
- Frame folders: `frames-product-name/`
- Variables: `frameCount`, `scrollProgress`, `canvasRef`

### Performance Guidelines
1. **Limit frame count** to 192 or fewer
2. **Optimize images** for web (85% quality JPEG)
3. **Use lazy loading** for large animations
4. **Monitor memory usage** on mobile devices
5. **Test performance** on slow connections

### Responsive Design
```tsx
// Adjust for different screen sizes
const getResponsiveConfig = () => {
  const width = typeof window !== 'undefined' ? window.innerWidth : 1920
  
  if (width < 768) {
    return { frameCount: 96, quality: 70 }
  } else if (width < 1024) {
    return { frameCount: 144, quality: 80 }
  } else {
    return { frameCount: 192, quality: 85 }
  }
}
```

### Accessibility
```tsx
// Add keyboard navigation
useEffect(() => {
  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      window.scrollBy(0, 50)
    } else if (e.key === 'ArrowUp') {
      window.scrollBy(0, -50)
    }
  }
  
  window.addEventListener('keydown', handleKeyDown)
  return () => window.removeEventListener('keydown', handleKeyDown)
}, [])
```

---

## Quick Reference

### Essential Code Snippets

**Basic Component Structure**
```tsx
const { scrollYProgress } = useScroll({
  target: containerRef,
  offset: ["start start", "end end"],
})

const smoothProgress = useSpring(scrollYProgress, {
  stiffness: 100,
  damping: 30,
})
```

**Frame Selection**
```tsx
const frameIndex = Math.min(FRAME_COUNT - 1, Math.max(0, 
  Math.floor(smoothProgress.get() * (FRAME_COUNT - 1))
))
```

**Canvas Rendering**
```tsx
ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight)
```

**Text Animation**
```tsx
const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0])
```

### FFmpeg Commands
```bash
# Basic conversion
ffmpeg -i video.mp4 -vf "fps=30,scale=1920:1080" -frames:v 192 frames/output_%05d.jpg

# High quality
ffmpeg -i video.mp4 -vf "fps=30,scale=1920:1080" -crf 20 -frames:v 192 frames/output_%05d.jpg

# WebP format
ffmpeg -i video.mp4 -vf "fps=30,scale=1920:1080" -frames:v 192 frames/output_%05d.webp
```

---

## Conclusion

You now have everything needed to create professional Apple-style scroll animations. The key is:

1. **High-quality video source** with smooth motion
2. **Proper frame extraction** at consistent intervals
3. **Optimized images** for web performance
4. **Smooth scroll tracking** with Framer Motion
5. **Responsive canvas rendering** for all devices

Start with simple animations and gradually add complexity. Test thoroughly on different devices and network conditions to ensure optimal performance.

Happy animating! 🎬
