import type { CartoonScene } from './visual-options'

export const SHIRT_COLOURS = {
  white: '#ffffff', black: '#20202b', red: '#e34b4b', blue: '#427fe1',
  green: '#39a36b', yellow: '#f5ce46', pink: '#ed80b4', purple: '#9860c9', orange: '#ef963f',
} as const
export type CartoonDirection = {
  scene: CartoonScene
  shirtColor: keyof typeof SHIRT_COLOURS
  action: 'guitar' | 'sing' | 'dance' | 'wave' | 'walk' | 'jump'
  timeOfDay: 'day' | 'night'
  performers: 1 | 2
}
export type CartoonCamera = 'static' | 'zoom-in' | 'pan'
export type CartoonPlan = { shots: CartoonDirection[]; camera: CartoonCamera }
export type CartoonInterpretation = {
  direction: CartoonDirection
  plan: CartoonPlan
  applied: string[]
  unsupported: string[]
  error: string
}
export const CARTOON_ACTION_LABELS = {
  guitar: 'playing guitar', sing: 'singing into a microphone', dance: 'dancing',
  wave: 'waving', walk: 'walking', jump: 'jumping',
} as const
export const CARTOON_CAMERA_LABELS = { static: 'Fixed camera', 'zoom-in': 'Slow zoom in', pan: 'Slow camera pan' } as const

export function describeCartoonShot(direction: CartoonDirection): string[] {
  return [
    `${direction.performers === 1 ? 'One performer' : 'Two performers'} (same outfit and action)`,
    `${direction.shirtColor} shirt`, CARTOON_ACTION_LABELS[direction.action],
    `${direction.scene} setting${direction.scene === 'sunset' ? '' : ` in ${direction.timeOfDay === 'night' ? 'night-time' : 'daylight'}`}`,
  ]
}

export function cartoonDirectionError(value: CartoonDirection): string {
  if (!value || !['stage', 'city', 'sunset', 'forest', 'beach'].includes(value.scene) ||
      !Object.hasOwn(SHIRT_COLOURS, value.shirtColor) ||
      !['guitar', 'sing', 'dance', 'wave', 'walk', 'jump'].includes(value.action) ||
      !['day', 'night'].includes(value.timeOfDay) || ![1, 2].includes(value.performers)) {
    return 'Choose supported cartoon details.'
  }
  return ''
}
export function cartoonPlanError(plan: CartoonPlan): string {
  if (!plan || !Array.isArray(plan.shots) || plan.shots.length < 1 || plan.shots.length > 3 ||
      !['static', 'zoom-in', 'pan'].includes(plan.camera)) return 'Choose one to three cartoon shots and a supported camera move.'
  return plan.shots.map(cartoonDirectionError).find(Boolean) || ''
}

/** Equal-duration shots; clip-relative timestamps, including the last frame. */
export function cartoonShotAtTime(plan: CartoonPlan, time: number, duration: number) {
  const safeDuration = Number.isFinite(duration) && duration > 0 ? duration : 15
  const safeTime = Number.isFinite(time) ? Math.max(0, time) : 0
  const position = Math.min(0.999999, safeTime / safeDuration) * plan.shots.length
  const index = Math.floor(position), shotDuration = safeDuration / plan.shots.length
  return { direction: plan.shots[index], index, progress: position - index, localTime: (position - index) * shotDuration, shotDuration }
}

/**
 * A deliberately small English grammar, not a generative AI or a best-effort
 * keyword extractor. Every non-grammar word must belong to a recognised detail.
 * Negation, conflicting details and unknown words block export.
 */
