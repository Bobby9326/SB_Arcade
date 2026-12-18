import { useFifaStat }         from '../../features/fifastat/hooks/useFifaStat'
import { FifaAutoRoll }        from '../../features/fifastat/components/FifaAutoRoll'
import { FifaModeSelector }    from '../../features/fifastat/components/FifaModeSelector'
import { FifaPositionGrid }    from '../../features/fifastat/components/FifaPositionGrid'
import { FifaOverall }         from '../../features/fifastat/components/FifaOverall'
import { FifaStatGroup }       from '../../features/fifastat/components/FifaStatGroup'
import { STAT_GROUPS }         from '../../features/fifastat/constants/statGroups'
import { calcGroupAvgs }       from '../../features/fifastat/utils/calcOverall'

const FSG_STYLES = `
  @keyframes fsg-slide-up {
    from { opacity: 0; transform: translateY(14px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes fsg-pop {
    0%   { transform: scale(0.92); opacity: 0; }
    60%  { transform: scale(1.03); }
    100% { transform: scale(1);    opacity: 1; }
  }
  @keyframes fsg-spin {
    to { transform: rotate(360deg); }
  }
  .fsg-roll-btn {
    transition: all 0.15s ease !important;
  }
  .fsg-roll-btn:hover:not(:disabled) {
    transform: translateY(-1px) !important;
    box-shadow: 0 6px 30px rgba(249,115,22,0.45) !important;
  }
  .fsg-roll-btn:active:not(:disabled) {
    transform: translateY(0) !important;
  }
`

