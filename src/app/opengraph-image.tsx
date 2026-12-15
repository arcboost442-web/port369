import { ImageResponse } from 'next/og'

export const alt = 'Port369 — Fair-launch tokens on PulseChain'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 72px',
          background: 'linear-gradient(135deg, #07040f 0%, #160a2e 55%, #2a1452 100%)',
          color: '#ffffff',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div
            style={{
              width: 76,
              height: 76,
              borderRadius: 20,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'linear-gradient(135deg, #7c3aed 0%, #c026d3 52%, #ec4899 100%)',
              fontSize: 40,
              fontWeight: 800,
            }}
          >
            P
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ fontSize: 54, fontWeight: 800, letterSpacing: -2 }}>Port369</div>
            <div style={{ fontSize: 24, color: '#c4b5fd' }}>PulseChain · Chain 369</div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ display: 'flex', flexDirection: 'column', fontSize: 64, fontWeight: 800, letterSpacing: -2, lineHeight: 1.05 }}>
            <div>Fair-launch tokens,</div>
            <div>straight to the curve.</div>
          </div>
          <div style={{ fontSize: 27, color: '#d8b4fe' }}>
            Bonding-curve launches that graduate to PulseX with LP burned.
          </div>
        </div>

        <div style={{ display: 'flex', gap: 14 }}>
          {['Supply 1B', 'Fee 1%', 'Anti-snipe 30s', 'Max wallet 2%'].map(label => (
            <div
              key={label}
              style={{
                display: 'flex',
                padding: '12px 22px',
                borderRadius: 999,
                border: '1px solid rgba(196,181,253,0.45)',
                background: 'rgba(124,58,237,0.18)',
                fontSize: 23,
                fontWeight: 650,
                color: '#ede9fe',
              }}
            >
              {label}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size },
  )
}
