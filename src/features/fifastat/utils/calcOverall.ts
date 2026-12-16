import type { FaceStat, Position, RolledStat } from '../types/fifastat.types'
import formulas from '../data/ratingFormulas.json'
import { STAT_GROUPS } from '../constants/statGroups'
import { STATS } from '../constants/statKeys'

export type StatValues = Record<string, number>   // stat key → value

/** Every player is treated as international reputation 1 */
const INTL_REP = 1
const FORWARDS: Position[] = ['LW', 'LF', 'CF', 'RF', 'RW']
const WEIGHTS = formulas.weights as unknown as Record<string, Record<string, number>>

const round = (v: number) => Math.floor(v + 0.5 + 1e-9)   // 1e-9 absorbs float error

function weightedSum(table: string, values: StatValues) {
  const byFormulaKey = Object.fromEntries(
    Object.entries(values).map(([k, v]) => [STATS[k][0], v]),
  )
  return Object.entries(WEIGHTS[table])
    .reduce((sum, [k, w]) => sum + byFormulaKey[k] * w, 0)
}

/** Stat keys that actually count towards a position's rating */
export function usedStats(position: Position): Set<string> {
  const table = WEIGHTS[position.toLowerCase()]
  return new Set(Object.keys(STATS).filter(k => (table[STATS[k][0]] ?? 0) > 0))
}

/**
 * Position rating. The original rule also caps the result at the player's
 * overall; here the rating *is* the overall, so only the 99 limit applies.
 */
export function calcOverall(position: Position, values: StatValues): number {
  const base = round(weightedSum(position.toLowerCase(), values))
  if (position === 'GK') return base

  const bonus = Math.max(1, INTL_REP - 1)
  const extra = FORWARDS.includes(position) ? Math.max(1, bonus - 1) : bonus
  return Math.min(99, base + extra)
}

/** The six headline numbers shown on the card */
export function calcFace(position: Position, values: StatValues): FaceStat[] {
  if (position === 'GK') {
    return [
      { label: 'DIV', value: values.gkDiving },
      { label: 'HAN', value: values.gkHandling },
      { label: 'KIC', value: values.gkKicking },
      { label: 'REF', value: values.gkReflexes },
      { label: 'SPD', value: round(0.6 * values.acceleration + 0.4 * values.sprintSpeed) },
      { label: 'POS', value: values.gkPositioning },
    ]
  }
  return [
    ['PAC', 'pace'], ['SHO', 'shooting'], ['PAS', 'passing'],
    ['DRI', 'dribbling'], ['DEF', 'defending'], ['PHY', 'physic'],
  ].map(([label, table]) => ({ label, value: round(weightedSum(table, values)) }))
}

/** Returns a map of { groupKey → value shown in the group header } */
export function calcGroupAvgs(stats: RolledStat[]): Record<string, number> {
  const values = Object.fromEntries(stats.map(s => [s.key, s.value]))

  return Object.fromEntries(STAT_GROUPS.map(group => {
    // goalkeeping has no formula, so it stays a plain average
    const table = group.key === 'physical' ? 'physic' : group.key
    const avg = WEIGHTS[table]
      ? weightedSum(table, values)
      : group.stats.reduce((sum, k) => sum + values[k], 0) / group.stats.length
    return [group.key, round(avg)]
  }))
}
