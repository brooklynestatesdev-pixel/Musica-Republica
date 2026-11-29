const { test } = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { resolve } = require('node:path')
const { createRequire } = require('node:module')
const { transformSync } = require('esbuild')
const React = require('react')
const { renderToStaticMarkup } = require('react-dom/server')

const playerCalls = []
const mocks = {
  'next/link': ({ href, children, ...props }) => React.createElement('a', { href, ...props }, children),
  'next/image': ({ src, alt }) => React.createElement('img', { src, alt }),
  'next/navigation': { usePathname: () => '/' },
  'next-auth/react': { useSession: () => ({ data: null }) },
  '@/context/PlayerContext': {
    usePlayer: () => ({ toggle: track => playerCalls.push(track), currentTrack: null, isPlaying: false }),
  },
}

function load(file) {
  const filename = resolve(file)
  const localRequire = createRequire(filename)
  const source = transformSync(readFileSync(filename, 'utf8'), {
    loader: file.endsWith('.tsx') ? 'tsx' : 'ts',
    format: 'cjs', target: 'node20', jsx: 'automatic',
  }).code
  const module = { exports: {} }
  function requireModule(name) {
    if (Object.hasOwn(mocks, name)) return mocks[name]
    if (name.startsWith('@/')) {
      const path = `src/${name.slice(2)}`
      return load(`${path}.${name.startsWith('@/components/') ? 'tsx' : 'ts'}`)
    }
    return localRequire(name)
  }
  new Function('require', 'module', 'exports', source)(requireModule, module, module.exports)
  return module.exports
}

function hrefs(html) {
  return [...html.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map(match => match[1])
}

function assertNoNestedAnchors(html) {
  let depth = 0
  for (const token of html.matchAll(/<\/?a(?:\s[^>]*|>)/g)) {
    depth += token[0].startsWith('</') ? -1 : 1
    assert.ok(depth === 0 || depth === 1, 'anchors must not be nested')
  }
  assert.equal(depth, 0)
}

test('footer permanently links to public discovery and every feature, not artist dashboards', () => {
  const Footer = load('src/components/Footer.tsx').default
  const html = renderToStaticMarkup(React.createElement(Footer))
  const links = hrefs(html)
  for (const path of ['/discover', '/about', '/ai-music', '/music-video',
    ...load('src/lib/site.ts').COMING_SOON_FEATURES.map(feature => `/coming-soon/${feature}`)]) {
    assert.ok(links.includes(path), `missing public footer link: ${path}`)
  }
  assert.ok(!links.some(href => href.startsWith('/artist/dashboard')))
  assertNoNestedAnchors(html)
})

test('closed More menu includes its feature anchors in the initial server markup', () => {
  const Navbar = load('src/components/Navbar.tsx').default
  const html = renderToStaticMarkup(React.createElement(Navbar))
  assert.match(html, /aria-expanded="false"/)
  assert.match(html, /role="menu" hidden=""/)
  const links = hrefs(html)
  for (const feature of ['live-events', 'ticketing', 'merchandise',
    'artist-marketplace', 'distribution', 'analytics']) {
    assert.ok(links.includes(`/coming-soon/${feature}`), feature)
  }
})

const track = {
  id: 'test-track', title: 'Test Song', genre: 'Folk', priceCents: 500,
  currency: 'GBP', coverUrl: '', fileUrl: '/test.mp3', playCount: 0, salesCount: 0,
  artist: { artistName: 'Test Artist', slug: 'test-artist' },
}
const TrackCard = load('src/components/TrackCard.tsx').default

function elements(node) {
  if (!React.isValidElement(node)) return []
  return [node, ...React.Children.toArray(node.props.children).flatMap(elements)]
}

for (const isDemo of [false, true]) {
  test(`${isDemo ? 'demo' : 'paid'} track card has an independent crawlable artist link`, () => {
    const card = TrackCard({ track: { ...track, isDemo } })
    const html = renderToStaticMarkup(card)
    assert.ok(hrefs(html).includes('/artist/test-artist'))
    assert.equal(hrefs(html).includes('/track/test-track'), !isDemo)
    assertNoNestedAnchors(html)
    assert.equal(card.type, 'div', 'the card must not wrap artist links or buttons in an anchor')

    const artistLink = elements(card).find(el => el.props.href === '/artist/test-artist')
    let stopped = false
    artistLink.props.onClick({
      stopPropagation() { stopped = true },
      preventDefault() { assert.fail('artist navigation must not be prevented') },
    })
    assert.ok(stopped, 'artist clicks must not trigger demo playback')
    if (isDemo) {
      playerCalls.length = 0
      card.props.onClick()
      assert.equal(playerCalls[0].id, track.id, 'demo card clicks still play music')
    } else {
      assert.equal(card.props.onClick, undefined)
      const title = elements(card).find(el => el.props.href === '/track/test-track')
      assert.match(title.props.className, /after:inset-0/, 'track link retains the card click target')
    }
  })
}

test('play button toggles audio without triggering navigation or card clicks', () => {
  const PlayButton = load('src/components/PlayButton.tsx').default
  const button = PlayButton({ track })
  let prevented = false
  let stopped = false
  playerCalls.length = 0
  button.props.onClick({
    preventDefault() { prevented = true },
    stopPropagation() { stopped = true },
  })
  assert.ok(prevented && stopped)
  assert.equal(playerCalls[0].id, track.id)
})
