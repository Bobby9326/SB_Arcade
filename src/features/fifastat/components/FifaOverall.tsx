import type { RolledResult } from '../types/fifastat.types'

interface FifaOverallProps {
  result: RolledResult
}

function overallColor(v: number) {
  if (v >= 71) return '#fbbf24'
  if (v >= 65) return '#22c55e'
  if (v >= 60) return '#84cc16'
  if (v >= 55) return '#eab308'
  return '#f97316'
}

function overallGrade(v: number) {
  if (v >= 71) return 'WORLD CLASS'
  if (v >= 65) return 'ELITE'
  if (v >= 62) return 'TOP TIER'
  if (v >= 60) return 'STRONG'
  if (v >= 57) return 'DECENT'
  if (v >= 55) return 'AVERAGE'
  return 'BELOW AVG'
}

function Stars({ label, value }: { label: string; value: number }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 }}>
      <div style={{
        width:         82,
        fontFamily:    'Orbitron, monospace',
        fontSize:      '0.38rem',
        letterSpacing: '0.14em',
        color:         'var(--text-muted)',
      }}>
        {label}
      </div>
      <div aria-label={`${value} of 5 stars`} style={{ fontSize: '0.85rem', letterSpacing: 2, lineHeight: 1 }}>
        {[1,2,3,4,5].map(i => (
          <span key={i} style={{ color: i <= value ? '#f97316' : 'rgba(255,255,255,0.15)' }}>★</span>
        ))}
      </div>
    </div>
  )
}

export function FifaOverall({ result }: FifaOverallProps) {
  const c = overallColor(result.overall)

  return (
    <div style={{
      background:   'rgba(255,255,255,0.03)',
      border:       `1px solid ${c}44`,
      borderRadius: 14,
      padding:      '20px 24px',
      display:      'flex',
      alignItems:   'center',
      gap:          24,
      flexWrap:     'wrap',
      boxShadow:    `0 0 40px ${c}18`,
      marginBottom: 16,
    }}>
      {/* Overall ring */}
      <div style={{
        width:          90,
        height:         90,
        borderRadius:   '50%',
        border:         `3px solid ${c}`,
        display:        'flex',
        flexDirection:  'column',
        alignItems:     'center',
        justifyContent: 'center',
        background:     `radial-gradient(circle, ${c}18 0%, transparent 70%)`,
        flexShrink:     0,
        boxShadow:      `0 0 24px ${c}44`,
      }}>
        <div style={{
          fontFamily:    'Orbitron, monospace',
          fontSize:      '1.8rem',
          fontWeight:    900,
          color:         c,
          lineHeight:    1,
        }}>
          {result.overall}
        </div>
        <div style={{
          fontFamily:    'Orbitron, monospace',
          fontSize:      '0.32rem',
          letterSpacing: '0.18em',
          color:         'var(--text-muted)',
          marginTop:     2,
        }}>
          OVR
        </div>
      </div>

      {/* Info */}
      <div style={{ flex: '1 1 150px', minWidth: 0 }}>
        <div style={{
          fontFamily:    'Orbitron, monospace',
          fontSize:      '1.4rem',
          fontWeight:    900,
          color:         'var(--text-primary)',
          letterSpacing: '0.12em',
          lineHeight:    1,
        }}>
          {result.position}
        </div>
        <div style={{
          fontFamily:    'Orbitron, monospace',
          fontSize:      '0.44rem',
          letterSpacing: '0.2em',
          color:         c,
          marginTop:     4,
        }}>
          {overallGrade(result.overall)}
        </div>

        <Stars label="SKILL MOVES" value={result.skillMoves} />
        <Stars label="WEAK FOOT"   value={result.weakFoot.value} />
      </div>

      {/* Face stats */}
      <div style={{
        display:             'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap:                 6,
        flex:                '1 1 190px',
      }}>
        {result.face.map(f => (
          <div key={f.label} style={{
            textAlign:    'center',
            padding:      '7px 4px',
            background:   'rgba(255,255,255,0.03)',
            border:       '1px solid rgba(255,255,255,0.08)',
            borderRadius: 8,
          }}>
            <div style={{
              fontFamily: 'Orbitron, monospace',
              fontSize:   '0.95rem',
              fontWeight: 900,
              color:      'var(--text-primary)',
            }}>
              {f.value}
            </div>
            <div style={{
              fontFamily:    'Orbitron, monospace',
              fontSize:      '0.38rem',
              letterSpacing: '0.16em',
              color:         'var(--text-muted)',
              marginTop:     2,
            }}>
              {f.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
