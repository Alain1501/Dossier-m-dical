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

}catch(e){console.error("Script de la fiche scores/m-toq",e);}})();