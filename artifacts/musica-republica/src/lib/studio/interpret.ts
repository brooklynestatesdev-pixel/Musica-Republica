import type { StudioSpec } from './types'

export function interpretPrompt(prompt: string): StudioSpec {
  if (prompt.length > 1000 || /[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(prompt)) throw new Error('Use a prompt of up to 1,000 characters without control characters.')
  if (/\b(porn|nude|naked|sexual|rape|nazi|genocide|hate speech|real person|celebrity|likeness of)\b/i.test(prompt)) {
    throw new Error('Use non-sexual, non-hateful scenery prompts without identifiable people or likeness requests.')
  }
  const p = prompt.toLowerCase()
  const scene = /city|rooftop|skyline|street/.test(p) ? 'city' : /road|sunset|desert|synthwave/.test(p) ? 'road' : 'rings'
  const color = /gold|yellow/.test(p) ? '#fbbf24' : /teal|ocean|blue/.test(p) ? '#22d3ee' : /pink|romantic/.test(p) ? '#f472b6' : '#a78bfa'
  const unsupported = []
  if (/danc|people|human|person|singer|lip.?sync|photoreal|realistic/.test(p)) unsupported.push('Realistic people, dancers and lip-sync are not supported. This version creates abstract animation only.')
  // A stable visual seed, not an authentication token or cryptographic identifier.
  // Keep interpretation identical in the browser and the development renderer.
  let seed = 2166136261
  for (let i = 0; i < prompt.length; i++) seed = Math.imul(seed ^ prompt.charCodeAt(i), 16777619) >>> 0
  return {
    scene, color, seed: seed % 100000,
    understood: [scene === 'city' ? 'Stylised night skyline' : scene === 'road' ? 'Sunset perspective road' : 'Particles and spectrum-style rings', `Palette: ${color}`, 'Animation intensity follows measured audio loudness'],
    approximated: ['Camera and cinematic language become procedural motion, not generated footage.', 'Genre words are creative guidance, not a trained genre classifier.'],
    unsupported,
  }
}
