//templateManager.js
//Модуль для применения шаблона к CSS-переменным и DOM.
//·eslint‑env browser
//Использует jQuery, который должен быть загружен до этого скрипта.

/**
 * Применяет цвета из данных шаблона к CSS переменным корневого элемента.
 * @param {object | null} data - данные шаблона или null для сброса к дефолтным.
 */
export function applyTemplate(data) {
  var templateData = data || {};
  var root = document.documentElement;

  // Внутренняя функция-помощник для установки CSS переменной
  function setCssVar(varName, value) {
    if (value) {
      root.style.setProperty(varName, value);
    } else {
      root.style.removeProperty(varName); // Сброс к дефолту из CSS
    }
  }

  // Устанавливаем логотип
  var logoData = templateData.logo_base64;
  var finalLogoSrc = 'logo_nvl.png'; // Конечный запасной вариант

  if (logoData) { // Если есть какие-либо данные логотипа
    if (logoData.startsWith('<img')) { // Данные из PocketBase (Rich Editor)
      var tempDiv = $('<div>').html(logoData);
      var extractedSrc = tempDiv.find('img').attr('src');
      if (extractedSrc) {
        finalLogoSrc = extractedSrc;
      }
    } else if (logoData.startsWith('data:image')) { // Данные из Firebase или свежезагруженный base64
      finalLogoSrc = logoData;
    }
  }
  // Устанавливаем полученный или дефолтный логотип
  $('.logo-img').attr('src', finalLogoSrc);

  // Фон блока логотипа (если задан в шаблоне; иначе CSS-фолбэк — фон зон команд)
  setCssVar('--logo-bg', templateData.logo_bg);

  // Цвета лейбла custom_label (.top_label)
  setCssVar('--label-bg', templateData.label_bg);
  setCssVar('--label-text', templateData.label_text);

  // Устанавливаем цвета из шаблона
  setCssVar('--body-bg', templateData.body_bg);
  setCssVar('--top-team-name-bg', templateData.top_team_name_bg);
  setCssVar('--top-team-name-text', templateData.top_team_name_text);
  setCssVar('--top-secondary-score-bg', templateData.top_secondary_score_bg);
  setCssVar('--top-secondary-score-text', templateData.top_secondary_score_text);
  setCssVar('--top-primary-score-bg', templateData.top_primary_score_bg);
  setCssVar('--top-primary-score-text', templateData.top_primary_score_text);
  setCssVar('--top-period-bg', templateData.top_period_bg);
  setCssVar('--top-period-text', templateData.top_period_text);

  // Нижнее табло всегда использует те же цвета, что и верхнее (в соответствии с шаблоном).
  // Поля bottom_* в данных шаблона игнорируются, т.к. редактор редактирует только верхние цвета,
  // а bottom_* могут содержать устаревшие значения по умолчанию.
  setCssVar('--bottom-team-name-bg', templateData.top_team_name_bg);
  setCssVar('--bottom-team-name-text', templateData.top_team_name_text);
  setCssVar('--bottom-secondary-score-bg', templateData.top_secondary_score_bg);
  setCssVar('--bottom-secondary-score-text', templateData.top_secondary_score_text);
  setCssVar('--bottom-primary-score-bg', templateData.top_primary_score_bg);
  setCssVar('--bottom-primary-score-text', templateData.top_primary_score_text);
  setCssVar('--bottom-time-bg', templateData.top_period_bg);
  setCssVar('--bottom-time-text', templateData.top_period_text);

  // Цвета для бейджей сетбола/матчбола
  setCssVar('--setball-bg', templateData.setball_bg);
  setCssVar('--setball-text', templateData.setball_text);
  setCssVar('--matchball-bg', templateData.matchball_bg);
  setCssVar('--matchball-text', templateData.matchball_text);

  // Цвета плашки названия турнира (верхнее и нижнее табло)
  setCssVar('--tournament-bg', templateData.tournament_bg);
  setCssVar('--tournament-text', templateData.tournament_text);

  // Блок истории сетов под табло и блоки счёта по сетам на нижнем табло
  setCssVar('--set-history-bg', templateData.set_history_bg);
  setCssVar('--set-history-text', templateData.set_history_text);
}
