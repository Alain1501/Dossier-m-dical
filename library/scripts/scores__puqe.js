(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scorePuqe = document.getElementById('puqeScore');
  const textPuqe = document.getElementById('puqeText');
  const container = document.getElementById('score-puqe');
  const calcPuqe = () => {
    const elemsChecked = container.querySelectorAll('input[type="radio"]:checked');
    if (elemsChecked.length < 3) return;
    let score = 0;
    elemsChecked.forEach(elemChecked => score += parseInt(elemChecked.value, 10) || 0);
    scorePuqe.textContent = score;
    let text = '';
    if (score <= 6) {
      text = 'Vomissements légers';
    } else if (score <= 12) {
      text = 'Vomissements modérés<br>= hyperémèse gravidique';
    } else {
      text = 'Vomissements sévères<br>Hospitalisation indiquée';
    }
    textPuqe.innerHTML = text;
  };
  container.addEventListener('change', event => {
    if (event.target.matches('input[type="radio"]')) {
      calcPuqe();
    }
  });
})

}catch(e){console.error("Script de la fiche scores/puqe",e);}})();