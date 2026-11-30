(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scoreFace = document.getElementById('faceScore');
  const textFace = document.getElementById('faceText');
  const radioButtons = document.querySelectorAll('#score-face input[type="radio"]');
  function calcFace() {
    const checkedRadios = document.querySelectorAll('#score-face input[type="radio"]:checked');
    const sexeElem = document.querySelector('input[name="sexe"]:checked');
    if (checkedRadios.length < 6 || !sexeElem) {
      scoreFace.textContent = '-';
      textFace.textContent = 'Veuillez répondre à toutes les questions';
      return;
    }
    let score = 0;
    checkedRadios.forEach(radio => {
      score += parseInt(radio.value, 10) || 0;
    });
    scoreFace.textContent = score;
    const isMale = sexeElem.id === 'homme';
    const lowRiskLimit = isMale ? 5 : 4;
    if (score < lowRiskLimit) {
      textFace.innerHTML = '<strong>Risque faible ou nul</strong><br>Renforcement des conduites favorables à la santé';
    } else if (score <= 8) {
      textFace.innerHTML = '<strong>Consommation excessive probable</strong><br>Intervention brève';
    } else {
      textFace.innerHTML = '<strong>Dépendance probable</strong><br>Proposer une consultation d’addictologie';
    }
  }
  radioButtons.forEach(radio => radio.addEventListener('change', calcFace));
});

}catch(e){console.error("Script de la fiche scores/face",e);}})();