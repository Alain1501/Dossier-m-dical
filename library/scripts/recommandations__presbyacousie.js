(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scoregds15 = document.getElementById('gds15Score');
  const textgds15 = document.getElementById('gds15Text');
  const container = document.getElementById('score-gds15');
  const TOTAL_QUESTIONS = 15;
  const calcgds15 = () => {
    const elemsChecked = container.querySelectorAll('input[type="radio"]:checked');
    if (elemsChecked.length === TOTAL_QUESTIONS) {
      let score = 0;
      elemsChecked.forEach(elemChecked => score += parseInt(elemChecked.value, 10) || 0);
      scoregds15.textContent = score;
      if (score <= 3) {
        textgds15.textContent = 'Humeur normale';
      } else if (score <= 10) {
        textgds15.textContent = 'Dépression légère';
      } else {
        textgds15.textContent = 'Dépression sévère';
      }
    }
  };
  container.addEventListener('change', calcgds15);
});

}catch(e){console.error("Script de la fiche recommandations/presbyacousie",e);}})();
(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scorehhies = document.getElementById('hhiesScore');
  const texthhies = document.getElementById('hhiesText');
  const container = document.getElementById('score-hhies');
  const TOTAL_QUESTIONS = 10;
  const calchhies = () => {
    const elemsChecked = container.querySelectorAll('input[type="radio"]:checked');
    if (elemsChecked.length === TOTAL_QUESTIONS) {
      let score = 0;
      elemsChecked.forEach(elemChecked => score += parseInt(elemChecked.value, 10) || 0);
      scorehhies.textContent = score;
      if (score <= 8) {
        texthhies.textContent = 'Pas de déficience auditive';
      } else if (score <= 16) {
        texthhies.innerHTML = 'Proposer un bilan auditif<br>Risque de déficience: 74,5 %<br>61 % de risque qu’il soit appareillable';
      } else {
        texthhies.innerHTML = 'Proposer une consultation ORL sans délai<br>Risque de déficience: 94 %<br>88 % de risque qu’il soit appareillable';
      }
    }
  };
  container.addEventListener('change', calchhies);
});

}catch(e){console.error("Script de la fiche recommandations/presbyacousie",e);}})();
(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scoreiadlSimpl = document.getElementById('iadl-simplScore');
  const textiadlSimpl = document.getElementById('iadl-simplText');
  const container = document.getElementById('score-iadl-simplifiee');
  const calcIadlSimpl = () => {
    let score = 0;
    const checkedElems = container.querySelectorAll('input:checked');
    checkedElems.forEach(checkedElem => score += parseInt(checkedElem.value, 10) || 0);
    scoreiadlSimpl.textContent = score;
    if (score === 4) {
      textiadlSimpl.textContent = 'Pas d’élément inquiétant dans la vie quotidienne';
    } else {
      textiadlSimpl.textContent = 'Poursuivre le bilan mémoire';
    }
  };
  container.addEventListener('change', calcIadlSimpl);
});

}catch(e){console.error("Script de la fiche recommandations/presbyacousie",e);}})();