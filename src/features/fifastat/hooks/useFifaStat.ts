import { useState, useCallback, useEffect, useRef } from 'react'
import type { Position, RolledResult, Mode } from '../types/fifastat.types'
import { rollPosition, rollRandom } from '../utils/randomize'
import { ALL_POSITIONS } from '../constants/positions'

/* AUTO ROLL speed: ROLLS_PER_TICK every TICK_MS ≈ 200 rolls per second */
const TICK_MS        = 100
const ROLLS_PER_TICK = 20

export interface AutoState {
  status: 'idle' | 'running' | 'found' | 'stopped'
  count:  number   // rolls so far
  best:   number   // highest OVR so far
}

const IDLE: AutoState = { status: 'idle', count: 0, best: 0 }

export function useFifaStat() {
  const [mode,    setMode]    = useState<Mode>('random')
  const [picked,  setPicked]  = useState<Position | null>(null)
  const [result,  setResult]  = useState<RolledResult | null>(null)
  const [rolling, setRolling] = useState(false)
  const [randomPosition, setRandomPosition] = useState(true)
  const [rollId,  setRollId]  = useState(0)   // replays the result animation

  // target stays as typed text so the inputs can be edited freely
  const [target, setTarget] = useState({ min: '', max: '' })
  const [auto,   setAuto]   = useState<AutoState>(IDLE)
  const [excluded, setExcluded] = useState<Position[]>([])   // positions AUTO ROLL must not stop on

  const timer   = useRef<number | undefined>(undefined)
  const bestRef = useRef<RolledResult | null>(null)
  const count   = useRef(0)

  const min = Number(target.min)
  const max = Number(target.max)
  const validTarget = Number.isInteger(min) && Number.isInteger(max)
    && min >= 1 && max <= 99 && min <= max

  const hasPosition = excluded.length < ALL_POSITIONS.length

  const toggleExcluded = useCallback((p: Position) => {
    setExcluded(list => list.includes(p) ? list.filter(x => x !== p) : [...list, p])
  }, [])
  const clearExcluded = useCallback(() => setExcluded([]), [])

  const clearTimer = () => window.clearInterval(timer.current)
  useEffect(() => clearTimer, [])   // stop when leaving the page

  const show = (r: RolledResult) => {
    setResult(r)
    setRollId(id => id + 1)
  }

  const roll = useCallback(() => {
    setAuto(IDLE)
    setRolling(true)
    // small delay for visual feedback
    setTimeout(() => {
      try {
        const r = mode === 'random' ? rollRandom(randomPosition) : rollPosition(picked!)
        show(r)
      } finally {
        setRolling(false)
      }
    }, 120)
  }, [mode, picked, randomPosition])

  const startAuto = () => {
    if (!validTarget || !hasPosition || mode !== 'random') return
    clearTimer()
    bestRef.current = null
    count.current = 0
    setResult(null)
    setAuto({ ...IDLE, status: 'running' })

    const skip = new Set(excluded)

    timer.current = window.setInterval(() => {
      let last!: RolledResult
      for (let i = 0; i < ROLLS_PER_TICK; i++) {
        last = rollRandom(randomPosition)
        count.current++
        if (skip.has(last.position)) continue   // unwanted position: roll again
        if (!bestRef.current || last.overall > bestRef.current.overall) bestRef.current = last

        if (last.overall >= min && last.overall <= max) {
          clearTimer()
          show(last)
          setAuto({ status: 'found', count: count.current, best: bestRef.current.overall })
          return
        }
      }
      if (!skip.has(last.position)) setResult(last)   // live preview
      setAuto({ status: 'running', count: count.current, best: bestRef.current?.overall ?? 0 })
    }, TICK_MS)
  }

  /** Stop early and keep the highest-rated roll */
  const stopAuto = () => {
    clearTimer()
    const best = bestRef.current
    if (!best) return setAuto(IDLE)
    show(best)
    setAuto({ status: 'stopped', count: count.current, best: best.overall })
  }

  const reset = () => {
    setResult(null)
    setAuto(IDLE)
  }

  const pickMode = useCallback((m: Mode) => {
    setMode(m)
    reset()
    if (m === 'random') setPicked(null)
  }, [])

  const pickPosition = useCallback((p: Position) => {
    setPicked(p)
    reset()
  }, [])

  const toggleRandomPosition = useCallback(() => {
    setRandomPosition(v => !v)
    reset()
  }, [])

  const canRoll = mode === 'random' || picked !== null

  return {
    mode, picked, result, rolling, canRoll, randomPosition, rollId,
    pickMode, pickPosition, toggleRandomPosition, roll,
    target, setTarget, validTarget, auto, excluded, toggleExcluded, clearExcluded, hasPosition, startAuto, stopAuto,
  }
}
