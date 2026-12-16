export type Position =
  | 'ST' | 'LW' | 'LF' | 'CF' | 'RF' | 'RW'
  | 'CAM' | 'LM' | 'CM' | 'RM'
  | 'LWB' | 'CDM' | 'RWB'
  | 'LB' | 'CB' | 'RB' | 'GK'

export interface RolledStat {
  key:   string
  label: string
  base:  number
  value: number   // randomized result
}

export interface FaceStat {
  label: string
  value: number
}

export interface RolledResult {
  position:   Position
  stats:      RolledStat[]
  face:       FaceStat[]   // PAC…PHY, or DIV…POS for a goalkeeper
  weakFoot:   RolledStat
  skillMoves: number
  overall:    number
}

export type Mode = 'random' | 'pick'
