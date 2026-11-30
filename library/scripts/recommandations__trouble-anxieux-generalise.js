(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scoregad2 = document.getElementById('gad2Score');
  const textgad2 = document.getElementById('gad2Text');
  const container = document.getElementById('score-gad2');
  const calcgad2 = () => {
    const checkedElems = container.querySelectorAll('input[type="radio"]:checked');
    if (checkedElems.length === 2) {
      let score = 0;
      checkedElems.forEach(checkedElem => score += parseInt(checkedElem.value, 10) || 0 );
      scoregad2.textContent = score;
      if (score <= 2) {
        textgad2.textContent = 'Absence de TAG';
      } else {
        textgad2.textContent = 'Trouble anxieux généralisé très probable';
      }
    }
  };
  container.addEventListener('change', calcgad2);
});

}catch(e){console.error("Script de la fiche recommandations/trouble-anxieux-generalise",e);}})();
(function(){try{

window.__dmReady( () => {
  const scoregad7 = document.getElementById('gad7Score');
  const textgad7 = document.getElementById('gad7Text');
  const container = document.getElementById('score-gad7');
  const calcGad7 = () => {
    const checkedElems = container.querySelectorAll('input[type="radio"]:checked');
    if (checkedElems.length < 7) {
      if (scoregad7) scoregad7.textContent = '-';
      if (textgad7) textgad7.textContent = 'Compléter les 7 questions.';
      return;
    }
    let score = 0;
    checkedElems.forEach(checkedElem => {
      score += parseInt(checkedElem.value, 10) || 0;
    });
    if (scoregad7) scoregad7.textContent = score;
    if (score <= 4) {
      textgad7.innerHTML = 'Absence d’anxiété';
    } else if (score <= 9) {
      textgad7.innerHTML = 'Anxiété légère<br>Patient éligible à Mon soutien psy';
    } else if (score <= 14) {
      textgad7.innerHTML = 'Anxiété modérée<br>Patient éligible à Mon soutien psy';
    } else {
      textgad7.innerHTML = 'Anxiété sévère<br>Suivi psychiatrique';
    }
  };
  if (container) {
    container.addEventListener('change', event => {
      if (event.target.matches('input[type="radio"]')) {
        calcGad7();
      }
    });
  }
})

}catch(e){console.error("Script de la fiche recommandations/trouble-anxieux-generalise",e);}})();
(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scorephq4 = document.getElementById('phq4Score');
  const textphq4 = document.getElementById('phq4Text');
  const container = document.getElementById('score-phq4');
  const calcphq4 = () => {
    const checkedElems = container.querySelectorAll('input[type="radio"]:checked');
    if (checkedElems.length !== 4) return;
    let score = 0;
    let anxietyValue = 0;
    let depressionValue = 0;
    checkedElems.forEach(elem => {
      const val = parseInt(elem.value, 10) || 0;
      score += val;
      if (elem.name === 'radio-anxiety-1' || elem.name === 'radio-anxiety-2') {
        anxietyValue += val;
      } else if (elem.name === 'radio-depression-1' || elem.name === 'radio-depression-2') {
        depressionValue += val;
      }
    });
    let anxietyText = anxietyValue >= 3 ? '<br>Anxiété probable' : '';
    let depressionText = depressionValue >= 3 ? '<br>Dépression probable' : '';
    scorephq4.textContent = score;
    let severityText = '';
    if (score <= 2) {
      severityText = 'Pas de détresse psychologique';
      anxietyText = '';
      depressionText = '';
    } else if (score <= 5) {
      severityText = 'Détresse psychologique légère';
    } else if (score <= 8) {
      severityText = '<strong>Détresse psychologique modérée</strong>';
    } else {
      severityText = '<strong>Détresse psychologique grave</strong>';
    }
    textphq4.innerHTML = severityText + anxietyText + depressionText;
  };
  container.addEventListener('change', event => {
    if (event.target.matches('input[type="radio"]')) {
      calcphq4();
    }
  });
})

}catch(e){console.error("Script de la fiche recommandations/trouble-anxieux-generalise",e);}})();