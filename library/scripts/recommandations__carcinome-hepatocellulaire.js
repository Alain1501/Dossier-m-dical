(function(){try{

window.__dmReady( () => {
  const scoreChild = document.getElementById('childScore');
  const textChild = document.getElementById('childText');
  const container = document.getElementById('score-child');
  const calcChild = () => {
    const elemsChecked = container.querySelectorAll('input[type="radio"]:checked');
    if (elemsChecked.length < 5) {
      scoreChild.textContent = '-';
      textChild.textContent = 'Veuillez répondre à toutes les questions';
      return;
    }
    let score = 0;
    elemsChecked.forEach(elem => {
      score += parseInt(elem.value, 10) || 0;
    });
    scoreChild.textContent = score;
    if (score <= 6) {
      textChild.textContent = 'Child A';
    } else if (score <= 9) {
      textChild.textContent = 'Child B';
    } else {
      textChild.textContent = 'Child C';
    }
  };
  container.addEventListener('change', event => {
    if (event.target.matches('input[type="radio"]')) {
      calcChild();
    }
  });
});

}catch(e){console.error("Script de la fiche recommandations/carcinome-hepatocellulaire",e);}})();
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

}catch(e){console.error("Script de la fiche recommandations/carcinome-hepatocellulaire",e);}})();
(function(){try{

  window.addEventListener('DOMContentLoaded', () => {
    const scoreFib4 = document.getElementById('fib4Score')
    const textFib4 = document.getElementById('fib4Text')
    const inputs = [...document.querySelectorAll('#score-fib4 input[type="number"]')]
    const [ageElem, plaqElem, asatElem, alatElem] = inputs
    const calcFib4 = () => {
      const age = Number(ageElem.value)
      const plaq = Number(plaqElem.value)
      const asat = Number(asatElem.value)
      const alat = Number(alatElem.value)
      const allInputsValid = [age, plaq, asat, alat].every(value => value > 0)
      if (!allInputsValid) {
        scoreFib4.textContent = '0'
        textFib4.textContent = 'Veuillez compléter les informations clinico-biologiques'
        return
    }
    const score = (age * asat) / (plaq * Math.sqrt(alat))
    const fibrosisLikely = age < 65 ? score >= 1.3 : score >= 2
    scoreFib4.textContent = score.toPrecision(4)
    if (fibrosisLikely) {
      textFib4.innerHTML = '<strong>Fibrose hépatique probable</strong><br>Prescrire pour le laboratoire:<br>Fibromètre®, Fibrotest® ou ELF®'
    } else {
      textFib4.textContent = 'Pas de fibrose hépatique'
    }
  }
  inputs.forEach(input => {
    input.addEventListener('input', calcFib4)
  })
  calcFib4()
})

}catch(e){console.error("Script de la fiche recommandations/carcinome-hepatocellulaire",e);}})();