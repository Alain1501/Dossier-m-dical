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
  
}catch(e){console.error("Script de la fiche recommandations/sevrage-alcool",e);}})();
(function(){try{

  window.__dmReady( () => {
    const scoreAudit = document.getElementById('auditScore');
    const textAudit = document.getElementById('auditText');
    const container = document.getElementById('score-audit');
    const calcAudit = () => {
      const elemsChecked = container.querySelectorAll('input[type="radio"]:checked');
      const sexe = document.querySelector('input[name="audit-sexe"]:checked');
      if (elemsChecked.length < 11) {
        scoreAudit.textContent = '-';
        textAudit.textContent = 'Veuillez répondre à toutes les questions';
        return;
      }
      let score = 0;
      elemsChecked.forEach(elem => score += parseInt(elem.value, 10) || 0);
      scoreAudit.textContent = score;
      const isHomme = sexe && sexe.id === 'audit-homme';
      const isFemme = sexe && sexe.id === 'audit-femme';
      if (score >= 11) {
        textAudit.innerHTML = '<strong>Dépendance probable</strong><br>Proposer une consultation d’addictologie';
      } else if ((isHomme && score >= 7) || (isFemme && score >= 6)) {
        textAudit.innerHTML = '<strong>Mésusage probable</strong><br>Intervention brève';
      } else {
        textAudit.innerHTML = '<strong>Risque faible ou nul de mésusage</strong><br>Renforcement des conduites favorables à la santé';
      }
    };
    container.addEventListener('change', event => {
      if (event.target.matches('input[type="radio"]')) {
        calcAudit();
      }
    });
  });
  
}catch(e){console.error("Script de la fiche recommandations/sevrage-alcool",e);}})();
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
  
}catch(e){console.error("Script de la fiche recommandations/sevrage-alcool",e);}})();
(function(){try{

  window.__dmReady( () => {
    const scoreDeta = document.getElementById('detaScore');
    const textDeta = document.getElementById('detaText');
    const container = document.getElementById('score-deta');
    const calcDeta = () => {
      const elemsChecked = container.querySelectorAll('input[type="radio"]:checked');
      if (elemsChecked.length < 4) {
        scoreDeta.textContent = '-';
        textDeta.textContent = 'Veuillez répondre à toutes les questions';
        return;
      }
      let score = 0;
      elemsChecked.forEach(elem => {
        score += parseInt(elem.value, 10) || 0;
      });
      scoreDeta.textContent = score;
      if (score >= 2) {
        textDeta.textContent = 'Problème de consommation d’alcool';
      } else {
        textDeta.textContent = 'Pas de problème évident';
      }
    };
    container.addEventListener('change', event => {
      if (event.target.matches('input[type="radio"]')) {
        calcDeta();
      }
    });
  });
  
}catch(e){console.error("Script de la fiche recommandations/sevrage-alcool",e);}})();
(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scoremna = document.getElementById('mnaScore');
  const textmna = document.getElementById('mnaText');
  const container = document.getElementById('score-mna');
  const calcMna = () => {
    const checkedBoxes = container.querySelectorAll('input[type="radio"]:checked');
    if (checkedBoxes.length !== 6) return;
    let score = 0;
    checkedBoxes.forEach(radio => score += parseInt(radio.value, 10) || 0);
    scoremna.textContent = score;
    if (score <= 7) {
      textmna.textContent = 'Dénutrition avérée';
    } else if (score <= 11) {
      textmna.textContent = 'À risque de dénutrition';
    } else {
      textmna.textContent = 'État nutritionnel normal';
    }
  };
  container.addEventListener('change', (event) => {
    if (event.target.matches('input[type="radio"]')) {
      calcMna();
    }
  });
})

}catch(e){console.error("Script de la fiche recommandations/sevrage-alcool",e);}})();