(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scorepedt = document.getElementById('pedtScore');
  const textpedt = document.getElementById('pedtText');
  const container = document.getElementById('score-pedt');
  const calcpedt = () => {
    const elemsChecked = container.querySelectorAll('input[type="radio"]:checked');
    if (elemsChecked.length !== 5) {
      scorepedt.textContent = '-';
      textpedt.textContent = 'Veuillez répondre à toutes les questions';
      return;
    }
    let score = 0;
    elemsChecked.forEach(elemChecked => score += parseInt(elemChecked.value, 10) || 0);
    scorepedt.textContent = score;
    if (score <= 8) {
      textpedt.textContent = 'Absence d’éjaculation précoce';
    } else if (score <= 10) {
      textpedt.textContent = 'Éjaculation précoce probable';
    } else {
      textpedt.textContent = 'Éjaculation précoce';
    }
  };
  container.addEventListener('change', (event) => {
    if (event.target.matches('input[type="radio"]')) {
      calcpedt();
    }
  });
})

}catch(e){console.error("Script de la fiche recommandations/ejaculation-prematuree",e);}})();