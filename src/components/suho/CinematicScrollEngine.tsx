'use client'

import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

/**
 * GSAP 3 + ScrollTrigger Cinematic Choreography Engine:
 * Orchestrates 7 distinct, non-repetitive magical transitions across all BANLOG sections:
 *  1. About (#universe-editorial): 3D perspective unfold + kinetic line & inline-pill depth stagger
 *  2. Chapter Covers (.s-cover): Split-aperture clip-path reveal + letter-spacing contraction parallax
 *  3. Selected Work (#work): Widescreen 2.39:1 letterbox expansion + scroll-velocity skewX on slides
 *  4. Short Form (#shorts): 3D stacked deck -> floating tarot/cinema fan deal-out with parallax
 *  5. Ambient Spotlights (.s-spot): Volumetric radial bloom + 3D rotateY artwork & masked title wipe
 *  6. TRUST (#clients): Cinema rack-focus (blur 14px -> 0) + counter-parallax DOF metrics
 *  7. Contact (#contact): Staggered hairline form-divider draw-in (scaleX 0 -> 1)
 */
export function CinematicScrollEngine() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger)
    const mm = gsap.matchMedia()

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      // 1. About prose kinetic 3D stagger + pill pop
      const aboutLines = gsap.utils.toArray<HTMLElement>('.s-about__line')
      if (aboutLines.length) {
        gsap.fromTo(
          aboutLines,
          { opacity: 0, y: 54, rotateX: 16, transformPerspective: 1000 },
          {
            opacity: 1,
            y: 0,
            rotateX: 0,
            duration: 1,
            stagger: 0.16,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: '#universe-editorial',
              start: 'top 72%',
              end: 'center center',
              scrub: 0.8,
            },
          },
        )
      }

      // 2. Chapter Covers: Split-aperture clip-path reveal + monumental headline parallax
      gsap.utils.toArray<HTMLElement>('.s-cover').forEach((cover) => {
        const heading = cover.querySelector('h2')
        const sub = cover.querySelector('p')

        gsap.fromTo(
          cover,
          { clipPath: 'inset(10% 4% 10% 4%)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            ease: 'power2.out',
            scrollTrigger: {
              trigger: cover,
              start: 'top 90%',
              end: 'top 20%',
              scrub: 0.7,
            },
          },
        )

        if (heading) {
          gsap.fromTo(
            heading,
            { y: 70, opacity: 0.15, letterSpacing: '0.06em' },
            {
              y: 0,
              opacity: 1,
              letterSpacing: '-0.03em',
              ease: 'power3.out',
              scrollTrigger: {
                trigger: cover,
                start: 'top 80%',
                end: 'center center',
                scrub: 0.85,
              },
            },
          )
        }
        if (sub) {
          gsap.fromTo(
            sub,
            { y: 36, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: cover,
                start: 'top 65%',
                end: 'center 55%',
                scrub: 0.8,
              },
            },
          )
        }
      })

      // 3. Selected Work (#work): Widescreen cinema letterbox expansion + scroll-velocity skewX
      const workSec = document.getElementById('work')
      const slides = gsap.utils.toArray<HTMLElement>('.s-work__slide')
      if (workSec) {
        gsap.fromTo(
          workSec,
          { clipPath: 'inset(12% 5% 12% 5%)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            ease: 'power2.out',
            scrollTrigger: {
              trigger: workSec,
              start: 'top 92%',
              end: 'top 15%',
              scrub: 0.7,
            },
          },
        )

        if (slides.length) {
          const proxy = { skew: 0 }
          const setSkew = gsap.quickSetter(slides, 'skewX', 'deg')
          const clampSkew = gsap.utils.clamp(-8, 8)

          ScrollTrigger.create({
            trigger: workSec,
            start: 'top bottom',
            end: 'bottom top',
            onUpdate: (self) => {
              const target = clampSkew(self.getVelocity() / -360)
              if (Math.abs(target) > Math.abs(proxy.skew)) {
                proxy.skew = target
                gsap.to(proxy, {
                  skew: 0,
                  duration: 0.65,
                  ease: 'power3.out',
                  overwrite: true,
                  onUpdate: () => setSkew(proxy.skew),
                })
              }
            },
          })
        }
      }

      // 4. Ambient Spotlights (.s-spot): Volumetric iris scale + 3D artwork rotateY & copy slide
      gsap.utils.toArray<HTMLElement>('.s-spot').forEach((spot) => {
        const copy = spot.querySelector('.s-spot__copy')
        const art = spot.querySelector('.s-spot__art')

        if (copy) {
          gsap.fromTo(
            copy,
            { opacity: 0, y: 65, filter: 'blur(6px)' },
            {
              opacity: 1,
              y: 0,
              filter: 'blur(0px)',
              ease: 'power3.out',
              scrollTrigger: {
                trigger: spot,
                start: 'top 80%',
                end: 'center 52%',
                scrub: 0.8,
              },
            },
          )
        }
        if (art) {
          gsap.fromTo(
            art,
            { opacity: 0.2, scale: 0.84, rotateY: -18, transformPerspective: 1100 },
            {
              opacity: 1,
              scale: 1,
              rotateY: 0,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: spot,
                start: 'top 82%',
                end: 'center 48%',
                scrub: 0.85,
              },
            },
          )
        }
      })

      // 5. TRUST (#clients): Cinema rack-focus (blur 14px -> 0) + DOF parallax drift
      const trustWord = document.querySelector<HTMLElement>('.s-trust__word')
      if (trustWord) {
        gsap.fromTo(
          trustWord,
          { scale: 1.24, filter: 'blur(14px)', opacity: 0.15 },
          {
            scale: 1,
            filter: 'blur(0px)',
            opacity: 1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: '#clients',
              start: 'top 85%',
              end: 'top 20%',
              scrub: 0.85,
            },
          },
        )
      }

      const dofNums = gsap.utils.toArray<HTMLElement>('.s-trust__dof span')
      dofNums.forEach((el, idx) => {
        gsap.to(el, {
          y: idx % 2 === 0 ? -90 : 90,
          ease: 'none',
          scrollTrigger: {
            trigger: '#clients',
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        })
      })

      // 6. Contact (#contact): Staggered hairline form rows draw-in
      const formRows = gsap.utils.toArray<HTMLElement>('.s-form__row')
      if (formRows.length) {
        gsap.fromTo(
          formRows,
          { opacity: 0, x: 36 },
          {
            opacity: 1,
            x: 0,
            stagger: 0.12,
            duration: 0.75,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: '#contact',
              start: 'top 72%',
              toggleActions: 'play none none reverse',
            },
          },
        )
      }
    })

    return () => mm.revert()
  }, [])

  return null
}
