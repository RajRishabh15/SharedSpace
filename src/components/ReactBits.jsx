import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/**
 * ReactBits-style GSAP SplitText:
 * Animates words into place with crisp editorial easing.
 */
export function SplitText({
  text,
  className = '',
  delay = 0,
  stagger = 0.045,
  as: Tag = 'h1',
  onScroll = false,
}) {
  const containerRef = useRef(null)

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const words = el.querySelectorAll('.rb-word')
    if (reduceMotion) {
      gsap.set(words, { opacity: 1, y: 0, rotateX: 0 })
      return
    }

    const ctx = gsap.context(() => {
      const anim = {
        opacity: 1,
        y: 0,
        rotateX: 0,
        duration: 0.72,
        stagger,
        delay,
        ease: 'power3.out',
      }
      if (onScroll) {
        anim.scrollTrigger = {
          trigger: el,
          start: 'top 88%',
          once: true,
        }
      }
      gsap.fromTo(
        words,
        { opacity: 0, y: 24, rotateX: -25 },
        anim
      )
    }, containerRef)

    return () => ctx.revert()
  }, [text, delay, stagger, onScroll])

  const parts = String(text).split(' ')

  return (
    <Tag ref={containerRef} className={className} style={{ perspective: '600px' }}>
      {parts.map((word, i) => (
        <span
          key={`${word}-${i}`}
          className="rb-word inline-block will-change-transform"
          style={{ transformOrigin: '50% 100%' }}
        >
          {word}
          {i < parts.length - 1 ? '\u00A0' : ''}
        </span>
      ))}
    </Tag>
  )
}

/**
 * ReactBits-style GSAP Magnet:
 * Smooth magnetic pull toward the pointer on hover.
 */
export function Magnet({ children, strength = 0.28, className = '', disabled = false }) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el || disabled) return
    const isTouch = window.matchMedia?.('(pointer: coarse)').matches
    if (isTouch) return

    const xTo = gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3.out' })
    const yTo = gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3.out' })

    const onMove = e => {
      const rect = el.getBoundingClientRect()
      const dx = (e.clientX - (rect.left + rect.width / 2)) * strength
      const dy = (e.clientY - (rect.top + rect.height / 2)) * strength
      xTo(dx)
      yTo(dy)
    }

    const onLeave = () => {
      xTo(0)
      yTo(0)
    }

    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)
    return () => {
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
    }
  }, [strength, disabled])

  return (
    <div ref={ref} className={`inline-block ${className}`}>
      {children}
    </div>
  )
}

/**
 * ReactBits-style SpotlightCard:
 * Cursor-reactive radial glow + subtle GSAP hover lift.
 */
export function SpotlightCard({
  children,
  className = '',
  spotlightColor = 'rgba(167, 139, 250, 0.22)',
}) {
  const cardRef = useRef(null)
  const [spot, setSpot] = useState({ x: 0, y: 0, opacity: 0 })

  const handleMove = e => {
    if (e.pointerType !== 'mouse' || !cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    setSpot({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      opacity: 1,
    })
  }

  return (
    <div
      ref={cardRef}
      onPointerMove={handleMove}
      onPointerLeave={() => setSpot(s => ({ ...s, opacity: 0 }))}
      className={`relative overflow-hidden ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px rounded-[inherit] transition-opacity duration-300"
        style={{
          opacity: spot.opacity,
          background: `radial-gradient(280px circle at ${spot.x}px ${spot.y}px, ${spotlightColor}, transparent 75%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  )
}

/**
 * ReactBits-style GSAP ScrollRevealGroup:
 * Choreographed staggered entrance on scroll.
 */
export function ScrollRevealGroup({ children, className = '', stagger = 0.09, y = 26 }) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const items = el.querySelectorAll(':scope > *')
    if (reduceMotion || !items.length) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        items,
        { opacity: 0, y, scale: 0.97 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.65,
          stagger,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
          },
        }
      )
    }, ref)

    return () => ctx.revert()
  }, [stagger, y])

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}
