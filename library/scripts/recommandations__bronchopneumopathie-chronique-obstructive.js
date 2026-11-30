(function(){try{

  // Depistage BPCO GOLD 2014 by djibe
  window.__dmReady( event => {
    const scoreDepBPCO = document.getElementById('depistageBPCOScore')
    const textDepBPCO = document.getElementById('depistageBpcoText')
    const depBPCOEls = document.querySelectorAll('#depistage-bpco-gold input[type=\"radio\"]')
    depBPCOEls.forEach((depBPCOEl) => { depBPCOEl.addEventListener('click', () => {
      depBpcoGold()
    }) })
    const depBpcoGold = () => {
      let score = 0
      const depBPCOElsChecked = document.querySelectorAll('#depistage-bpco-gold input[type=\"radio\"]:checked')
      const fumeur = document.getElementById('depBpco-51')
      depBPCOElsChecked.forEach(depBPCOElChecked => {
        score += parseInt(depBPCOElChecked.value, 10)
        if (depBPCOElsChecked.length === 5) {
          scoreDepBPCO.innerHTML = score
          if (score >= 3) {
            textDepBPCO.innerHTML = 'Il est important de réaliser une mesure de votre souffle'
          } else if (score === 2) {
            textDepBPCO.innerHTML = 'Il est important de parler de votre souffle à votre médecin'
          } else if (fumeur.checked) {
            textDepBPCO.innerHTML = 'Vous ne présentez pas de signe de BPCO mais il est important de stopper le tabac pour votre santé. Parlez-en à votre médecin'
          } else {
            textDepBPCO.innerHTML = 'Vous ne présentez pas de signe de BPCO'
          }
        }
      })
    }
  })
}catch(e){console.error("Script de la fiche recommandations/bronchopneumopathie-chronique-obstructive",e);}})();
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

}catch(e){console.error("Script de la fiche recommandations/bronchopneumopathie-chronique-obstructive",e);}})();
(function(){try{

  // Score COPD Assessment Test by djibe from GSK
  window.__dmReady( event => {
    const scoreCAT = document.getElementById('catScore')
    const textCAT = document.getElementById('catText')
    const goldb = "<p>Groupe <strong>GOLD B</strong> si &lt; 2 exacerbations sans hospitalisation, sinon <strong>GOLD D</strong></p><p>Intensifier le traitement bronchodilatateur</p>"
    scoreCAT.innerHTML = 24
    textCAT.innerHTML = goldb
    $(function () {
      $('.slider-default').on('change', function() {
        sum = 0
        $('.slider-default').each(function(){
          sum += parseFloat(this.value);
        })
        scoreCAT.innerHTML = sum
        if (sum < 10) {
          catText.innerHTML = "<p>Groupe <strong>GOLD A</strong> si &lt; 2 exacerbations sans hospitalisation, sinon <strong>GOLD C</strong></p><p>Dyspnée contrôlée</p>"
            return;
        }
        return catText.innerHTML = goldb
      })
  })
})
}catch(e){console.error("Script de la fiche recommandations/bronchopneumopathie-chronique-obstructive",e);}})();
(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scorephq4 = document.getElementById('phq4Score');
  const textphq4 = document.getElementById('phq4Text');
  const container = document.getElementById('score-phq4');
  const calcphq4 = () => {
    const checkedElems = container.querySelectorAll('input[type="radio"]:checked');
    if (checkedElems.length !== 4) return;
    let score = 0;
    let anxietyValue = 0;
    let depressionValue = 0;
    checkedElems.forEach(elem => {
      const val = parseInt(elem.value, 10) || 0;
      score += val;
      if (elem.name === 'radio-anxiety-1' || elem.name === 'radio-anxiety-2') {
        anxietyValue += val;
      } else if (elem.name === 'radio-depression-1' || elem.name === 'radio-depression-2') {
        depressionValue += val;
      }
    });
    let anxietyText = anxietyValue >= 3 ? '<br>Anxiété probable' : '';
    let depressionText = depressionValue >= 3 ? '<br>Dépression probable' : '';
    scorephq4.textContent = score;
    let severityText = '';
    if (score <= 2) {
      severityText = 'Pas de détresse psychologique';
      anxietyText = '';
      depressionText = '';
    } else if (score <= 5) {
      severityText = 'Détresse psychologique légère';
    } else if (score <= 8) {
      severityText = '<strong>Détresse psychologique modérée</strong>';
    } else {
      severityText = '<strong>Détresse psychologique grave</strong>';
    }
    textphq4.innerHTML = severityText + anxietyText + depressionText;
  };
  container.addEventListener('change', event => {
    if (event.target.matches('input[type="radio"]')) {
      calcphq4();
    }
  });
})

}catch(e){console.error("Script de la fiche recommandations/bronchopneumopathie-chronique-obstructive",e);}})();