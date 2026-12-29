// subscriptionManager.js
// Centraliza управление подписками на данные табло и шаблоны.
// Экспортирует две функции для использования из scoreboard.js и других страниц.

// Внутреннее состояние (хранит функции отписки)
let _unsubscribe = null;
let _unsubscribeTemplate = null;
let _subscribedGameId = null;

/**
 * Запускает новую подписку на данные табло для указанной игры.
 * Если уже подписаны на ту же игру — вызов игнорируется.
 * @param {string} gameId - идентификатор игры (из URL параметр `game`)
 */
export function startScoreboardSubscription(gameId) {
  // Если уже подписаны на эту игру — не создаём дубль
  if (_unsubscribe && _subscribedGameId === gameId) {
    console.log('sb/ctl: подписка уже активна для game_id:', gameId);
    return;
  }

  // Отменяем предыдущую подписку, если она была
  if (_unsubscribe) {
    try { _unsubscribe(); } catch (e) { console.warn('sb/ctl: ошибка при отписке предыдущей подписки', e); }
    _unsubscribe = null;
    _subscribedGameId = null;
  }
  if (_unsubscribeTemplate) {
    try { _unsubscribeTemplate(); } catch (e) { console.warn('sb/ctl: ошибка при отписке предыдущего шаблона', e); }
    _unsubscribeTemplate = null;
  }

  console.log('sb/ctl: startScoreboardSubscription called, game_id:', gameId);
  _subscribedGameId = gameId;

  // Подписываемся на изменения scoreboard_data через DB interface
  _unsubscribe = DB.scoreboard.subscribe(
    gameId,
    function(data) {
      console.log('sb/ctl: scoreboard data received, show:', data ? data.show : 'null');
      if (!data) {
        // Если данных нет — используем дефолтные
        scoreboard_data = window.DEFAULT_SCOREBOARD_DATA;
      } else {
        // Фильтруем дублирующие события (realtime + страховочный опрос)
        var serialized = null;
        try { serialized = JSON.stringify(data); } catch (e) { serialized = null; }
        if (serialized && serialized === _lastSbPayload) {
          // Дубликат — просто обновляем данные без перерисовки анимаций
          scoreboard_data = data;
          return;
        }
        if (serialized) _lastSbPayload = serialized;
        scoreboard_data = data;
      }

      // --- Логика шаблонов ---
      // Шаблон выбирается через поле template_id в данных игры.
      var newTemplateId = scoreboard_data.template_id || '';
      if (newTemplateId !== currentTemplateId) {
        // Снимаем старую подписку на шаблон, если она была
        if (_unsubscribeTemplate) {
          try { _unsubscribeTemplate(); } catch (e) { console.error('Error unsubscribing previous template', e); }
          _unsubscribeTemplate = null;
        }
        currentTemplateId = newTemplateId;
        if (newTemplateId) {
          // Подписываемся на изменения шаблона
          _unsubscribeTemplate = DB.templates.subscribe(
            currentTemplateId,
            function(templateData) {
              console.log('Applying template:', currentTemplateId, templateData);
              applyTemplate(templateData);
            },
            function(error) {
              console.error('Error listening to template:', error);
              applyTemplate(null);
            }
          );
        } else {
          // Шаблона нет — сбрасываем цвета по умолчанию
          applyTemplate(null);
        }
      }
    }
  );
}

/**
 * Очищает обе подписки (scoreboard и template).
 * Вызывается при событии pagehide / beforeunload для предотвращения утечек.
 */
export function cleanupScoreboardSubscription() {
  if (_unsubscribe) {
    try { _unsubscribe(); } catch (e) { console.error('Error during cleanup _unsubscribe', e); }
    _unsubscribe = null;
  }
  if (_unsubscribeTemplate) {
    try { _unsubscribeTemplate(); } catch (e) { console.error('Error during cleanup _unsubscribeTemplate', e); }
    _unsubscribeTemplate = null;
  }
  _subscribedGameId = null;
}

// Привязываем экспортированные функции к глобальному объекту window,
// чтобы старый код scoreboard.js мог их вызывать без изменений модулей.
if (typeof window !== "undefined") {
  window.startScoreboardSubscription = startScoreboardSubscription;
  window.cleanupScoreboardSubscription = cleanupScoreboardSubscription;
}

// Export for Node / tests
if (typeof module !== "undefined" && module.exports) {
  module.exports = { startScoreboardSubscription, cleanupScoreboardSubscription };
}
