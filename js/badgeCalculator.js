// badgeCalculator.js
//Модуль для расчёта типа бейджа (matchball / setball) для команды.
//Использует GAME_CONSTANTS из js/constants.js (должен быть загружен раньше).

(function () {
  // Константы по умолчанию (используются в Node, где window undefined)
  var DEFAULT_CONSTANTS = {
    CLASSIC_POINTS_TO_WIN: 25,
    CLASSIC_TIEBREAK_POINTS_TO_WIN: 15,
    CLASSIC_SETS_TO_WIN: 3,
    TWO_WINS_SETS: 2,
    CLASSIC_MAX_SETS: 5,
    CLASSIC_MAX_SETS_TWO: 3,
    CLASSIC_SETS_TO_WIN_TWO: 2,
    CLASSIC_TIEBREAK_POINTS_TO_WIN: 15,
    BEACH_SETS_TO_WIN: 2,
    BEACH_MAX_SETS: 3
  };

  function getMatchBadgeType(team, data) {
    // В браузере берем GAME_CONSTANTS из глобального скоупа, иначе — дефолтные
    var constants = (typeof window !== "undefined" && window.GAME_CONSTANTS) || DEFAULT_CONSTANTS;

    var homeScore = parseInt(data.home_score, 10);
    var awayScore = parseInt(data.away_score, 10);
    var beachMode = data.beach_mode || false;
    var twoWinsMode = data.two_wins_mode || false; // "До 2 побед"

    // Если счет не числовой (между сетами) - бейдж не нужен
    if (isNaN(homeScore) || isNaN(awayScore)) {
      return null;
    }

    // Проверяем, завершен ли текущий сет
    if (data.classic_match_finished) {
      return null;
    }

    // Подсчитываем сеты из истории (это надежнее чем home_sets/away_sets)
    var setHistory = data.set_history || [];
    var homeSets = 0;
    var awaySets = 0;

    for (var i = 0; i < setHistory.length; i++) {
      var entry = setHistory[i] || {};
      var h = parseInt(entry.home, 10);
      var a = parseInt(entry.away, 10);
      if (!isNaN(h) && !isNaN(a)) {
        if (h > a) {
          homeSets++;
        } else if (a > h) {
          awaySets++;
        }
      }
    }

    // Определяем очки для победы в сете и количество сетов для победы в матче
    var pointsToWin;
    var setsToWinMatch;

    if (beachMode) {
      // Пляжный волейбол: до 21 очка, до 2 сетов
      setsToWinMatch = 2;
      // 3-й сет (тай-брейк) - до 15
      if (setHistory.length === 2) {
        pointsToWin = (constants.CLASSIC_TIEBREAK_POINTS_TO_WIN || 15);
      } else {
        pointsToWin = 21;
      }
    } else {
      // Классический волейбол
      // Проверяем режим "До 2 побед"
      if (twoWinsMode) {
        setsToWinMatch = 2; // До 2 побед в сетах
      } else {
        setsToWinMatch = 3; // Классический - до 3 сетов
      }

      // Проверяем, это тай-брейк?
      // Для "До 2 побед" тай-брейк - это 3-й сет, для классики - 5-й
      var isTiebreak = twoWinsMode ? (setHistory.length === 2) : (setHistory.length === 4);

      if (isTiebreak) {
        pointsToWin = (constants.CLASSIC_TIEBREAK_POINTS_TO_WIN || 15);
      } else {
        pointsToWin = (constants.CLASSIC_POINTS_TO_WIN || 25);
      }
    }

    // Проверяем сетбол - команда близка к победе в сете
    var teamScore = team === 'home' ? homeScore : awayScore;
    var opponentScore = team === 'home' ? awayScore : homeScore;
    var teamSets = team === 'home' ? homeSets : awaySets;

    // Определяем, вступило ли в силу правило "2 очка" (deuces)
    var inDeuces = (homeScore >= pointsToWin - 1 && awayScore >= pointsToWin - 1);

    // Проверяем, завершен ли сет
    var setFinished = false;
    if (inDeuces) {
      // После 24:24 (классика) / 20:20 (пляжка) / 14:14 (тай-брейк):
      // сет завершен когда разница >= 2 очка
      if (Math.abs(homeScore - awayScore) >= 2) {
        setFinished = true;
      }
    } else {
      // В обычных сетах: сет завершен когда одна команда набрала >= pointsToWin
      if (homeScore >= pointsToWin || awayScore >= pointsToWin) {
        setFinished = true;
      }
    }

    if (setFinished) {
      return null;
    }

    var isSetball = false;
    var isMatchball = false;

    // Сетбол: команда может выиграть сет следующим очком
    // После deuces - сетбол постоянно для лидирующей команды
    if (inDeuces) {
      // После 24:24 / 20:20 / 14:14 - сетбол у лидирующей
      if (teamScore > opponentScore) {
        isSetball = true;
      }
    } else {
      // Обычная ситуация: сетбол при pointsToWin - 1
      if (teamScore >= pointsToWin - 1 && teamScore > opponentScore) {
        isSetball = true;
      }
    }

    // Матчбол: команда может выиграть МАТЧ следующим выигранным сетом
    if (isSetball && (teamSets + 1) >= setsToWinMatch) {
      isMatchball = true;
    }

    console.log('getMatchBadgeType: team=', team, 'homeSets=', homeSets, 'awaySets=', awaySets, 'teamSets=', teamSets, 'isSetball=', isSetball, 'isMatchball=', isMatchball);

    if (isMatchball) {
      return 'matchball';
    } else if (isSetball) {
      return 'setball';
    }

    return null;
  }

  // Для браузера экспортируем функцию в глобальный скоуп
  if (typeof window !== "undefined") {
    window.getMatchBadgeType = getMatchBadgeType;
  }

  // Для Node / тестов экспортируем функцию
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { getMatchBadgeType };
  }

})();
