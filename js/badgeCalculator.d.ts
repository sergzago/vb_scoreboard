// TypeScript type definitions for badgeCalculator.js
// This file provides IntelliSense for editors when using the JavaScript module.
// It mirrors the exports available in the browser (window.getMatchBadgeType) and Node (module.exports).

/** Returns the badge type for a team based on the current score and game state. */
export function getMatchBadgeType(team: 'home' | 'away', data: {
  home_score: string | number;
  away_score: string | number;
  beach_mode?: boolean;
  two_wins_mode?: boolean;
  classic_match_finished?: boolean;
  set_history?: Array<{home: string | number; away: string | number}>;
  classic_tiebreak_switch_done?: boolean;
  invert_tablo?: boolean;
  template_id?: string;
  home_side?: string;
  away_side?: string;
  classic_match_finished?: boolean;
  invert_tablo?: boolean;
  template_id?: string;
}): 'matchball' | 'setball' | null;

/** Global browser export (equivalent to window.getMatchBadgeType) */
declare const window: any;
// eslint-disable-next-line no-redeclare
window.getMatchBadgeType = getMatchBadgeType;

/** Node / test export */
declare module 'badgeCalculator.js' {
  export = { getMatchBadgeType };
}
