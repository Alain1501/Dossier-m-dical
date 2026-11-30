(function(){try{

  window.addEventListener('DOMContentLoaded', () => {
  const scoreElement = document.getElementById('dn4Score');
  const textElement = document.getElementById('dn4Text');
  const checkboxes = document.querySelectorAll('#score-dn4 input[type="checkbox"]');
  function updateScore() {
    let score = 0;
    checkboxes.forEach(checkbox => {
      if (checkbox.checked) {
        score += parseInt(checkbox.value, 10) || 0;
      }
    });
    scoreElement.textContent = score;
    textElement.textContent = score >= 4 ? 'Douleur neuropathique' : 'Douleur nociceptive';
  }
  checkboxes.forEach(checkbox => {
    checkbox.addEventListener('change', updateScore);
  });
});

}catch(e){console.error("Script de la fiche recommandations/meralgie-paresthesique",e);}})();