(function(){try{

window.__dmReady( () => {
  const scoreElem = document.getElementById('glasgowScore');
  const textElem = document.getElementById('glasgowText');
  const container = document.getElementById('score-glasgow');
  const radioElems = container ? container.querySelectorAll('input[type="radio"]') : [];
  const panels = document.querySelectorAll('.nav-tabs .nav-link');
  const reset = () => {
    radioElems.forEach(radio => {
      radio.checked = false;
    });
    scoreElem.textContent = '0';
    textElem.textContent = 'Compléter les 3 parties.';
  };
  const count = () => {
    const checkedRadios = container.querySelectorAll('input[type="radio"]:checked');
    if (checkedRadios.length < 3) {
      scoreElem.textContent = '0';
      textElem.textContent = 'Compléter les 3 parties.';
      return;
    }
    let score = 0;
    checkedRadios.forEach(radio => score += parseInt(radio.value, 10) || 0);
    scoreElem.textContent = score;
    if (score === 15) {
      textElem.textContent = 'Conscience normale';
    } else if (score >= 10) {
      textElem.textContent = 'Somnolence ou coma léger';
    } else if (score >= 7) {
      textElem.textContent = 'Coma lourd';
    } else {
      textElem.textContent = 'Coma profond';
    }
  };
  if (container) {
    container.addEventListener('change', event => {
      if (event.target.matches('input[type="radio"]')) {
        count();
      }
    });
  }
  panels.forEach(panel => {
    panel.addEventListener('click', reset);
  });
})

}catch(e){console.error("Script de la fiche recommandations/traumatisme-cranien-enfant",e);}})();