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

}catch(e){console.error("Script de la fiche scores/iadl-simplifiee",e);}})();