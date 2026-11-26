const { spawn } = require('node:child_process')
const { once } = require('node:events')
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')

const root = path.resolve('generated-artifacts/studio-benchmark')
async function run(args, expectedError) {
  const child = spawn(process.execPath, ['scripts/benchmark-studio.cjs', ...args], { stdio: ['ignore', 'pipe', 'pipe'] })
  let stdout = '', stderr = ''
  child.stdout.on('data', data => { stdout += data })
  child.stderr.on('data', data => { stderr += data })
  const watchdog = setTimeout(() => child.kill('SIGKILL'), 150000)
  const [code] = await once(child, 'close')
  clearTimeout(watchdog)
  const name = args.find(a => a.startsWith('--name=')).split('=')[1]
  const directory = path.join(root, name)
  assert(!fs.readdirSync(directory).some(file => file.startsWith('.work-')), 'Scratch workspace leaked')
  if (expectedError) {
    assert.notEqual(code, 0, 'Fault test unexpectedly succeeded')
    assert(stderr.includes(expectedError), stderr)
    assert(!fs.existsSync(path.join(directory, 'musica-studio-benchmark.mp4')), 'Partial MP4 leaked')
    console.log(`PASS ${name}: expected error, encoder exited, scratch and partial MP4 cleaned`)
    return { name, expectedError, cleanup: 'PASS' }
  }
  assert.equal(code, 0, stderr)
  const result = JSON.parse(stdout)
  console.log(`PASS ${name}: ${result.renderSeconds.toFixed(2)}s render, ${result.effectiveFramesPerSecond.toFixed(1)} fps, A/V delta ${result.avDeltaMs}ms`)
  return { name, ...result }
}
async function main() {
  const results = []
  for (const seconds of [15, 30]) {
    for (const aspect of ['landscape', 'portrait', 'square']) {
      for (let repeat = 1; repeat <= 2; repeat++) {
        const name = `${aspect}-${seconds}s-run${repeat}`
        console.log(`Rendering ${name} ...`)
        results.push(await run([`--duration=${seconds}`, `--aspect=${aspect}`, `--name=${name}`]))
      }
    }
  }
  results.push(await run(['--duration=15', '--name=fault-encoder', '--fault=encoder-exit'], 'ENCODER_FAILURE'))
  results.push(await run(['--duration=15', '--name=fault-timeout', '--timeout-ms=1'], 'BENCHMARK_TIMEOUT'))
  fs.writeFileSync(path.join(root, 'capacity-results.json'), JSON.stringify(results, null, 2) + '\n')
  console.log('PASS: 12 renders and 2 failure/cleanup checks; no production changes')
}
main().catch(error => { console.error(error); process.exitCode = 1 })
