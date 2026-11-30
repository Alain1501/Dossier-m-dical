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

}catch(e){console.error("Script de la fiche recommandations/remboursement-psychologue-monsoutienpsy",e);}})();
(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scorephq9 = document.getElementById('phq9Score');
  const textphq9 = document.getElementById('phq9Text');
  const container = document.getElementById('score-phq9');
  const calcPhq9 = () => {
    const checkedElems = container.querySelectorAll('input[type="radio"]:checked');
    if (checkedElems.length !== 9) return;
    let score = 0;
    checkedElems.forEach(elem => {
      score += parseInt(elem.value, 10) || 0;
    });
    scorephq9.textContent = score;
    let text = '';
    if (score <= 4) {
      text = 'Absence de dépression';
    } else if (score <= 9) {
      text = 'Dépression légère';
    } else if (score <= 14) {
      text = 'Dépression modérée';
    } else if (score <= 19) {
      text = 'Dépression modérément sévère';
    } else {
      text = 'Dépression sévère';
    }
    textphq9.textContent = text;
  };
  container.addEventListener('change', event => {
    if (event.target.matches('input[type="radio"]')) {
      calcPhq9();
    }
  });
})

}catch(e){console.error("Script de la fiche recommandations/remboursement-psychologue-monsoutienpsy",e);}})();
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

}catch(e){console.error("Script de la fiche recommandations/remboursement-psychologue-monsoutienpsy",e);}})();
(function(){try{

window.__dmReady( () => {
  const scoreHad = document.getElementById('hadScore');
  const textHad = document.getElementById('hadText');
  const container = document.getElementById('score-had');
  const hadExplain = score => {
    if (score <= 7) return 'absence (' + score + ' pts)';
    if (score <= 10) return 'doute (' + score + ' pts)';
    return 'certaine (' + score + ' pts)';
  };
  const calcHad = () => {
    const anxieteElems = container.querySelectorAll('.anxiete:checked');
    const depressionElems = container.querySelectorAll('.depression:checked');
    if (anxieteElems.length + depressionElems.length < 14) {
      if (scoreHad) scoreHad.textContent = '0';
      if (textHad) textHad.textContent = 'Veuillez répondre à l’ensemble des 14 questions.';
      return;
    }
    let scoreAnxiete = 0;
    anxieteElems.forEach(elem => {
      scoreAnxiete += parseInt(elem.value, 10) || 0;
    });
    let scoreDepression = 0;
    depressionElems.forEach(elem => {
      scoreDepression += parseInt(elem.value, 10) || 0;
    });
    if (scoreHad) scoreHad.textContent = scoreAnxiete + scoreDepression;
    if (textHad) {
      textHad.innerHTML = 'Anxiété : ' + hadExplain(scoreAnxiete) + '<br>Dépression : ' + hadExplain(scoreDepression);
    }
  };
  if (container) {
    container.addEventListener('change', event => {
      if (event.target.matches('input[type="radio"]')) {
        calcHad();
      }
    });
  }
})

}catch(e){console.error("Script de la fiche recommandations/remboursement-psychologue-monsoutienpsy",e);}})();
(function(){try{

window.__dmReady( () => {
  const scoreCast = document.getElementById('castScore');
  const textCast = document.getElementById('castText');
  const container = document.getElementById('score-cast');
  const calcCast = () => {
    const elemsChecked = container.querySelectorAll('input[type="radio"]:checked');
    if (elemsChecked.length < 6) {
      scoreCast.textContent = '-';
      textCast.textContent = 'Veuillez répondre à toutes les questions';
      return;
    }
    let score = 0;
    elemsChecked.forEach(elem => {
      score += parseInt(elem.value, 10) || 0;
    });
    scoreCast.textContent = score;
    if (score >= 3) {
      textCast.innerHTML = 'Risque élevé d’usage problématique<br>Proposer un accompagnement pour l’arrêt';
    } else if (score === 2) {
      textCast.textContent = 'Risque élevé d’usage problématique';
    } else {
      textCast.textContent = 'Risque faible d’usage problématique';
    }
  };
  container.addEventListener('change', event => {
    if (event.target.matches('input[type="radio"]')) {
      calcCast();
    }
  });
});

}catch(e){console.error("Script de la fiche recommandations/remboursement-psychologue-monsoutienpsy",e);}})();