// Константы для расчетов scoring и бейджей
// Используются в js/scoreboard.js и других модулях

// Объект с константами игры
export const GAME_CONSTANTS = {
  // Очки для победы в классическом сете (до 25)
  CLASSIC_POINTS_TO_WIN: 25,
  // Очки для победы в тай-брейте (до 15)
  CLASSIC_TIEBREAK_POINTS_TO_WIN: 15,
  // Количество сетов для победы в матче (классика – до 3)
  CLASSIC_SETS_TO_WIN: 3,
  // Количество сетов для победы в матче (до 2 победы)
  TWO_WINS_SETS: 2,
  // По умолчанию режим две победы выкл, включается флагом two_wins_mode в данных
};

// Сделать доступными из глобального скоупа для старых скриптов (scoreboard.js и др.)
// Это выполняется после загрузки модуля, чтобы гарантировать, что GAME_CONSTANTS уже определён.
if (typeof window !== "undefined") {
      window.GAME_CONSTANTS = GAME_CONSTANTS;
      window.DEFAULT_SCOREBOARD_DATA = DEFAULT_SCOREBOARD_DATA;
    }

export const DEFAULT_SCOREBOARD_DATA = {
  show: 1,
  away_color: "#000000",
  away_fouls: "-",
  away_score: "-",
  away_team: "--------",
  current_period: "0",
  home_color: "#000000",
  home_fouls: "-",
  home_score: "-",
  home_team: "--------",
  home_sets: 0,
  away_sets: 0,
  beach_mode: false,
  beach_switch_message: "",
  set_history: [],
  classic_match_finished: false,
  home_side: "left",
  away_side: "right",
  classic_tiebreak_switch_done: true,
  invert_tablo: false,
  template_id: ""
};
