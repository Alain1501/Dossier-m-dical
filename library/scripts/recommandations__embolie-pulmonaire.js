(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const wellsPanel = document.getElementById('wells-ep-tab');
  const genevePanel = document.getElementById('geneve-ep-tab');
  const scoreElem = document.getElementById('wellsEpScore');
  const textElem = document.getElementById('wellsEpText');
  const scoreGeneve = document.getElementById('geneveEpScore');
  const textGeneve = document.getElementById('geneveEpText');
  const copyWellsBtn = document.getElementById('copyWellsBtn');
  const copyGeneveBtn = document.getElementById('copyGeneveBtn');
  const panels = document.querySelectorAll('.nav-tabs .nav-link');
  const textFaible = '<strong>Probabilité clinique faible</strong><br>Infirmer avec la règle PERC<br>ou D-dimères aux Urgences';
  const textModeree = '<strong>Probabilité clinique intermédiaire</strong><br>Anticoagulation et D-dimères aux Urgences';
  const textElevee = '<strong>Probabilité clinique forte</strong><br>Anticoagulation et angioscanner aux Urgences';
  const getCheckedCriteria = panel => {
    return Array.from(panel.querySelectorAll('input[type="checkbox"]:checked'))
      .map(checkbox => {
        const label = panel.querySelector('label[for="' + checkbox.id + '"]');
        return label ? label.textContent.trim() : checkbox.id;
      });
  };
  const getScore = panel => {
    return Array.from(panel.querySelectorAll('input[type="checkbox"]:checked'))
      .reduce((sum, checkbox) => sum + (Number(checkbox.value) || 0), 0);
  };
const getInterpretation = (score, type) => {
  let interpretation = textFaible;
  if (type === 'wells') {
    if (score > 6) {
      interpretation = textElevee;
    } else if (score >= 2) {
      interpretation = textModeree;
    }
  } else {
    if (score >= 11) {
      interpretation = textElevee;
    } else if (score >= 4) {
      interpretation = textModeree;
    }
    const epProbability = score >= 3
      ? 'EP probable'
      : 'EP peu probable';
    interpretation += '<br><br><strong>' + epProbability + '</strong> (Genève simplifié)';
  }
  return interpretation;
};
  const calculateScores = () => {
    const wellsScore = getScore(wellsPanel);
    const geneveScore = getScore(genevePanel);
    scoreElem.textContent = wellsScore;
    textElem.innerHTML = getInterpretation(wellsScore, 'wells');
    scoreGeneve.textContent = geneveScore;
    textGeneve.innerHTML = getInterpretation(geneveScore, 'geneve');
  };
  const copyAssessment = async (panel, scoreElement, textElement, type) => {
    const score = scoreElement.textContent.trim();
    const criteria = getCheckedCriteria(panel);
    const interpretation = textElement.innerText.trim();
    const title = type === 'wells'
      ? 'Score de Wells pour l’embolie pulmonaire'
      : 'Score révisé de Genève pour l’embolie pulmonaire';
    const result = [
      title,
      'Score : ' + score,
      '',
      'Critères retenus :',
      ...(criteria.length ? criteria.map(criterion => '- ' + criterion) : ['- Aucun']),
      '',
      'Interprétation :',
      interpretation
    ].join('\n');
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(result);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = result;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        const copied = document.execCommand('copy');
        textarea.remove();
        if (!copied) {
          throw new Error('Copie impossible');
        }
      }
      const button = type === 'wells' ? copyWellsBtn : copyGeneveBtn;
      const originalText = button.textContent.trim();
      button.textContent = 'Bilan copié !';
      window.setTimeout(() => {
        button.textContent = originalText;
      }, 2000);
    } catch (error) {
      console.error('Erreur lors de la copie du bilan :', error);
    }
  };
  document.querySelectorAll('#score-clinique-ep input[type="checkbox"]')
    .forEach(checkbox => {
      checkbox.addEventListener('change', calculateScores);
    });
  copyWellsBtn.addEventListener('click', () => {
    copyAssessment(wellsPanel, scoreElem, textElem, 'wells');
  });
  copyGeneveBtn.addEventListener('click', () => {
    copyAssessment(genevePanel, scoreGeneve, textGeneve, 'geneve');
  });
  panels.forEach(panel => {
    panel.addEventListener('click', () => {
      document.querySelectorAll('#score-clinique-ep input[type="checkbox"]')
        .forEach(checkbox => {
          checkbox.checked = false;
        });
      calculateScores();
    });
  });
  calculateScores();
});

}catch(e){console.error("Script de la fiche recommandations/embolie-pulmonaire",e);}})();
(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scoreHerdoo2 = document.getElementById('herdoo2Score');
  const textHerdoo2 = document.getElementById('herdoo2Text');
  const container = document.getElementById('score-herdoo2');
  const calcHerdoo2 = () => {
    let score = 0;
    const herdoo2ElemsChecked = container.querySelectorAll('input[type="checkbox"]:checked');
    herdoo2ElemsChecked.forEach(herdoo2ElemChecked => score += parseInt(herdoo2ElemChecked.value, 10) || 0);
    scoreHerdoo2.textContent = score;
    if (score <= 1) {
      textHerdoo2.innerHTML = 'Risque de récidive <strong>faible</strong>';
    } else {
      textHerdoo2.innerHTML = 'Risque de récidive <strong>non faible</strong>';
    }
  };
  container.addEventListener('change', calcHerdoo2);
});

}catch(e){console.error("Script de la fiche recommandations/embolie-pulmonaire",e);}})();
(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scoreVteBleed = document.getElementById('vtebleedScore');
  const textVteBleed = document.getElementById('vtebleedText');
  const vteBleedInputs = document.querySelectorAll('#score-vte-bleed input');
  const calcVteBleed = () => {
    let score = 0;
    vteBleedInputs.forEach(input => {
      if (input.checked) {
        score += parseInt(input.value, 10) || 0;
      }
    });
    scoreVteBleed.textContent = score;
    if (score >= 2) {
      textVteBleed.innerHTML = 'Risque hémorragique <strong>élevé</strong>';
    } else {
      textVteBleed.innerHTML = 'Risque hémorragique <strong>faible</strong>';
    }
  };
  vteBleedInputs.forEach(input => input.addEventListener('change', calcVteBleed));
})

}catch(e){console.error("Script de la fiche recommandations/embolie-pulmonaire",e);}})();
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

}catch(e){console.error("Script de la fiche recommandations/embolie-pulmonaire",e);}})();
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

}catch(e){console.error("Script de la fiche recommandations/embolie-pulmonaire",e);}})();