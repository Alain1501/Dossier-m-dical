(function(){try{

window.__dmReady( () => {
  const scoregad7 = document.getElementById('gad7Score');
  const textgad7 = document.getElementById('gad7Text');
  const container = document.getElementById('score-gad7');
  const calcGad7 = () => {
    const checkedElems = container.querySelectorAll('input[type="radio"]:checked');
    if (checkedElems.length < 7) {
      if (scoregad7) scoregad7.textContent = '-';
      if (textgad7) textgad7.textContent = 'Compléter les 7 questions.';
      return;
    }
    let score = 0;
    checkedElems.forEach(checkedElem => {
      score += parseInt(checkedElem.value, 10) || 0;
    });
    if (scoregad7) scoregad7.textContent = score;
    if (score <= 4) {
      textgad7.innerHTML = 'Absence d’anxiété';
    } else if (score <= 9) {
      textgad7.innerHTML = 'Anxiété légère<br>Patient éligible à Mon soutien psy';
    } else if (score <= 14) {
      textgad7.innerHTML = 'Anxiété modérée<br>Patient éligible à Mon soutien psy';
    } else {
      textgad7.innerHTML = 'Anxiété sévère<br>Suivi psychiatrique';
    }
  };
  if (container) {
    container.addEventListener('change', event => {
      if (event.target.matches('input[type="radio"]')) {
        calcGad7();
      }
    });
  }
})

}catch(e){console.error("Script de la fiche scores/gad-7",e);}})();