import type { Position, RolledResult } from '../types/fifastat.types'
import positionStats from '../data/positionStats.json'
import { ALL_POSITIONS } from '../constants/positions'
import { STATS, STAT_KEYS } from '../constants/statKeys'
import { calcFace, calcOverall, usedStats, type StatValues } from './calcOverall'

/* ── Tuning ─────────────────────────────────────────────── */
const GK_CHANCE      = 0.30   // RANDOM ALL: chance that GK stats roll up to 99 (else up to 50)
const JACKPOT_CHANCE = 0.02   // BY POSITION: chance of a great form
const SKILL_ODDS_GK       = [70, 18, 8, 3, 1]     // % for 1…5 stars
const SKILL_ODDS_OUTFIELD = [10, 35, 35, 15, 5]

const POSITION_DATA = positionStats as Record<Position, { weakFoot: number; base: StatValues }>

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, Math.round(v)))
}

function randInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function pickOne<T>(list: T[]): T {
  return list[randInt(0, list.length - 1)]
}

/** Triangular distribution between min and max, peaking at mode */
function triangular(min: number, max: number, mode: number) {
  const u = Math.random()
  const c = (mode - min) / (max - min)
  return u < c
    ? min + Math.sqrt(u * (max - min) * (mode - min))
    : max - Math.sqrt((1 - u) * (max - min) * (max - mode))
}

function rollSkillMoves(position: Position): number {
  const odds = position === 'GK' ? SKILL_ODDS_GK : SKILL_ODDS_OUTFIELD
  let r = Math.random() * 100
  const i = odds.findIndex(p => (r -= p) < 0)
  return i + 1
}

function buildResult(
  position: Position, values: StatValues, weakFoot: number, skillMoves: number,
): RolledResult {
  const { base, weakFoot: baseWeakFoot } = POSITION_DATA[position]

  return {
    position,
    stats: STAT_KEYS.map(key => ({
      key, label: STATS[key][1], base: base[key], value: values[key],
    })),
    face:     calcFace(position, values),
    weakFoot: { key: 'weakFoot', label: 'Weak Foot', base: baseWeakFoot, value: weakFoot },
    skillMoves,
    overall:  calcOverall(position, values),
  }
}

/** BY POSITION: stats that count follow the base + form, the rest are free */
export function rollPosition(position: Position): RolledResult {
  const { base, weakFoot } = POSITION_DATA[position]
  const used = usedStats(position)

  // one "form" per roll, shared by all key stats, so ratings actually spread
  const form = Math.random() < JACKPOT_CHANCE
    ? randInt(11, 20)
    : Math.round(triangular(-6, 11, 0))

  const values: StatValues = {}
  for (const key of STAT_KEYS) {
    if (used.has(key))                                   values[key] = clamp(base[key] + form + randInt(-8, 8), 1, 99)
    else if (position !== 'GK' && key.startsWith('gk'))  values[key] = randInt(1, 50)
    else                                                 values[key] = randInt(10, 90)
  }

  return buildResult(
    position, values,
    clamp(weakFoot + randInt(-1, 1) + randInt(-1, 1), 1, 5),
    rollSkillMoves(position),
  )
}

/**
 * RANDOM ALL
 * randomPosition = true  → position and every stat are independent, anything goes
 * randomPosition = false → roll the stats, then take the best-rated position
 */
export function rollRandom(randomPosition: boolean): RolledResult {
  const gkMax = randomPosition || Math.random() < GK_CHANCE ? 99 : 50

  const values: StatValues = {}
  for (const key of STAT_KEYS) {
    values[key] = randInt(1, key.startsWith('gk') ? gkMax : 99)
  }

  let position: Position
  if (randomPosition) {
    position = pickOne(ALL_POSITIONS)
  } else {
    const ratings = ALL_POSITIONS.map(p => [p, calcOverall(p, values)] as const)
    const best = Math.max(...ratings.map(([, r]) => r))
    position = pickOne(ratings.filter(([, r]) => r === best).map(([p]) => p))
  }

  return buildResult(
    position, values,
    randInt(1, 5),
    randomPosition ? randInt(1, 5) : rollSkillMoves(position),
  )
}
