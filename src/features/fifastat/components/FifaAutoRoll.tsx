import type { CSSProperties } from 'react'
import type { AutoState } from '../hooks/useFifaStat'
import type { Position } from '../types/fifastat.types'
import { ALL_POSITIONS } from '../constants/positions'

interface FifaAutoRollProps {
  target:      { min: string; max: string }
  onTarget:    (t: { min: string; max: string }) => void
  validTarget: boolean
  auto:        AutoState
  busy:        boolean
  onStart:     () => void
  onStop:      () => void
  excluded:        Position[]
  onToggleExclude: (p: Position) => void
  onClearExclude:  () => void
  hasPosition:     boolean
}

const PRESETS = [
  { label: '50–59', min: '50', max: '59' },
  { label: '60–69', min: '60', max: '69' },
  { label: '70–79', min: '70', max: '79' },
  { label: '80–89', min: '80', max: '89' },
  { label: '90+',   min: '90', max: '99' },
]

const LABEL: CSSProperties = {
  fontFamily:    'Orbitron, monospace',
  fontSize:      '0.42rem',
  letterSpacing: '0.22em',
  color:         'var(--text-muted)',
}

export function FifaAutoRoll({
  target, onTarget, validTarget, auto, busy, onStart, onStop,
  excluded, onToggleExclude, onClearExclude, hasPosition,
}: FifaAutoRollProps) {
  const running  = auto.status === 'running'
  const disabled = !running && (!validTarget || !hasPosition || busy)
  const filled   = target.min !== '' && target.max !== ''

  return (
    <div style={{
      marginTop:    12,
      padding:      14,
      background:   'rgba(255,255,255,0.02)',
      border:       '1px solid rgba(255,255,255,0.06)',
      borderRadius: 10,
    }}>
      <div style={{ ...LABEL, marginBottom: 10 }}>AUTO ROLL · TARGET OVR</div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 6 }}>
        {PRESETS.map(p => {
          const active = target.min === p.min && target.max === p.max
          return (
            <button
              key={p.label}
              type="button"
              aria-pressed={active}
              disabled={running}
              onClick={() => onTarget({ min: p.min, max: p.max })}
              style={{
                padding:      '9px 0',
                fontFamily:   'Orbitron, monospace',
                fontSize:     '0.55rem',
                fontWeight:   700,
                background:   active ? 'rgba(249,115,22,0.18)' : 'rgba(255,255,255,0.04)',
                border:       `1px solid ${active ? 'rgba(249,115,22,0.6)' : 'rgba(255,255,255,0.1)'}`,
                borderRadius: 8,
                color:        active ? 'var(--accent)' : 'var(--text-secondary)',
                cursor:       running ? 'default' : 'pointer',
              }}
            >
              {p.label}
            </button>
          )
        })}
      </div>

      <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
        {(['min', 'max'] as const).map(k => (
          <label key={k} style={{ ...LABEL, flex: 1, display: 'flex', alignItems: 'center', gap: 8 }}>
            {k.toUpperCase()}
            <input
              type="number"
              inputMode="numeric"
              min={1}
              max={99}
              value={target[k]}
              disabled={running}
              onChange={e => onTarget({ ...target, [k]: e.target.value })}
              style={{
                width:        '100%',
                minWidth:     0,
                padding:      '7px 10px',
                fontFamily:   'Orbitron, monospace',
                fontSize:     '1rem',   // 16px stops iOS from zooming in
                background:   'rgba(255,255,255,0.04)',
                border:       '1px solid rgba(255,255,255,0.1)',
                borderRadius: 8,
                color:        'var(--text-primary)',
              }}
            />
          </label>
        ))}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 14, marginBottom: 8 }}>
        <div style={LABEL}>EXCLUDE POSITIONS</div>
        {excluded.length > 0 && !running && (
          <button type="button" onClick={onClearExclude} style={{
            background: 'none', border: 0, cursor: 'pointer', padding: 0,
            fontFamily: 'Orbitron, monospace', fontSize: '0.42rem', letterSpacing: '0.16em', color: 'var(--accent)',
          }}>
            CLEAR
          </button>
        )}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(46px, 1fr))', gap: 6 }}>
        {ALL_POSITIONS.map(pos => {
          const off = excluded.includes(pos)
          return (
            <button
              key={pos}
              type="button"
              aria-pressed={off}
              aria-label={`${off ? 'Include' : 'Exclude'} ${pos}`}
              disabled={running}
              onClick={() => onToggleExclude(pos)}
              style={{
                padding:        '8px 0',
                fontFamily:     'Orbitron, monospace',
                fontSize:       '0.5rem',
                fontWeight:     700,
                background:     off ? 'rgba(239,68,68,0.12)' : 'rgba(255,255,255,0.04)',
                border:         `1px solid ${off ? 'rgba(239,68,68,0.5)' : 'rgba(255,255,255,0.1)'}`,
                borderRadius:   8,
                color:          off ? '#ef4444' : 'var(--text-secondary)',
                textDecoration: off ? 'line-through' : 'none',
                cursor:         running ? 'default' : 'pointer',
              }}
            >
              {pos}
            </button>
          )
        })}
      </div>

      <button
        type="button"
        onClick={running ? onStop : onStart}
        disabled={disabled}
        style={{
          marginTop:     12,
          width:         '100%',
          padding:       '12px 0',
          fontFamily:    'Orbitron, monospace',
          fontSize:      '0.6rem',
          fontWeight:    900,
          letterSpacing: '0.22em',
          background:    running ? 'rgba(239,68,68,0.16)' : 'rgba(255,255,255,0.04)',
          border:        `1px solid ${running ? '#ef4444' : disabled ? 'rgba(255,255,255,0.08)' : 'rgba(249,115,22,0.6)'}`,
          borderRadius:  10,
          color:         running ? '#ef4444' : disabled ? 'var(--text-muted)' : 'var(--accent)',
          cursor:        disabled ? 'default' : 'pointer',
        }}
      >
        {running ? '■ STOP' : '▶ AUTO ROLL'}
      </button>

      <div aria-live="polite" style={{
        marginTop:  8,
        minHeight:  '1.1rem',
        textAlign:  'center',
        fontFamily: 'Rajdhani, sans-serif',
        fontSize:   '0.8rem',
        color:      auto.status === 'found' ? '#22c55e' : 'var(--text-secondary)',
      }}>
        {auto.status === 'running' && `Rolling… ${auto.count.toLocaleString()} rolls · best ${auto.best}`}
        {auto.status === 'found'   && `Found after ${auto.count.toLocaleString()} rolls`}
        {auto.status === 'stopped' && `Stopped after ${auto.count.toLocaleString()} rolls · showing best (${auto.best})`}
        {auto.status === 'idle' && (
          !hasPosition           ? 'Every position is excluded'
          : filled && !validTarget ? 'Use whole numbers 1–99, MIN not above MAX'
          : !filled              ? 'Set a target to start'
          : Number(target.min) >= 90 ? '90+ is very rare and can take several minutes'
          : ''
        )}
      </div>
    </div>
  )
}
