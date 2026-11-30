(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scoreFagerstromShort = document.getElementById('fagerstromShortScore');
  const textFagerstrom = document.getElementById('fagerstromShortText');
  const radioInputs = document.querySelectorAll('#score-fagerstrom-short input[type="radio"]');
  const calcFagerstromShort = () => {
    const elemsChecked = document.querySelectorAll('#score-fagerstrom-short input[type="radio"]:checked');
    if (elemsChecked.length < 2) return;
    let score = 0;
    elemsChecked.forEach(elemChecked => {
      score += parseInt(elemChecked.value, 10) || 0;
    });
    scoreFagerstromShort.textContent = score;
    if (score <= 1) {
      textFagerstrom.textContent = 'Pas de dépendance';
    } else if (score <= 3) {
      textFagerstrom.textContent = 'Dépendance modérée';
    } else {
      textFagerstrom.textContent = 'Dépendance forte';
    }
  };
  const container = document.getElementById('score-fagerstrom-short');
  if (container) {
    container.addEventListener('change', calcFagerstromShort);
  } else {
    radioInputs.forEach(elem => elem.addEventListener('change', calcFagerstromShort));
  }
});

}catch(e){console.error("Script de la fiche recommandations/substituts-nicotiniques",e);}})();