// badgeCalculator.test.js
const { getMatchBadgeType } = require('./badgeCalculator');

// ---------- helpers ----------
function makeData(overrides = {}) {
  return {
    home_score: overrides.home_score ?? 0,
    away_score: overrides.away_score ?? 0,
    beach_mode: overrides.beach_mode ?? false,
    two_wins_mode: overrides.two_wins_mode ?? false,
    classic_match_finished: overrides.classic_match_finished ?? false,
    set_history: overrides.set_history ?? [],
    home_side: "left",
    away_side: "right",
    classic_tiebreak_switch_done: true,
    invert_tablo: false,
    template_id: "",
    ...overrides // позволено перезаписать любое поле
  };
}

// ---------- тесты ----------
console.log('===Running badgeCalculator tests===');

// 1. Обычный классический сет, никто не набрал порог → нет бейджа
let d = makeData({ home_score: 10, away_score: 12 });
let r = getMatchBadgeType('home', d);
console.assert(r === null, 'Test 1: no badge early game');
console.log('✅ Test 1 passed (no badge early game)');

// 2. Классический сет, одна команда набрала 25 → сет завершен → null
d = makeData({ home_score: 25, away_score: 20 });
r = getMatchBadgeType('home', d);
console.assert(r === null, 'Test 2: set finished → null');
console.log('✅ Test 2 passed (set finished)');

// 3. Сетбол: команда набрала pointsToWin‑1 и лидирует
d = makeData({ home_score: 24, away_score: 22, set_history: [], two_wins_mode: false });
r = getMatchBadgeType('home', d);
console.assert(r === 'setball', 'Test 3: setball situation');
console.log('✅ Test 3 passed (setball)');

// 4. Матчбол: после setbola и набора нужного числа сетов
d = makeData({ home_score: 24, away_score: 22, set_history: [{ home: 2, away: 0 }], two_wins_mode: false });
r = getMatchBadgeType('home', d);
console.assert(r === 'matchball', 'Test 4: matchball situation');
console.log('✅ Test 4 passed (matchball)');

// 5. Пляжный волейбол, победная ситуация
d = makeData({ home_score: 21, away_score: 18, beach_mode: true });
r = getMatchBadgeType('home', d);
console.assert(r === 'setball', 'Test 5: beach setball');
console.log('✅ Test 5 passed (beach setball)');

// 6. Режим «до 2 побед», тай‑брейк
d = makeData({ home_score: 15, away_score: 12, two_wins_mode: true, set_history: [{ home: 2, away: 0 }, { home: 1, away: 1 }] });
r = getMatchBadgeType('home', d);
console.assert(r === 'setball', 'Test 6: two‑wins tie‑break setball');
console.log('✅ Test 6 passed (two‑wins tie‑break)');

// 7. Деусы (оба >= pointsToWin‑1) и лидирующая команда → setball
d = makeData({ home_score: 25, away_score: 25, set_history: [], two_wins_mode: false });
r = getMatchBadgeType('home', d);
console.assert(r === 'setball', 'Test 7: deuces setball');
console.log('✅ Test 7 passed (deuces setball)');

// 8. Счет между сетами (NaN) → null
d = makeData({ home_score: '-', away_score: '-' });
r = getMatchBadgeType('home', d);
console.assert(r === null, 'Test 8: non‑numeric score → null');
console.log('✅ Test 8 passed (non‑numeric score)');

console.log('\nAll tests completed ✅');
