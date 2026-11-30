(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scorePageb = document.getElementById('pagebScore');
  const textPageb = document.getElementById('pagebText');
  const container = document.getElementById('score-pageb');
  const calcPageb = () => {
    const elemsChecked = container.querySelectorAll('input[type="radio"]:checked');
    if (elemsChecked.length !== 3) {
      scorePageb.textContent = '';
      textPageb.textContent = 'Veuillez répondre à toutes les questions';
      return;
    }
    let score = 0;
    elemsChecked.forEach(elemChecked => score += parseInt(elemChecked.value, 10) || 0);
    scorePageb.textContent = score;
    if (score <= 9) {
      textPageb.textContent = 'Risque de CHC quasi nul (à 5 ans)';
    } else if (score <= 17) {
      textPageb.textContent = 'Risque de CHC intermédiaire (3 % à 5 ans)';
    } else {
      textPageb.textContent = 'Risque de CHC élevé (17 % à 5 ans)';
    }
  };
  container.addEventListener('change', (event) => {
    if (event.target.matches('input[type="radio"]')) {
      calcPageb();
    }
  });
})

}catch(e){console.error("Script de la fiche recommandations/hepatite-b",e);}})();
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

}catch(e){console.error("Script de la fiche recommandations/hepatite-b",e);}})();