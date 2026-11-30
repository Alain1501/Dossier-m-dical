(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scorelequesne = document.getElementById('lequesneScore');
  const textlequesne = document.getElementById('lequesneText');
  const radios = document.querySelectorAll('#score-lequesne input[type="radio"]');
  const calclequesne = () => {
    const elemsChecked = document.querySelectorAll('#score-lequesne input[type="radio"]:checked');
    if (elemsChecked.length < 11) {
      textlequesne.textContent = 'Veuillez répondre à toutes les questions';
      scorelequesne.textContent = '-';
      return;
    }
    let score = 0;
    elemsChecked.forEach(elemChecked => score += parseFloat(elemChecked.value) || 0);
    scorelequesne.textContent = score;
    if (score <= 7) {
      textlequesne.textContent = 'Handicap modeste ou pas de handicap';
    } else if (score <= 9) {
      textlequesne.textContent = 'Handicap important';
    } else if (score === 10) {
      textlequesne.innerHTML = 'Handicap important<br>Une chirurgie peut être indiquée';
    } else if (score <= 13) {
      textlequesne.innerHTML = 'Handicap très important<br>Avis orthopédique pour prothèse';
    } else {
      textlequesne.innerHTML = 'Handicap extrême, insupportable<br>Avis orthopédique pour prothèse';
    }
  };
  radios.forEach(elem => {
    elem.addEventListener('change', calclequesne);
  });
});

}catch(e){console.error("Script de la fiche recommandations/gonarthrose",e);}})();