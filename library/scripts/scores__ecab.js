(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scoreEcab = document.getElementById('ecabScore');
  const textEcab = document.getElementById('ecabText');
  const checkboxes = document.querySelectorAll('#score-ecab input[type="checkbox"]');
  function calcEcab() {
    let score = 0;
    const checkedElems = document.querySelectorAll('#score-ecab input[type="checkbox"]:checked');
    checkedElems.forEach(elem => score += parseInt(elem.value, 10) || 0);
    scoreEcab.textContent = score;
    textEcab.textContent = score >= 6
      ? 'Dépendance aux benzodiazépines (Se 94%, Spe 81%)'
      : 'Pas de dépendance';
  }
  checkboxes.forEach(checkbox => {
    checkbox.addEventListener('change', calcEcab);
  });
});

}catch(e){console.error("Script de la fiche scores/ecab",e);}})();