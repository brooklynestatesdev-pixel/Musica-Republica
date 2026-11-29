import assert from 'node:assert/strict'
import { deviceStudioEnabled } from '../src/lib/studio/device-release'
import { interpretPrompt } from '../src/lib/studio/interpret'

const cases: [string, Parameters<typeof deviceStudioEnabled>[0], boolean][] = [
  ['Development works without production activation', { nodeEnv: 'development' }, true],
  ['Production defaults off', { nodeEnv: 'production' }, false],
  ['Deployment marker fails closed despite development mode', { nodeEnv: 'development', deployment: '1' }, false],
  ['Explicit disable also works in development', { nodeEnv: 'development', enabled: 'false' }, false],
  ['Production requires an exact activation value', { nodeEnv: 'production', enabled: 'TRUE' }, false],
  ['Approved activation can enable verified device exports', { nodeEnv: 'production', enabled: 'true' }, true],
  ['Deployment activation uses the same explicit gate', { deployment: '1', enabled: 'true' }, true],
]
for (const [label, environment, expected] of cases) {
  assert.equal(deviceStudioEnabled(environment), expected, label)
  console.log(`PASS ${label}`)
}
const acceptance = interpretPrompt('Create a beautiful cinematic Afrobeats music video featuring a futuristic African city at night, colourful neon lights, moving cameras, dancers, luxury rooftops and visual transitions that follow the rhythm of my song.')
assert.equal(acceptance.scene, 'city')
assert(acceptance.unsupported.some(note => /dancers/.test(note)))
assert(acceptance.approximated.some(note => /not generated footage/.test(note)))
console.log('PASS Acceptance prompt selects stylised city and honestly reports dancers and cinematic approximations')
