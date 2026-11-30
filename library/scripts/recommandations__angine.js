(function(){try{

  // Score de Mac Isaac by djibe
  window.__dmReady( () => {
  const scoreElement = document.getElementById('counter');
  const textElement = document.getElementById('explainMcIsaac');
  const checkboxes = document.querySelectorAll('#score-mcisaac input[type="checkbox"]');

  const updateScore = () => {
    let score = 0;
    checkboxes.forEach(checkbox => {
      if (checkbox.checked) {
        score += parseInt(checkbox.value, 10) || 0;
      }
    });

    scoreElement.textContent = score;
    textElement.textContent = score >= 2 ? 'Faire un TDR' : 'Origine virale';
  };

  checkboxes.forEach(checkbox => {
    checkbox.addEventListener('change', updateScore);
  });
})
}catch(e){console.error("Script de la fiche recommandations/angine",e);}})();