import type { Position } from '../types/fifastat.types'
import { ALL_POSITIONS, PITCH_SPOTS } from '../constants/positions'

interface FifaPositionGridProps {
  picked:   Position | null
  onPick:   (p: Position) => void
}

const W = 256
const H = 382
const LINE = 'rgba(255,255,255,0.16)'

export function FifaPositionGrid({ picked, onPick }: FifaPositionGridProps) {
  return (
    <div style={{
      background:   'rgba(255,255,255,0.02)',
      border:       '1px solid rgba(255,255,255,0.06)',
      borderRadius: 10,
      padding:      14,
    }}>
      <div style={{
        fontFamily:    'Orbitron, monospace',
        fontSize:      '0.42rem',
        letterSpacing: '0.22em',
        color:         'var(--text-muted)',
        marginBottom:  10,
      }}>
        SELECT POSITION
      </div>

      <div style={{ position: 'relative', maxWidth: 340, margin: '0 auto', aspectRatio: `${W} / ${H}` }}>
        {/* Pitch lines */}
        <svg
          viewBox={`0 0 ${W} ${H}`}
          aria-hidden="true"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
          fill="none" stroke={LINE} strokeWidth="1.2"
        >
          <rect x="1" y="1" width="254" height="380" rx="4" />
          <line x1="1" y1="191" x2="255" y2="191" />
          <circle cx="128" cy="191" r="56" />
          <rect x="68" y="1" width="120" height="55" />
          <rect x="68" y="326" width="120" height="55" />
          <path d="M108 56 A24 24 0 0 0 148 56" />
          <path d="M108 326 A24 24 0 0 1 148 326" />
          <path d="M1 12 A11 11 0 0 0 12 1 M244 1 A11 11 0 0 0 255 12 M255 370 A11 11 0 0 0 244 381 M12 381 A11 11 0 0 0 1 370" />
        </svg>

        {ALL_POSITIONS.map(pos => {
          const [x, y] = PITCH_SPOTS[pos]
          const active = picked === pos
          return (
            <button
              key={pos}
              type="button"
              aria-pressed={active}
              onClick={() => onPick(pos)}
              style={{
                position:      'absolute',
                left:          `${(x / W) * 100}%`,
                top:           `${(y / H) * 100}%`,
                width:         '15.5%',
                height:        '9%',
                padding:       0,
                fontFamily:    'Orbitron, monospace',
                fontSize:      '0.58rem',
                fontWeight:    700,
                letterSpacing: '0.06em',
                // opaque base colour so the pitch lines don't show through
                background:    active
                  ? 'linear-gradient(rgba(249,115,22,0.22), rgba(249,115,22,0.22)), var(--bg-primary)'
                  : 'linear-gradient(rgba(255,255,255,0.05), rgba(255,255,255,0.05)), var(--bg-primary)',
                border:        `1px solid ${active ? 'rgba(249,115,22,0.7)' : 'rgba(255,255,255,0.14)'}`,
                borderRadius:  8,
                color:         active ? 'var(--accent)' : 'var(--text-secondary)',
                cursor:        'pointer',
                transition:    'all 0.15s ease',
                boxShadow:     active ? '0 0 14px rgba(249,115,22,0.3)' : 'none',
                transform:     `translate(-50%, -50%) scale(${active ? 1.08 : 1})`,
              }}
            >
              {pos}
            </button>
          )
        })}
      </div>
    </div>
  )
}
