(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scoreRiete = document.getElementById('rieteScore');
  const textRiete = document.getElementById('rieteText');
  const container = document.getElementById('score-riete');
  const calcRiete = () => {
    const rieteElemsChecked = container.querySelectorAll('input[type="checkbox"]:checked');
    let score = 0;
    rieteElemsChecked.forEach(rieteElemChecked => score += parseInt(rieteElemChecked.value, 10) || 0);
    scoreRiete.textContent = score;
    let text = '';
    if (score === 0) {
      text = 'Risque hémorragique <strong>faible</strong>';
    } else if (score <= 4) {
      text = 'Risque hémorragique <strong>intermédiaire</strong>';
    } else {
      text = 'Risque hémorragique <strong>élevé</strong><br>Hospitalisation si TVP/EP';
    }
    textRiete.innerHTML = text;
  };
  container.addEventListener('change', event => {
    if (event.target.matches('input[type="checkbox"]')) {
      calcRiete();
    }
  });
})

}catch(e){console.error("Script de la fiche recommandations/thrombose-veineuse-superficielle",e);}})();