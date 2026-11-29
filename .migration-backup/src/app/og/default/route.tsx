import { ImageResponse } from 'next/og'

export function GET() {
  return new ImageResponse(
    <div style={{
      width: '100%', height: '100%', display: 'flex', flexDirection: 'column',
      justifyContent: 'center', padding: '90px', color: 'white',
      background: 'linear-gradient(135deg, #07091a, #241150, #7c3aed)',
    }}>
      <div style={{ fontSize: 30, color: '#c4b5fd', marginBottom: 28 }}>INDEPENDENT MUSIC. DIRECT TO FANS.</div>
      <div style={{ fontSize: 86, fontWeight: 700, lineHeight: 1.1 }}>Musica Republica</div>
      <div style={{ fontSize: 34, marginTop: 32 }}>Discover artists. Share music. Support creators.</div>
    </div>,
    { width: 1200, height: 630 },
  )
}