export default function FIFAStatGenerator() {
  const {
    mode, picked, result, rolling, canRoll, randomPosition, rollId,
    pickMode, pickPosition, toggleRandomPosition, roll,
    target, setTarget, validTarget, auto, startAuto, stopAuto,
    excluded, toggleExcluded, clearExcluded, hasPosition,
  } = useFifaStat()

  const autoRunning = auto.status === 'running'
  const canPress    = canRoll && !rolling && !autoRunning

  const groupAvgs = result ? calcGroupAvgs(result.stats) : {}

  return (
    <div
      className="grid-bg"
      style={{
        minHeight:     '100vh',
        background:    'var(--bg-primary)',
        paddingTop:    '5.5rem',
        paddingBottom: '3rem',
        paddingLeft:   '1rem',
        paddingRight:  '1rem',
      }}
    >
      <style>{FSG_STYLES}</style>

      <div style={{ maxWidth: 860, margin: '0 auto' }}>

        {/* Header */}
        <div style={{
          textAlign:  'center',
          marginBottom: '2rem',
          animation:  'fsg-slide-up 0.5s ease both',
        }}>
          <div style={{
            fontFamily:    'Orbitron, monospace',
            fontSize:      '0.5rem',
            letterSpacing: '0.38em',
            color:         'var(--text-muted)',
            marginBottom:  '0.35rem',
          }}>
            SB ARCADE · TOOLS
          </div>
          <h1
            className="gradient-text"
            style={{
              fontFamily:    'Orbitron, monospace',
              fontSize:      'clamp(1.6rem, 5vw, 2.6rem)',
              fontWeight:    900,
              letterSpacing: '0.18em',
              margin:        0,
              lineHeight:    1,
            }}
          >
            EA FC STAT GEN
          </h1>
          <p style={{
            fontFamily:    'Rajdhani, sans-serif',
            fontSize:      '0.78rem',
            color:         'var(--text-muted)',
            letterSpacing: '0.14em',
            marginTop:     '0.4rem',
            textTransform: 'uppercase',
          }}>
            Randomize · Compare · Build your player
          </p>
        </div>

        {/* Controls panel */}
        <div style={{
          background:   'rgba(255,255,255,0.02)',
          border:       '1px solid rgba(255,255,255,0.06)',
          borderRadius: 14,
          padding:      '18px 20px',
          marginBottom: 20,
          animation:    'fsg-slide-up 0.5s 0.08s ease both',
        }}>
          <div style={{
            fontFamily:    'Orbitron, monospace',
            fontSize:      '0.42rem',
            letterSpacing: '0.22em',
            color:         'var(--text-muted)',
            marginBottom:  12,
          }}>
            MODE
          </div>

          {/* settings are locked while auto rolling */}
          <fieldset disabled={autoRunning} style={{ border: 0, margin: 0, padding: 0, minWidth: 0 }}>
          <FifaModeSelector mode={mode} onSelect={pickMode} />

          {mode === 'pick' && (
            <div style={{ marginTop: 14 }}>
              <FifaPositionGrid picked={picked} onPick={pickPosition} />
            </div>
          )}

          {mode === 'random' && (
            <button
              type="button"
              role="switch"
              aria-checked={randomPosition}
              onClick={toggleRandomPosition}
              style={{
                marginTop:    14,
                width:        '100%',
                display:      'flex',
                alignItems:   'center',
                gap:          12,
                padding:      '10px 12px',
                background:   'rgba(255,255,255,0.02)',
                border:       '1px solid rgba(255,255,255,0.08)',
                borderRadius: 10,
                cursor:       'pointer',
                textAlign:    'left',
              }}
            >
              <span style={{
                width:        36,
                height:       20,
                flexShrink:   0,
                borderRadius: 99,
                position:     'relative',
                background:   randomPosition ? 'rgba(249,115,22,0.9)' : 'rgba(255,255,255,0.14)',
              }}>
                <span style={{
                  position:     'absolute',
                  top:          3,
                  left:         randomPosition ? 19 : 3,
                  width:        14,
                  height:       14,
                  borderRadius: '50%',
                  background:   '#fff',
                  transition:   'left 0.15s ease',
                }} />
              </span>
              <span>
                <span style={{
                  display:       'block',
                  fontFamily:    'Orbitron, monospace',
                  fontSize:      '0.52rem',
                  fontWeight:    700,
                  letterSpacing: '0.14em',
                  color:         'var(--text-secondary)',
                }}>
                  RANDOM POSITION
                </span>
                <span style={{
                  display:    'block',
                  fontFamily: 'Rajdhani, sans-serif',
                  fontSize:   '0.7rem',
                  color:      'var(--text-muted)',
                  marginTop:  2,
                }}>
                  {randomPosition ? 'Position is random too' : 'Best position for the rolled stats'}
                </span>
              </span>
            </button>
          )}

          </fieldset>

          {/* Roll button */}
          <button
            className="fsg-roll-btn"
            onClick={roll}
            disabled={!canPress}
            style={{
              marginTop:     16,
              width:         '100%',
              padding:       '14px 0',
              fontFamily:    'Orbitron, monospace',
              fontSize:      '0.62rem',
              fontWeight:    900,
              letterSpacing: '0.22em',
              background:    canPress
                ? 'linear-gradient(135deg, rgba(249,115,22,0.9), rgba(234,88,12,0.9))'
                : 'rgba(255,255,255,0.04)',
              border:        `1px solid ${canPress ? 'rgba(249,115,22,0.6)' : 'rgba(255,255,255,0.08)'}`,
              borderRadius:  10,
              color:         canPress ? '#fff' : 'var(--text-muted)',
              cursor:        canPress ? 'pointer' : 'default',
              boxShadow:     canPress ? '0 0 24px rgba(249,115,22,0.3)' : 'none',
              display:       'flex',
              alignItems:    'center',
              justifyContent: 'center',
              gap:           10,
            }}
          >
            {rolling ? (
              <>
                <span style={{
                  display:      'inline-block',
                  width:        14,
                  height:       14,
                  border:       '2px solid rgba(255,255,255,0.3)',
                  borderTop:    '2px solid #fff',
                  borderRadius: '50%',
                  animation:    'fsg-spin 0.7s linear infinite',
                }} />
                ROLLING…
              </>
            ) : (
              <>⚽ {mode === 'random' ? 'RANDOM ROLL' : `ROLL ${picked ?? '—'}`}</>
            )}
          </button>

          {mode === 'random' && (
            <FifaAutoRoll
              target={target}
              onTarget={setTarget}
              validTarget={validTarget}
              auto={auto}
              busy={rolling}
              onStart={startAuto}
              onStop={stopAuto}
              excluded={excluded}
              onToggleExclude={toggleExcluded}
              onClearExclude={clearExcluded}
              hasPosition={hasPosition}
            />
          )}
        </div>

        {/* Results */}
        {result && (
          <div key={rollId} style={{ animation: 'fsg-pop 0.4s ease both' }}>

            {/* Overall card */}
            <FifaOverall result={result} />

            {/* Stat groups — two column layout on wider screens */}
            <div style={{
              display:             'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(min(340px, 100%), 1fr))',
              gap:                 12,
            }}>
              {/* goalkeepers see the goalkeeping group first */}
              {[...STAT_GROUPS].sort((a, b) =>
                result.position === 'GK'
                  ? Number(b.key === 'goalkeeping') - Number(a.key === 'goalkeeping')
                  : 0,
              ).map(group => (
                <FifaStatGroup
                  key={group.key}
                  group={group}
                  stats={result.stats}
                  groupAvg={groupAvgs[group.key] ?? 0}
                />
              ))}
            </div>

            {/* Legend */}
            <div style={{
              marginTop:     16,
              padding:       '10px 14px',
              background:    'rgba(255,255,255,0.02)',
              border:        '1px solid rgba(255,255,255,0.05)',
              borderRadius:  8,
              fontFamily:    'Rajdhani, sans-serif',
              fontSize:      '0.72rem',
              color:         'var(--text-muted)',
              display:       'flex',
              gap:           20,
              flexWrap:      'wrap',
            }}>
              <span>Bar: rolled value</span>
              <span>White mark: base value</span>
              <span style={{ color: '#22c55e' }}>+N above base</span>
              <span style={{ color: '#ef4444' }}>−N below base</span>
            </div>
          </div>
        )}

        {/* Empty state */}
        {!result && !rolling && (
          <div style={{
            textAlign:  'center',
            padding:    '3rem 1rem',
            animation:  'fsg-slide-up 0.5s 0.16s ease both',
          }}>
            <div style={{
              fontSize:   '3rem',
              marginBottom: 12,
              filter:     'grayscale(0.3)',
            }}>
              ⚽
            </div>
            <div style={{
              fontFamily:    'Orbitron, monospace',
              fontSize:      '0.5rem',
              letterSpacing: '0.2em',
              color:         'var(--text-muted)',
            }}>
              {mode === 'pick' && !picked
                ? 'CHOOSE A POSITION ABOVE'
                : 'PRESS ROLL TO GENERATE STATS'}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
