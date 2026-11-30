(function(){try{
 
window.addEventListener('DOMContentLoaded', () => {
  const scoreElem = document.getElementById('wellsScore');
  const textElem = document.getElementById('wellsText');
  const scoreConstans = document.getElementById('constansScore');
  const textConstans = document.getElementById('constansText');
  const scoreLeft = document.getElementById('leftScore');
  const textLeft = document.getElementById('leftText');
  const checkboxes = document.querySelectorAll('#score-clinique-tvp input[type="checkbox"]');
  const panels = document.querySelectorAll('.nav-tabs .nav-link');
  const copyTvpBtn = document.createElement('button');
  const textDefault = '<strong>Probabilité faible</strong><br>Doser les D-dimères';
  const textFort = '<strong>Probabilité forte</strong><br>Écho-doppler veineux<br>Anticoagulation immédiate';
  const textIntermediaire = '<strong>Probabilité intermédiaire</strong><br>Doser les D-dimères';
  const reset = () => {
     checkboxes.forEach(checkbox => {
        checkbox.checked = false;
      });
      scoreElem.textContent = 0;
      textElem.innerHTML = textDefault;
      scoreConstans.textContent = 0;
      textConstans.innerHTML = textDefault;
      scoreLeft.textContent = 0;
      textLeft.innerHTML = textDefault;
    };
    const calculateScore = (prefix) => {
      const checkedElems = document.querySelectorAll(
        '#score-clinique-tvp input[type="checkbox"][id^="' + prefix + '"]:checked'
      );
      return Array.from(checkedElems).reduce(
        (sum, elem) => sum + (parseInt(elem.value, 10) || 0),
        0
      );
    };
const calculateScores = () => {
  const wellsTotal = calculateScore('wells');
  scoreElem.textContent = wellsTotal;
  textElem.innerHTML = wellsTotal >= 2 ? textFort : textDefault;
  const constansTotal = calculateScore('constans');
    scoreConstans.textContent = constansTotal;
      if (constansTotal >= 3) {
        textConstans.innerHTML = textFort;
      } else if (constansTotal >= 1) {
        textConstans.innerHTML = textIntermediaire;
      } else {
        textConstans.innerHTML = textDefault;
      }
      const leftTotal = calculateScore('left');
      scoreLeft.textContent = leftTotal;
      textLeft.innerHTML = leftTotal >= 1 ? textFort : textDefault;
    };
  const copyResults = async () => {
    const activePanel = document.querySelector('#score-clinique-tvp .tab-pane.active');
    if (!activePanel) return;
    const scoreTitle = activePanel.querySelector('.score-output-title').textContent.trim();
    const score = activePanel.querySelector('.score-output').textContent.trim();
    const interpretation = activePanel.querySelector('.lead').innerText.trim();
    const selectedCriteria = Array.from(
      activePanel.querySelectorAll('input[type="checkbox"]:checked')
    ).map(checkbox => checkbox.labels[0].textContent.trim());
    const results = [
      scoreTitle + ' : ' + score,
      'Interprétation : ' + interpretation,
      'Critères retenus : ' + (selectedCriteria.join(', ') || 'Aucun')
    ].join('\n');
    const button = activePanel.querySelector('#copyTvpBtn') ||
      document.activeElement;
    try {
      await navigator.clipboard.writeText(results);
      if (button) button.textContent = 'Bilan copié !';
    } catch (error) {
      const textarea = document.createElement('textarea');
      textarea.value = results;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        const copied = document.execCommand('copy');
        if (button) {
          button.textContent = copied ? 'Bilan copié !' : 'Copie impossible';
        }
      } finally {
        textarea.remove();
      }
    }
    window.setTimeout(() => {
      if (button) button.textContent = 'Copier le bilan';
    }, 2000);
  };
  document.querySelectorAll('#score-clinique-tvp .alert.bg-light').forEach((alert, index) => {
      const copyTvpBtn = document.createElement('button');
      copyTvpBtn.type = 'button';
      copyTvpBtn.id = 'copyTvpBtn' + index;
      copyTvpBtn.className = 'btn btn-outline-primary m-3';
      copyTvpBtn.textContent = 'Copier le bilan';
      alert.append(copyTvpBtn);
      copyTvpBtn.addEventListener('click', copyResults);
    });
    checkboxes.forEach(checkbox => {
      checkbox.addEventListener('change', calculateScores);
    });
    panels.forEach(panel => {
      panel.addEventListener('click', reset);
    });
    copyTvpBtn.addEventListener('click', copyResults);
  });

}catch(e){console.error("Script de la fiche recommandations/thrombose-veineuse-profonde",e);}})();
(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scoreRiete = document.getElementById('rieteScore');
  const textRiete = document.getElementById('rieteText');
  const container = document.getElementById('score-riete');
  const calcRiete = () => {
    const rieteElemsChecked = container.querySelectorAll('input[type="checkbox"]:checked');
    let score = 0;
    rieteElemsChecked.forEach(rieteElemChecked => score += parseInt(rieteElemChecked.value, 10) || 0);
    scoreRiete.textContent = score;
    let text = '';
    if (score === 0) {
      text = 'Risque hémorragique <strong>faible</strong>';
    } else if (score <= 4) {
      text = 'Risque hémorragique <strong>intermédiaire</strong>';
    } else {
      text = 'Risque hémorragique <strong>élevé</strong><br>Hospitalisation si TVP/EP';
    }
    textRiete.innerHTML = text;
  };
  container.addEventListener('change', event => {
    if (event.target.matches('input[type="checkbox"]')) {
      calcRiete();
    }
  });
})

}catch(e){console.error("Script de la fiche recommandations/thrombose-veineuse-profonde",e);}})();