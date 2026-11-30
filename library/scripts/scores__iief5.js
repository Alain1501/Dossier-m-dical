(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scoreiief5 = document.getElementById('iief5Score');
  const textiief5 = document.getElementById('iief5Text');
  const container = document.getElementById('score-iief5');
  const TOTAL_QUESTIONS = 5;
  const calcIief5 = () => {
    const checkedElems = container.querySelectorAll('input[type="radio"]:checked');
    if (checkedElems.length === TOTAL_QUESTIONS) {
      let score = 0;
      checkedElems.forEach(checkedElem => score += parseInt(checkedElem.value, 10) || 0);
      scoreiief5.textContent = score;
      if (score <= 4) {
        textiief5.textContent = 'Non interprétable';
      } else if (score <= 10) {
        textiief5.textContent = "Trouble de l'érection sévère";
      } else if (score <= 15) {
        textiief5.textContent = "Trouble de l'érection modéré";
      } else if (score <= 20) {
        textiief5.textContent = "Trouble de l'érection léger";
      } else {
        textiief5.textContent = 'Fonction érectile normale';
      }
    }
  };
  container.addEventListener('change', calcIief5);
});

}catch(e){console.error("Script de la fiche scores/iief5",e);}})();