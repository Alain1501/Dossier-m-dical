(function(){try{

const chartOptions1 = {
  series: [{
    name: 'Moyenne',
    data: [30, 27.5, 29.7, 28.5, 29.4, 29.4, 26.9, 25.4, 24, 25.5]
  }],
  chart: { type: 'line', height: 280 },
  markers: { size: 0 },
  stroke: { colors: ['#4150f5'], curve: 'smooth', width: 4 },
  title: { text: 'Prévalence du tabagisme quotidien parmi les 18-75 ans' },
  xaxis: { categories: [2000, 2005, 2010, 2014, 2015, 2016, 2017, 2018, 2019, 2020] },
  yaxis: [
    {
      title: { text: 'Prévalence (%)'},
      labels: { style: { colors: '#757575' }},
      decimalsInFloat: 1,
      tickAmount: 4,
      min: 0
    }
  ],
  tooltip: { y: [{ formatter: function(value) { return `${value} %` }}] },
}

}catch(e){console.error("Script de la fiche recommandations/arret-tabac",e);}})();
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

}catch(e){console.error("Script de la fiche recommandations/arret-tabac",e);}})();
(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('score-fager6');
  const scoreElement = document.getElementById('fager6Score');
  const textElement = document.getElementById('fager6Text');
  const calcFager6 = () => {
    const checkedElems = container.querySelectorAll('input[type="radio"]:checked');
      if (checkedElems.length === 6) {
        let score = 0;
        checkedElems.forEach(elem => score += parseInt(elem.value, 10));
        scoreElement.textContent = score;
        if (score <= 2) {
            textElement.textContent = 'Pas de dépendance';
        } else if (score <= 4) {
            textElement.textContent = 'Dépendance faible';
        } else if (score <= 6) {
            textElement.textContent = 'Dépendance moyenne';
        } else {
            textElement.textContent = 'Dépendance forte ou très forte';
        }
      }
    };
    container.addEventListener('change', (event) => {
        if (event.target.type === 'radio') { calcFager6() }
    });
});

}catch(e){console.error("Script de la fiche recommandations/arret-tabac",e);}})();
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

}catch(e){console.error("Script de la fiche recommandations/arret-tabac",e);}})();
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

}catch(e){console.error("Script de la fiche recommandations/arret-tabac",e);}})();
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

}catch(e){console.error("Script de la fiche recommandations/arret-tabac",e);}})();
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
}catch(e){console.error("Script de la fiche recommandations/arret-tabac",e);}})();
(function(){try{

window.__dmReady( () => {
  const scorePREVALENT = document.getElementById('prevalentScore');
  const textPREVALENT = document.getElementById('prevalentText');
  const radios = document.querySelectorAll('#score-prevalent input[type="radio"]');
  radios.forEach(elem => {
    elem.addEventListener('click', calcPrevalent);
  });
  const prevalenceData = {
    4: 11.9, 5: 14.5, 6: 17.5, 7: 19.3, 8: 23.5,
    9: 25.9, 10: 24.3, 11: 25.1, 12: 31.1
  };
  const findPrevalence = (score) => {
    if (score <= 3) return 7;
    if (score >= 13) return 40.6;
    return prevalenceData[score];
  };
  function calcPrevalent() {
    const elemsChecked = document.querySelectorAll('#score-prevalent input[type="radio"]:checked');
    if (elemsChecked.length < 3) {
      textPREVALENT.innerHTML = "Veuillez répondre à toutes les questions";
      return;
    }
    let score = 0;
    elemsChecked.forEach(elemChecked => {
      score += parseInt(elemChecked.value, 10);
    });
    scorePREVALENT.innerHTML = score;
    const explainPrevalent = '<span class="d-block text-muted mt-2">Risque d’AOMI de ' + findPrevalence(score) + '%</span>';
    if (score <= 7) {
      textPREVALENT.innerHTML = 'Pas de dépistage de l’AOMI sauf comorbidités' + explainPrevalent;
    } else {
      textPREVALENT.innerHTML = 'Adresser à l’angiologue pour la mesure de l’IPS' + explainPrevalent;
    }
  }
});

}catch(e){console.error("Script de la fiche recommandations/arret-tabac",e);}})();