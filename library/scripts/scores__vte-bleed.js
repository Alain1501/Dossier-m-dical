(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scoreVteBleed = document.getElementById('vtebleedScore');
  const textVteBleed = document.getElementById('vtebleedText');
  const vteBleedInputs = document.querySelectorAll('#score-vte-bleed input');
  const calcVteBleed = () => {
    let score = 0;
    vteBleedInputs.forEach(input => {
      if (input.checked) {
        score += parseInt(input.value, 10) || 0;
      }
    });
    scoreVteBleed.textContent = score;
    if (score >= 2) {
      textVteBleed.innerHTML = 'Risque hémorragique <strong>élevé</strong>';
    } else {
      textVteBleed.innerHTML = 'Risque hémorragique <strong>faible</strong>';
    }
  };
  vteBleedInputs.forEach(input => input.addEventListener('change', calcVteBleed));
})

}catch(e){console.error("Script de la fiche scores/vte-bleed",e);}})();