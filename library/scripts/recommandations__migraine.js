(function(){try{

window.__dmReady( () => {
  const scoreHad = document.getElementById('hadScore');
  const textHad = document.getElementById('hadText');
  const container = document.getElementById('score-had');
  const hadExplain = score => {
    if (score <= 7) return 'absence (' + score + ' pts)';
    if (score <= 10) return 'doute (' + score + ' pts)';
    return 'certaine (' + score + ' pts)';
  };
  const calcHad = () => {
    const anxieteElems = container.querySelectorAll('.anxiete:checked');
    const depressionElems = container.querySelectorAll('.depression:checked');
    if (anxieteElems.length + depressionElems.length < 14) {
      if (scoreHad) scoreHad.textContent = '0';
      if (textHad) textHad.textContent = 'Veuillez répondre à l’ensemble des 14 questions.';
      return;
    }
    let scoreAnxiete = 0;
    anxieteElems.forEach(elem => {
      scoreAnxiete += parseInt(elem.value, 10) || 0;
    });
    let scoreDepression = 0;
    depressionElems.forEach(elem => {
      scoreDepression += parseInt(elem.value, 10) || 0;
    });
    if (scoreHad) scoreHad.textContent = scoreAnxiete + scoreDepression;
    if (textHad) {
      textHad.innerHTML = 'Anxiété : ' + hadExplain(scoreAnxiete) + '<br>Dépression : ' + hadExplain(scoreDepression);
    }
  };
  if (container) {
    container.addEventListener('change', event => {
      if (event.target.matches('input[type="radio"]')) {
        calcHad();
      }
    });
  }
})

}catch(e){console.error("Script de la fiche recommandations/migraine",e);}})();
(function(){try{

window.__dmReady( () => {
  const scoreHit6 = document.getElementById('hit6Score');
  const textHit6 = document.getElementById('hit6Text');
  const container = document.getElementById('score-hit6');
  const calcHit6 = () => {
    const checkedElems = container.querySelectorAll('input[type="radio"]:checked');
    if (checkedElems.length < 6) {
      if (scoreHit6) scoreHit6.textContent = '0';
      if (textHit6) textHit6.textContent = 'Veuillez répondre aux 6 questions.';
      return;
    }
    let score = 0;
    checkedElems.forEach(checkedElem => score += parseInt(checkedElem.value, 10) || 0);
    if (scoreHit6) scoreHit6.textContent = score;
    if (textHit6) {
      textHit6.innerHTML = score + ' points (min 36, max 78)<br>Un score plus élevé objective<br>un impact marqué sur la qualité de vie';
    }
  };
  container.addEventListener('change', event => {
    if (event.target.matches('input[type="radio"]')) {
      calcHit6();
    }
  });
})

}catch(e){console.error("Script de la fiche recommandations/migraine",e);}})();
(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scoreMtoq = document.getElementById('mtoqScore');
  const textMtoq = document.getElementById('mtoqText');
  const checkboxes = document.querySelectorAll('#score-mtoq input[type="checkbox"]');
  const calcMtoq = () => {
    const elemsChecked = document.querySelectorAll('#score-mtoq input[type="checkbox"]:checked');
    let score = 0;
    elemsChecked.forEach(elemChecked => score += parseInt(elemChecked.value, 10) || 0);
    scoreMtoq.textContent = score;
    if (elemsChecked.length === 0) {
      textMtoq.textContent = 'Propositions détaillées sous chaque question';
    } else if (score === 5) {
      textMtoq.textContent = 'Poursuivre le traitement actuel';
    } else {
      textMtoq.textContent = 'Voir les adaptations préconisées sous chaque question';
    }
    checkboxes.forEach(checkbox => {
      const targetElem = checkbox.nextElementSibling && checkbox.nextElementSibling.nextElementSibling;
      if (targetElem) {
        targetElem.classList.toggle('d-none', checkbox.checked);
      }
    });
  };
  checkboxes.forEach(elem => elem.addEventListener('change', calcMtoq));
})

}catch(e){console.error("Script de la fiche recommandations/migraine",e);}})();