(function(){try{

window.__dmReady( () => {
  const scoreHad = document.getElementById('hadScore');
  const textHad = document.getElementById('hadText');
  const container = document.getElementById('score-had');
  const hadExplain = score => {
    if (score <= 7) return 'absence (' + score + ' pts)';
    if (score <= 10) return 'doute (' + score + ' pts)';
    return 'certaine (' + score + ' pts)';
  };
  const calcHad = () => {
    const anxieteElems = container.querySelectorAll('.anxiete:checked');
    const depressionElems = container.querySelectorAll('.depression:checked');
    if (anxieteElems.length + depressionElems.length < 14) {
      if (scoreHad) scoreHad.textContent = '0';
      if (textHad) textHad.textContent = 'Veuillez répondre à l’ensemble des 14 questions.';
      return;
    }
    let scoreAnxiete = 0;
    anxieteElems.forEach(elem => {
      scoreAnxiete += parseInt(elem.value, 10) || 0;
    });
    let scoreDepression = 0;
    depressionElems.forEach(elem => {
      scoreDepression += parseInt(elem.value, 10) || 0;
    });
    if (scoreHad) scoreHad.textContent = scoreAnxiete + scoreDepression;
    if (textHad) {
      textHad.innerHTML = 'Anxiété : ' + hadExplain(scoreAnxiete) + '<br>Dépression : ' + hadExplain(scoreDepression);
    }
  };
  if (container) {
    container.addEventListener('change', event => {
      if (event.target.matches('input[type="radio"]')) {
        calcHad();
      }
    });
  }
})

}catch(e){console.error("Script de la fiche scores/hads",e);}})();