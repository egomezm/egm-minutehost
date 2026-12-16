export interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  rotation: number
  spin: number
  color: string
}

const COLORS = ['#ffd23f', '#00e5ff', '#ff4fd8', '#3cf08a', '#ff6b87', '#ffffff']

export function createParticles(
  width: number,
  count = 160,
  rng: () => number = Math.random,
): Particle[] {
  return Array.from({ length: count }, () => ({
    x: rng() * width,
    y: -20 - rng() * 400,
    vx: (rng() - 0.5) * 4,
    vy: 2 + rng() * 4,
    size: 8 + rng() * 10,
    rotation: rng() * Math.PI * 2,
    spin: (rng() - 0.5) * 0.3,
    color: COLORS[Math.floor(rng() * COLORS.length)],
  }))
}

export function stepParticle(p: Particle): void {
  p.x += p.vx
  p.y += p.vy
  p.vy += 0.05
  p.rotation += p.spin
}
