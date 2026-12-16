import type { Position } from '../types/fifastat.types'

/** Spot of each position on the pitch (viewBox 256 × 382, attacking upwards) */
export const PITCH_SPOTS: Record<Position, [x: number, y: number]> = {
  LW:  [26, 28],   ST:  [128, 22],  RW:  [230, 28],
  LF:  [76, 54],   RF:  [180, 54],
  CF:  [128, 82],
  CAM: [128, 137],
  LM:  [43, 191],  CM:  [128, 191], RM:  [213, 191],
  LWB: [30, 233],  CDM: [128, 245], RWB: [226, 233],
  LB:  [43, 291],  CB:  [128, 303], RB:  [213, 291],
  GK:  [128, 354],
}

export const ALL_POSITIONS = Object.keys(PITCH_SPOTS) as Position[]
