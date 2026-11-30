(function(){try{

window.__dmReady( () => {
  const scoreDLQI = document.getElementById('DLQIScore');
  const textDLQI = document.getElementById('DLQIText');
  const container = document.getElementById('score-DLQI');
  const calcDLQI = () => {
    const elemsChecked = container.querySelectorAll('input[type="radio"]:checked');
    if (elemsChecked.length < 11) {
      if (scoreDLQI) scoreDLQI.textContent = '0';
      if (textDLQI) textDLQI.textContent = 'Veuillez répondre à toutes les questions.';
      return;
    }
    let score = 0;
    elemsChecked.forEach(elemChecked => score += parseInt(elemChecked.value, 10) || 0);
    if (scoreDLQI) scoreDLQI.textContent = score;
    if (score <= 1) {
      textDLQI.textContent = 'Absence d’impact sur la vie quotidienne';
    } else if (score <= 10) {
      textDLQI.textContent = 'Effet faible à modéré sur la vie du patient';
    } else {
      textDLQI.textContent = 'Effet important ou extrêmement important';
    }
  };
  if (container) {
    container.addEventListener('change', event => {
      if (event.target.matches('input[type="radio"]')) {
        calcDLQI();
      }
    });
  }
})

}catch(e){console.error("Script de la fiche scores/dlqi",e);}})();