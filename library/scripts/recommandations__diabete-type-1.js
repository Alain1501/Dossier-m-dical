(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scorephq9 = document.getElementById('phq9Score');
  const textphq9 = document.getElementById('phq9Text');
  const container = document.getElementById('score-phq9');
  const calcPhq9 = () => {
    const checkedElems = container.querySelectorAll('input[type="radio"]:checked');
    if (checkedElems.length !== 9) return;
    let score = 0;
    checkedElems.forEach(elem => {
      score += parseInt(elem.value, 10) || 0;
    });
    scorephq9.textContent = score;
    let text = '';
    if (score <= 4) {
      text = 'Absence de dépression';
    } else if (score <= 9) {
      text = 'Dépression légère';
    } else if (score <= 14) {
      text = 'Dépression modérée';
    } else if (score <= 19) {
      text = 'Dépression modérément sévère';
    } else {
      text = 'Dépression sévère';
    }
    textphq9.textContent = text;
  };
  container.addEventListener('change', event => {
    if (event.target.matches('input[type="radio"]')) {
      calcPhq9();
    }
  });
})

}catch(e){console.error("Script de la fiche recommandations/diabete-type-1",e);}})();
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

}catch(e){console.error("Script de la fiche recommandations/diabete-type-1",e);}})();