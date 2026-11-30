(function(){try{

window.__dmReady( () => {
  const scoreHit6 = document.getElementById('hit6Score');
  const textHit6 = document.getElementById('hit6Text');
  const container = document.getElementById('score-hit6');
  const calcHit6 = () => {
    const checkedElems = container.querySelectorAll('input[type="radio"]:checked');
    if (checkedElems.length < 6) {
      if (scoreHit6) scoreHit6.textContent = '0';
      if (textHit6) textHit6.textContent = 'Veuillez répondre aux 6 questions.';
      return;
    }
    let score = 0;
    checkedElems.forEach(checkedElem => score += parseInt(checkedElem.value, 10) || 0);
    if (scoreHit6) scoreHit6.textContent = score;
    if (textHit6) {
      textHit6.innerHTML = score + ' points (min 36, max 78)<br>Un score plus élevé objective<br>un impact marqué sur la qualité de vie';
    }
  };
  container.addEventListener('change', event => {
    if (event.target.matches('input[type="radio"]')) {
      calcHit6();
    }
  });
})

}catch(e){console.error("Script de la fiche scores/hit-6",e);}})();