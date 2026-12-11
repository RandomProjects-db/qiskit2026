'use client'

/**
 * Root-level mount for the persistent particle background.
 *
 * Mounts a single fixed, full-screen WebGL canvas behind all page content
 * (z-0), driven by full-page scroll. Content in the app sits at z-10+ with
 * transparent section backgrounds, so the particles show through the entire
 * page. A small fixed caption reflects the current shape.
 */

import dynamic from 'next/dynamic'
import type { Stage } from '@/components/ParticleMorph'

const ParticleMorph = dynamic(() => import('@/components/ParticleMorph'), { ssr: false })

// Seven shapes mapped across the page, one roughly per section.
const STAGES: Stage[] = [
  { title: 'Dilution fridge', description: 'Cooled near absolute zero so qubits can hold their state.' },
  { title: 'Surface code', description: 'A grid of qubits that catches its own errors.' },
  { title: 'Quantum circuit', description: 'Gates acting on qubits — the thing you write and run.' },
  { title: 'Bloch sphere', description: 'One qubit’s state, drawn as a point on a sphere.' },
  { title: 'Entangled pair', description: 'Two qubits whose results stay correlated at any distance.' },
  { title: 'Interference', description: 'Amplitudes add like waves so wrong answers cancel out.' },
  { title: 'Spring', description: 'A rotating phase winds into a helix. Same particles, new shape.' },
]

const COLORS = {
  dark: ['#FF7EB6', '#D4BBFF', '#FF7EB6', '#78A9FF', '#D4BBFF', '#FF7EB6', '#D4BBFF'],
  light: ['#be185d', '#6d28d9', '#be185d', '#1d4ed8', '#6d28d9', '#be185d', '#6d28d9'],
}

export function ParticleBackground() {
  return (
    <>
      {/* Fixed canvas behind everything. Progress starts at the hero's bottom
          (#top is the hero section id) and reaches 1 at the page bottom. */}
      <ParticleMorph stages={STAGES} colors={COLORS} theme="dark" startAfterSelector="#top" />
    </>
  )
}