function parseCartoonShot(prompt: string, fallbackScene: CartoonScene, previous?: CartoonDirection) {
  const direction: CartoonDirection = previous ? { ...previous } : {
    scene: fallbackScene, shirtColor: 'blue', action: 'guitar',
    timeOfDay: fallbackScene === 'city' ? 'night' : 'day', performers: 1,
  }
  const unsupported: string[] = []
  let remaining = typeof prompt === 'string' ? prompt.toLowerCase().trim() : ''
  if (remaining.length > 500) unsupported.push('Use 500 characters or fewer')
  if (/[^\p{L}\p{N}\s,.;:!'"()-]/u.test(remaining)) unsupported.push('Use plain English instructions')
  if (/\b(?:no|not|never|without|except|instead|dont|don't|avoid)\b/.test(remaining)) {
    unsupported.push('Negative instructions are not supported; describe what should appear')
  }
  const picked = new Map<keyof CartoonDirection, string | number>()
  function assign<K extends keyof CartoonDirection>(key: K, value: CartoonDirection[K]) {
    const previous = picked.get(key)
    if (previous !== undefined && previous !== value) unsupported.push(`Conflicting ${key === 'shirtColor' ? 'shirt colours' : key === 'timeOfDay' ? 'times of day' : key}`)
    picked.set(key, value)
    // Generic assignment through a key union is safe: K binds value to its field.
    direction[key] = value
  }
  function consume(pattern: RegExp, use: (match: RegExpExecArray) => void) {
    remaining = remaining.replace(pattern, (...args: unknown[]) => {
      const match = args.slice(0, -2) as unknown as RegExpExecArray
      use(match)
      return ' '
    })
  }
  const colors = Object.keys(SHIRT_COLOURS).join('|')
  consume(new RegExp(`\\b(${colors})\\s+(?:t[ -]?)?shirts?\\b`, 'g'), match => assign('shirtColor', match[1] as CartoonDirection['shirtColor']))
  consume(new RegExp(`\\b(?:t[ -]?)?shirts?\\s+(?:is\\s+|in\\s+|colour\\s+|color\\s+)?(${colors})\\b`, 'g'), match => assign('shirtColor', match[1] as CartoonDirection['shirtColor']))
  consume(/\b(?:play(?:s|ing)?\s+(?:an?\s+|the\s+)?(?:acoustic\s+)?guitar|strum(?:s|ming)?(?:\s+(?:an?\s+|the\s+)?guitar)?)\b/g, () => assign('action', 'guitar'))
  consume(/\b(?:sing(?:s|ing)?)\b/g, () => assign('action', 'sing'))
  consume(/\b(?:danc(?:e|es|ing))\b/g, () => assign('action', 'dance'))
  consume(/\b(?:wav(?:e|es|ing))\b/g, () => assign('action', 'wave'))
  consume(/\bwalk(?:s|ing)?\b/g, () => assign('action', 'walk'))
  consume(/\bjump(?:s|ing)?\b/g, () => assign('action', 'jump'))
  consume(/\b(?:singer|guitarist|dancer)\b/g, match => {
    if (!picked.has('action')) assign('action', match[0] === 'singer' ? 'sing' : match[0] === 'dancer' ? 'dance' : 'guitar')
  })
  consume(/\b(?:stage|city|sunset|forest|beach)\b/g, match => assign('scene', match[0] as CartoonScene))
  consume(/\b(?:at\s+night|night(?:time)?|after[ -]dark)\b/g, () => assign('timeOfDay', 'night'))
  consume(/\b(?:day(?:time)?|daylight)\b/g, () => assign('timeOfDay', 'day'))
  consume(/\b(one|two|1|2)\s+(?:cartoon\s+)?(?:people|persons?|performers?|musicians?|characters?)\b/g, match => assign('performers', ['two', '2'].includes(match[1]) ? 2 : 1))
  // Grammar is intentionally narrow: adjectives, nouns and modifiers not
  // consumed above are not dismissed as "mood" or silently approximated.
  remaining = remaining
    .replace(/\b(?:a|an|the|and|in|on|at|of|with|wear|wears|wearing|dressed|shirt|shirts|person|someone|somebody|people|performer|performers|musician|musicians|character|characters|cartoon|2d|illustrated|please|make|show|create|draw|should|must|be|is|are|he|she|they|them|their|his|her|perform|performs|performing|set|background|scene|to|i|want|would|like|video|clip)\b/g, ' ')
    .replace(/[,.;:!'"()-]/g, ' ').replace(/\s+/g, ' ').trim()
  if (remaining) unsupported.push(`Not supported: ${remaining.slice(0, 180)}`)
  if (direction.scene === 'sunset' && picked.get('timeOfDay') === 'night') unsupported.push('Choose sunset or night, not both')
  // A prompt-selected city should use the same default as the scene selector.
  if (!picked.has('timeOfDay') && (!previous || picked.has('scene'))) direction.timeOfDay = direction.scene === 'city' ? 'night' : 'day'
  // Sunset has its own lighting, not an inherited night setting.
  if (direction.scene === 'sunset' && !picked.has('timeOfDay')) direction.timeOfDay = 'day'
  return { direction, unsupported }
}

export function interpretCartoonDirection(prompt: string, fallbackScene: CartoonScene = 'stage'): CartoonInterpretation {
  const unsupported: string[] = []
  let text = typeof prompt === 'string' ? prompt : ''
  if (text.length > 500) unsupported.push('Use 500 characters or fewer')
  // A camera move is global across all shots. Conflicting moves are never
  // silently resolved by whichever phrase happens to be parsed last.
  const cameras: CartoonCamera[] = []
  text = text.replace(/\b(?:(?:slow\s+)?zoom\s+in|(?:slow\s+)?(?:camera\s+)?pan|(?:static|fixed)\s+camera)\b/gi, phrase => {
    cameras.push(/zoom/i.test(phrase) ? 'zoom-in' : /pan/i.test(phrase) ? 'pan' : 'static')
    return ''
  })
  if (new Set(cameras).size > 1) unsupported.push('Choose one camera move for the clip')
  const clauses = text.split(/\bthen\b/i)
  if (clauses.length > 3) unsupported.push('Use at most three shots separated by “then”')
  if (clauses.length > 1 && clauses.some(clause => !clause.replace(/[,.;:\s]/g, '').trim())) {
    unsupported.push('Write a supported direction for every shot')
  }
  const shots: CartoonDirection[] = []
  for (const [index, clause] of clauses.slice(0, 3).entries()) {
    const parsed = parseCartoonShot(clause, fallbackScene, shots.at(-1))
    shots.push(parsed.direction)
    unsupported.push(...parsed.unsupported.map(value => clauses.length > 1 ? `Shot ${index + 1}: ${value}` : value))
  }
  const plan: CartoonPlan = { shots, camera: cameras[0] || 'static' }
  const direction = shots[0]
  const applied = [...describeCartoonShot(direction), CARTOON_CAMERA_LABELS[plan.camera], `${shots.length} ${shots.length === 1 ? 'shot' : 'evenly timed shots'}`]
  return {
    direction, plan, applied, unsupported: [...new Set(unsupported)],
    error: unsupported.length ? 'This direction includes unsupported or conflicting details. Edit it before creating a cartoon.' : '',
  }
}
