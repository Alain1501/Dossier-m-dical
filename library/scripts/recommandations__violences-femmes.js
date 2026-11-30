(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scoreElem = document.getElementById('wastScore');
  const textElem = document.getElementById('wastText');
  const radioInputs = document.querySelectorAll('input[type="radio"]');
  const countWast = () => {
    const elemsChecked = document.querySelectorAll('input[type="radio"]:checked');
    if (elemsChecked.length < 8) {
      return;
    }
    const score = Array.from(elemsChecked).reduce(
      (sum, elem) => sum + (parseInt(elem.value, 10) || 0),
      0
    );
    scoreElem.textContent = score;
    textElem.textContent = score >= 5
      ? 'Vous êtes potentiellement victime de violences conjugales'
      : 'Pas de signes de violences repérés';
  };
  radioInputs.forEach(input => input.addEventListener('change', countWast));
})

}catch(e){console.error("Script de la fiche recommandations/violences-femmes",e);}})();