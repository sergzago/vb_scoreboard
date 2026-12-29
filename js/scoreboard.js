var scoreboard_data={};

// Дефолтные данные (если документ ещё не создан)
// Default scoreboard data is now provided by js/constants.js (window.DEFAULT_SCOREBOARD_DATA);

/**
 * Применяет цвета из данных шаблона к CSS переменным
 * @param {object | null} data - данные шаблона или null для сброса
 */
function applyTemplate(data) {
  var templateData = data || {};
  var root = document.documentElement;

  // Функция-помощник для установки CSS переменной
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

var _lastSbPayload = null; // сериализованные данные последнего обработанного события
 */
function updateMatchBadges(data) {
  var homeBadgeType = window.getMatchBadgeType('home', data);
  var awayBadgeType = window.getMatchBadgeType('away', data);

  // Обновляем только верхнее табло
  var $homeBadge = $('.scoreboard-container .home-match-badge');
  var $awayBadge = $('.scoreboard-container .away-match-badge');
  var $badgesArea = $('.scoreboard-container .match-badges-area');
  
  // Сначала обновляем бейджи
  updateSingleBadge($homeBadge, homeBadgeType);
  updateSingleBadge($awayBadge, awayBadgeType);
  
  // Показываем/скрываем область бейджей
  var hasAnyBadge = (homeBadgeType !== null || awayBadgeType !== null);
  if (hasAnyBadge) {
    $badgesArea.show();
  } else {
    $badgesArea.hide();
  }
}

/**
 * Обновляет один бейдж
 * @param {jQuery} $badge - элемент бейджа
 * @param {string|null} badgeType - тип бейджа
 */
function updateSingleBadge($badge, badgeType) {
  if (badgeType === null) {
    $badge.hide().removeClass('badge-setball badge-matchball').text('');
  } else {
    $badge.removeClass('badge-setball badge-matchball');

    if (badgeType === 'matchball') {
      $badge.addClass('badge-matchball').text('МАТЧБОЛ');
    } else if (badgeType === 'setball') {
      $badge.addClass('badge-setball').text('СЕТБОЛ');
    }

    $badge.show();
  }
}

function renderSetHistory(history, showTop, showBottom){
  var items=Array.isArray(history)?history:[];
  
  // История для sb.html (верхняя панель) - всегда стандартный порядок
  var topText='';
  if(items.length>0){
    var parts=[];
    for(var i=0;i<items.length;i++){
      var entry=items[i]||{};
      var home=(entry.home!=null)?entry.home:'-';
      var away=(entry.away!=null)?entry.away:'-';
      // Всегда домашняя команда слева, гостевая справа
      parts.push(home+':'+away);
    }
    topText=parts.join(' ');
  }
  
  // История для tablo.html (нижняя панель) - с учетом invert_tablo
  var bottomText='';
  if(items.length>0){
    var parts=[];
    for(var i=0;i<items.length;i++){
      var entry=items[i]||{};
      var home=(entry.home!=null)?entry.home:'-';
      var away=(entry.away!=null)?entry.away:'-';

      // Проверяем текущее расположение команд для правильного отображения истории
      var homeSide = scoreboard_data['home_side'] || 'left';
      var invertTablo = !!scoreboard_data['invert_tablo'];
      // XOR: home слева если (home физически слева) XOR (инверсия включена)
      var homeIsLeft = (homeSide === 'left') !== invertTablo;
      if(homeIsLeft){
        // Домашняя команда слева, гостевая справа - стандартный порядок
        parts.push(home+':'+away);
      } else {
        // Домашняя команда справа, гостевая слева - меняем порядок в истории
        parts.push(away+':'+home);
      }
    }
    bottomText=parts.join(' ');
  }
  
  var hasTopHistory = topText.length>0;
  var hasBottomHistory = bottomText.length>0;
  updateHistoryElement('#set-history-top', showTop && hasTopHistory, topText);
  // set-history-bottom обновляется всегда (используется в tablo.html), видимость управляется через CSS/JS в tablo.html
  updateHistoryElement('#set-history-bottom', hasBottomHistory, bottomText);

  // Обновляем общий счет по сетам на табло на основе set_history
  updateGeneralScoreFromHistory(history);
}

// Функция для подсчета сетов из истории и обновления общего счета
function updateGeneralScoreFromHistory(history){
  var items=Array.isArray(history)?history:[];
  var homeSets = 0;
  var awaySets = 0;
  
  // Подсчитываем выигранные сеты каждой командой
  for(var i=0;i<items.length;i++){
    var entry=items[i]||{};
    var homeScore = parseInt(entry.home, 10);
    var awayScore = parseInt(entry.away, 10);
    
    // Проверяем, что это числовые значения
    if(!isNaN(homeScore) && !isNaN(awayScore)){
      if(homeScore > awayScore){
        homeSets++;
      } else if(awayScore > homeScore){
        awaySets++;
      }
    }
  }
  
  // Обновляем отображение на табло в зависимости от текущего расположения команд
  var homeSide = scoreboard_data['home_side'] || 'left';
  var invertTablo = !!scoreboard_data['invert_tablo'];
  
  // XOR: home слева если (home физически слева) XOR (инверсия включена)
  var homeIsLeft = (homeSide === 'left') !== invertTablo;
  if(homeIsLeft){
    // Домашняя команда слева, гостевая справа
    $('.home_sets').html(homeSets);
    $('.away_sets').html(awaySets);
  } else {
    // Домашняя команда справа, гостевая слева
    // Меняем местами значения, чтобы счет соответствовал расположению команд
    $('.home_sets').html(awaySets);
    $('.away_sets').html(homeSets);
  }
}

function updateHistoryElement(selector, shouldShow, text){
  var el=$(selector);
  if(!el.length)
    return;
  if(!shouldShow){
    el.css('display','none').text('');
    return;
  }
  var displayValue = el.hasClass('set-history-top') ? 'inline-block' : 'block';
  el.css('display', displayValue).text(text);
}

// Обновление истории сетов для scoreboard1.html
function updateScoreboard1History(history){
  var items=Array.isArray(history)?history:[];
  var text='';
  if(items.length>0){
    var parts=[];
    for(var i=0;i<items.length;i++){
      var entry=items[i]||{};
      var home=(entry.home!=null)?entry.home:'-';
      var away=(entry.away!=null)?entry.away:'-';

      // Всегда сперва домашняя команда, затем гостевая
      parts.push(home+':'+away);
    }
    text=parts.join('   ');
  }
  var el=$('#set-history-scoreboard1');
  if(el.length){
    if(text.length > 0){
      el.text(text);
      // Не показываем здесь - управление видимостью в updateScoreboard1Display
    }else{
      el.text('').hide();
    }
  }

  // Вызываем функцию обновления истории сетов в столбик
  if (typeof updateScoreboard1HistoryColumn === 'function') {
    updateScoreboard1HistoryColumn(history);
  }

  // Вызываем функцию обновления отображения для scoreboard1.html
  if (typeof updateScoreboard1Display === 'function') {
    updateScoreboard1Display();
  }
}

function updateTabloSides(){
  var scoreContainer=$('.tablo-score');
  if(!scoreContainer.length)
    return;
  var homeSide=scoreboard_data['home_side'] || 'left';
  var invertTablo = !!scoreboard_data['invert_tablo'];
  // На табло порядок такой же, как на физическом табло (если не инвертировано)
  // Если home физически слева, на табло home слева (order 1), away справа (order 3)
  // При инвертировании порядок противоположный
  var baseHomeOrder = homeSide==='left' ? 1 : 3;
  var baseAwayOrder = homeSide==='left' ? 3 : 1;
  var homeOrder = invertTablo ? baseAwayOrder : baseHomeOrder;
  var awayOrder = invertTablo ? baseHomeOrder : baseAwayOrder;
  var separatorOrder = 2;
  scoreContainer.find('.home_score').css('order', homeOrder);
  scoreContainer.find('.away_score').css('order', awayOrder);
  var sep = scoreContainer.find('.score-separator');
  if(sep.length){
    sep.css('order', separatorOrder);
  }else{
    // Если класс не найден, ищем по тексту
    scoreContainer.children().each(function(){
      if($(this).text().trim() === ':'){
        $(this).css('order', separatorOrder);
      }
    });
  }
  var teamContainer=$('.tablo-teams');
  if(teamContainer.length){
    var leftTeam = teamContainer.find('.tablo-left-team');
    var rightTeam = teamContainer.find('.tablo-right-team');
    if(leftTeam.length && rightTeam.length){
      // homeIsLeft = true, если домашняя команда должна быть слева на табло.
      // Логика: если home физически слева И тablo не инвертировано — home слева.
      //         если home физически справа И tablo инвертировано — тоже home слева.
      // Это XOR: (homeSide==='left') XOR invertTablo
      var homeIsLeft = (homeSide === 'left') !== invertTablo;
      if(homeIsLeft){
        // Домашняя команда слева, гостевая справа
        leftTeam.html(scoreboard_data['home_team'] || '');
        rightTeam.html(scoreboard_data['away_team'] || '');
      } else {
        // Домашняя команда справа, гостевая слева
        leftTeam.html(scoreboard_data['away_team'] || '');
        rightTeam.html(scoreboard_data['home_team'] || '');
      }
    }
  }
  
  
  // Обновляем отображение общего счета и истории сетов в соответствии с текущим расположением
  updateGeneralScoreFromHistory(scoreboard_data['set_history']);

  // При смене сторон обновляем историю сетов, чтобы она соответствовала текущему расположению команд
  var showTop = !!(scoreboard_data.show & 1);
  var showBottom = !!(scoreboard_data.show & 2);
  renderSetHistory(scoreboard_data['set_history'], showTop, showBottom);
}

// Инициализация DB при загрузке
$(document).ready(function() {
  DB.init().then(function() {
    // Получаем game_id из URL и передаем в подписку
    var game_id = getParameterByName('game');
    // Сбрасываем стили при первой загрузке
    applyTemplate(null);
    startScoreboardSubscription(game_id || 'test1');
  }).catch(function(err) {
    console.error('DB initialization failed:', err);
  });
});
