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

}catch(e){console.error("Script de la fiche recommandations/bilan-prevention",e);}})();
(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scoreFagerstromShort = document.getElementById('fagerstromShortScore');
  const textFagerstrom = document.getElementById('fagerstromShortText');
  const radioInputs = document.querySelectorAll('#score-fagerstrom-short input[type="radio"]');
  const calcFagerstromShort = () => {
    const elemsChecked = document.querySelectorAll('#score-fagerstrom-short input[type="radio"]:checked');
    if (elemsChecked.length < 2) return;
    let score = 0;
    elemsChecked.forEach(elemChecked => {
      score += parseInt(elemChecked.value, 10) || 0;
    });
    scoreFagerstromShort.textContent = score;
    if (score <= 1) {
      textFagerstrom.textContent = 'Pas de dépendance';
    } else if (score <= 3) {
      textFagerstrom.textContent = 'Dépendance modérée';
    } else {
      textFagerstrom.textContent = 'Dépendance forte';
    }
  };
  const container = document.getElementById('score-fagerstrom-short');
  if (container) {
    container.addEventListener('change', calcFagerstromShort);
  } else {
    radioInputs.forEach(elem => elem.addEventListener('change', calcFagerstromShort));
  }
});

}catch(e){console.error("Script de la fiche recommandations/bilan-prevention",e);}})();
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

}catch(e){console.error("Script de la fiche recommandations/bilan-prevention",e);}})();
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

}catch(e){console.error("Script de la fiche recommandations/bilan-prevention",e);}})();
(function(){try{

window.__dmReady( event => {
  const scoreAdrs = document.getElementById('adrsScore');
  const textAdrs = document.getElementById('adrsText');
  const radios = document.querySelectorAll('#score-adrs input[type="radio"]');
  radios.forEach((elem) => {
    elem.addEventListener('click', () => calcAdrs() )
  });
  const calcAdrs = () => {
    let score = 0;
    const elemsChecked = document.querySelectorAll('#score-adrs input[type="radio"]:checked');
    elemsChecked.forEach(elemChecked => {
      score += parseInt(elemChecked.value, 10);
    });
    if (elemsChecked.length === 10) {
      scoreAdrs.innerHTML = score;
      if (score <= 3) {
        textAdrs.innerHTML = 'Absence de souffrance psychologique';
      } else if (score >= 4 && score < 7) {
        textAdrs.innerHTML = 'État de souffrance psychologique';
      } else if (score >= 7) {
        textAdrs.innerHTML = 'État de dépression';
      }
    }
  };
});

}catch(e){console.error("Script de la fiche recommandations/bilan-prevention",e);}})();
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

}catch(e){console.error("Script de la fiche recommandations/bilan-prevention",e);}})();
(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scoregds15 = document.getElementById('gds15Score');
  const textgds15 = document.getElementById('gds15Text');
  const container = document.getElementById('score-gds15');
  const TOTAL_QUESTIONS = 15;
  const calcgds15 = () => {
    const elemsChecked = container.querySelectorAll('input[type="radio"]:checked');
    if (elemsChecked.length === TOTAL_QUESTIONS) {
      let score = 0;
      elemsChecked.forEach(elemChecked => score += parseInt(elemChecked.value, 10) || 0);
      scoregds15.textContent = score;
      if (score <= 3) {
        textgds15.textContent = 'Humeur normale';
      } else if (score <= 10) {
        textgds15.textContent = 'Dépression légère';
      } else {
        textgds15.textContent = 'Dépression sévère';
      }
    }
  };
  container.addEventListener('change', calcgds15);
});

}catch(e){console.error("Script de la fiche recommandations/bilan-prevention",e);}})();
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

}catch(e){console.error("Script de la fiche recommandations/bilan-prevention",e);}})();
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
}catch(e){console.error("Script de la fiche recommandations/bilan-prevention",e);}})();
(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scoregrio = document.getElementById('grioScore');
  const textgrio = document.getElementById('grioText');
  const container = document.getElementById('score-grio');
  const baseText = 'Apports couverts si:<br><br>- 10-18 ans ou ménopause ou homme +65 ans: 15 pts<br>- Grossesse: 12 pts<br>- Autres adultes: 10 pts';
  const calcgrio = () => {
    const checkedElems = container.querySelectorAll('input[type="radio"]:checked');
    if (checkedElems.length === 0) return;
    let score = 0;
    checkedElems.forEach(checkedElem => {
      score += parseInt(checkedElem.value, 10) || 0;
    });
    scoregrio.textContent = score;
    let extraText = '';
    if (score < 10) {
      extraText = ' <br><p>Score &lt; 10: risque de carence chez l’adolescente<br>ou la femme ménopausée.</p>';
    }
    textgrio.innerHTML = baseText + extraText;
  };
  container.addEventListener('change', event => {
    if (event.target.matches('input[type="radio"]')) {
      calcgrio();
    }
  });
})

}catch(e){console.error("Script de la fiche recommandations/bilan-prevention",e);}})();
(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scoreScoff = document.getElementById('scoffScore');
  const textScoff = document.getElementById('scoffText');
  const scoffInputs = document.querySelectorAll('#score-scoff input[type="radio"]');
  const calcScoff = () => {
    const scoffElemsChecked = document.querySelectorAll('#score-scoff input[type="radio"]:checked');
    if (scoffElemsChecked.length < 5) {
      return;
    }
    const score = Array.from(scoffElemsChecked).reduce(
      (sum, elem) => sum + parseInt(elem.value, 10),
      0
    );
    scoreScoff.textContent = score;
    textScoff.textContent = score >= 2 ? 'TCA possible' : 'Pas de TCA';
  };
  scoffInputs.forEach(input => input.addEventListener('change', calcScoff));
})

}catch(e){console.error("Script de la fiche recommandations/bilan-prevention",e);}})();