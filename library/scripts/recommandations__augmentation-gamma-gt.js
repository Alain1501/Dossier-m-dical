(function(){try{

window.__dmReady( () => {
  const scoreAuditc = document.getElementById('auditcScore');
  const textAuditc = document.getElementById('auditcText');
  const container = document.getElementById('score-auditc');
  const calcAuditc = () => {
    const elemsChecked = container.querySelectorAll('input[type="radio"]:checked');
    const sexe = document.querySelector('input[name="auditc-sexe"]:checked');
    if (elemsChecked.length < 4) {
      scoreAuditc.textContent = '-';
      textAuditc.textContent = 'Veuillez répondre à toutes les questions';
      return;
    }
    let score = 0;
    elemsChecked.forEach(elem => score += parseInt(elem.value, 10) || 0);
    scoreAuditc.textContent = score;
    const isHomme = sexe && sexe.id === 'auditc-homme';
    const isFemme = sexe && sexe.id === 'auditc-femme';
    if (score >= 10) {
      textAuditc.innerHTML = '<strong>Dépendance probable</strong><br>Proposer une consultation d’addictologie';
    } else if ((isHomme && score >= 4) || (isFemme && score >= 3)) {
      textAuditc.innerHTML = '<strong>Mésusage probable</strong><br>Intervention brève';
    } else {
      textAuditc.innerHTML = '<strong>Risque faible ou nul de mésusage</strong><br>Renforcement des conduites favorables à la santé';
    }
  };
  container.addEventListener('change', event => {
    if (event.target.matches('input[type="radio"]')) {
      calcAuditc();
    }
  });
});

}catch(e){console.error("Script de la fiche recommandations/augmentation-gamma-gt",e);}})();