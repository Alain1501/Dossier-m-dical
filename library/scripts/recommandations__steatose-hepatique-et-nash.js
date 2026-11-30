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

}catch(e){console.error("Script de la fiche recommandations/steatose-hepatique-et-nash",e);}})();
(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scoreStopBang = document.getElementById('stopbangScore');
  const textStopBang = document.getElementById('stopbangText');
  const checkboxHomme = document.getElementById('stopbang7');
  const checkboxObesite = document.getElementById('stopbang5');
  const checkboxTourCou = document.getElementById('stopbang8');
  const messageTourCou = document.getElementById('message-tour-cou');
  const checkboxes = document.querySelectorAll('#score-stop-bang input[type="checkbox"]');
  const updateNeckMessage = () => {
    messageTourCou.textContent = checkboxHomme.checked ? '43' : '41';
  };
  const calculateStopBang = () => {
    const elemsChecked = document.querySelectorAll('#score-stop-bang input[type="checkbox"]:checked');
    let score = 0;
    let majeur = 0;    elemsChecked.forEach(elem => {
      score += parseInt(elem.value, 10) || 0;
      if (elem.classList.contains('stopbang-majeur')) {
        majeur += 1;
      }
    });
    scoreStopBang.textContent = score;
    const hasHighRiskFactors = checkboxHomme.checked || checkboxObesite.checked || checkboxTourCou.checked;
    if (score >= 5 || (majeur >= 2 && hasHighRiskFactors)) {
      textStopBang.innerHTML = '<strong>Risque élevé</strong> de SAOS';
    } else if (score >= 3) {
      textStopBang.innerHTML = '<strong>Risque moyen</strong> de SAOS';
    } else {
      textStopBang.innerHTML = '<strong>Faible risque</strong> de SAOS';
    }
  };
  checkboxes.forEach(checkbox => {
    checkbox.addEventListener('change', () => {
      updateNeckMessage();
      calculateStopBang();
    });
  });
  updateNeckMessage();
  calculateStopBang();
})

}catch(e){console.error("Script de la fiche recommandations/steatose-hepatique-et-nash",e);}})();
(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scoreSaosDiabete = document.getElementById('saosDiabeteScore');
  const textSaosDiabete = document.getElementById('saosDiabeteText');
  const container = document.getElementById('score-saos-diabete');
  const calcSaosDiabete = () => {
    const checkedElems = container.querySelectorAll('input[type="checkbox"]:checked');
    let score = 0;
    checkedElems.forEach(elem => score += parseInt(elem.value, 10) || 0);
    scoreSaosDiabete.textContent = score;
    if (score >= 3) {
      textSaosDiabete.textContent = 'Enregistrement du sommeil nécessaire';
    } else {
      textSaosDiabete.textContent = 'Pas de recherche de SAOS';
    }
  };
  container.addEventListener('change', event => {
    if (event.target.matches('input[type="checkbox"]')) {
      calcSaosDiabete();
    }
  });
})

}catch(e){console.error("Script de la fiche recommandations/steatose-hepatique-et-nash",e);}})();