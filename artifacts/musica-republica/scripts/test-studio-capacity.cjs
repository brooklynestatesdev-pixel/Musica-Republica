const { spawn } = require('node:child_process')
const { once } = require('node:events')
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')

const root = path.resolve('generated-artifacts/studio-benchmark')
async function run(args, expectedError) {
  const name = args.find(a => a.startsWith('--name=')).split('=')[1]
  const directory = path.join(root, name)
  if (expectedError) {
    fs.mkdirSync(directory, { recursive: true })
    // Reusing a run name must not leave stale success evidence after failure.
    for (const file of ['musica-studio-benchmark.mp4', 'thumbnail.jpg', 'ffprobe.json', 'results.json']) {
      fs.writeFileSync(path.join(directory, file), 'stale success')
    }
  }
  const child = spawn(process.execPath, ['scripts/benchmark-studio.cjs', ...args], {
    stdio: ['ignore', 'pipe', 'pipe'], detached: true,
  })
  let stdout = '', stderr = ''
  child.stdout.on('data', data => { stdout += data })
  child.stderr.on('data', data => { stderr += data })
  let watchdogFired = false
  const watchdog = setTimeout(() => {
    watchdogFired = true
    // Include FFmpeg if the benchmark itself hangs; do not orphan an encoder.
    process.kill(-child.pid, 'SIGKILL')
  }, 150000)
  const [code] = await once(child, 'close')
  clearTimeout(watchdog)
  assert(!watchdogFired, `${name}: suite watchdog fired; benchmark cleanup did not finish`)
  assert(!fs.readdirSync(directory).some(file => file.startsWith('.work-')), 'Scratch workspace leaked')
  if (expectedError) {
    assert.notEqual(code, 0, 'Fault test unexpectedly succeeded')
    assert(stderr.includes(expectedError), stderr)
    for (const file of ['musica-studio-benchmark.mp4', 'thumbnail.jpg', 'ffprobe.json', 'results.json']) {
      assert(!fs.existsSync(path.join(directory, file)), `Stale/partial output leaked: ${file}`)
    }
    const failure = JSON.parse(fs.readFileSync(path.join(directory, 'failure.json'), 'utf8'))
    assert.equal(failure.reason, expectedError)
    assert.equal(failure.encoderClosed, true, 'Encoder close was not observed')
    assert.throws(() => process.kill(failure.encoderPid, 0), { code: 'ESRCH' }, 'Encoder still running')
    if (args.includes('--fault=encoder-midstream')) {
      assert.equal(failure.framesWritten, 30, 'Fault was not injected after 30 written frames')
      assert(failure.partialOutputBytes > 0, 'Midstream failure must exercise a real partial output')
    }
    console.log(`PASS ${name}: expected error, encoder exited, scratch and partial MP4 cleaned`)
    return { name, expectedError, ...failure, cleanup: 'PASS' }
  }
  assert.equal(code, 0, stderr)
  const result = JSON.parse(stdout)
  assert.equal(result.decodedVideoFrames, result.frames)
  for (const field of ['renderSeconds', 'totalSeconds', 'decodeSeconds', 'nodePeakRssMiB', 'ffmpegPeakRssMiB', 'peakScratchBytes']) {
    assert(Number.isFinite(result[field]) && result[field] > 0, `Missing measurement: ${field}`)
  }
  assert.equal(result.peakScratchBytes, 44 + result.requestedSeconds * 48000 * 2)
  console.log(`PASS ${name}: ${result.renderSeconds.toFixed(2)}s render, ${result.effectiveFramesPerSecond.toFixed(1)} fps, A/V delta ${result.avDeltaMs}ms`)
  return { name, ...result }
}
async function main() {
  fs.mkdirSync(root, { recursive: true })
  fs.rmSync(path.join(root, 'capacity-results.json'), { force: true })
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
  results.push(await run(['--duration=15', '--name=fault-midstream', '--fault=encoder-midstream'], 'ENCODER_FAILURE'))
  results.push(await run(['--duration=15', '--name=fault-timeout', '--timeout-ms=1'], 'BENCHMARK_TIMEOUT'))
  for (const invalid of ['--duration=16', '--aspect=diagonal', '--name=../escape', '--timeout-ms=0']) {
    const child = spawn(process.execPath, ['scripts/benchmark-studio.cjs', invalid], { stdio: ['ignore', 'ignore', 'pipe'] })
    let stderr = ''
    child.stderr.on('data', data => { stderr += data })
    const timer = setTimeout(() => child.kill('SIGKILL'), 10000)
    const [code, signal] = await once(child, 'close')
    clearTimeout(timer)
    assert.equal(signal, null, 'Invalid-configuration test hung')
    assert.notEqual(code, 0)
    assert.match(stderr, /Invalid benchmark configuration|Invalid run name/)
    results.push({ invalid, rejected: true })
  }
  fs.writeFileSync(path.join(root, 'capacity-results.json'), JSON.stringify(results, null, 2) + '\n')
  console.log('PASS: 12 renders, 3 failure/cleanup checks and 4 invalid configurations; no production changes')
}
main().catch(error => { console.error(error); process.exitCode = 1 })
