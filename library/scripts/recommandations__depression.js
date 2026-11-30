(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scorephq2 = document.getElementById('phq2Score');
  const textphq2 = document.getElementById('phq2Text');
  const radios = document.querySelectorAll('#score-phq2 input[type="radio"]');
  const calcphq2 = () => {
    const checkedElems = document.querySelectorAll('#score-phq2 input[type="radio"]:checked');
    if (checkedElems.length === 2) {
      const score = Array.from(checkedElems).reduce(
        (acc, elem) => acc + parseInt(elem.value, 10),
        0
      );
      scorephq2.textContent = score;
      textphq2.textContent = score < 3
        ? "Absence de dépression"
        : "Épisode dépressif majeur probable";
    }
  };
  radios.forEach((elem) => elem.addEventListener('change', calcphq2));
})

}catch(e){console.error("Script de la fiche recommandations/depression",e);}})();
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

}catch(e){console.error("Script de la fiche recommandations/depression",e);}})();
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

}catch(e){console.error("Script de la fiche recommandations/depression",e);}})();
(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scoregad2 = document.getElementById('gad2Score');
  const textgad2 = document.getElementById('gad2Text');
  const container = document.getElementById('score-gad2');
  const calcgad2 = () => {
    const checkedElems = container.querySelectorAll('input[type="radio"]:checked');
    if (checkedElems.length === 2) {
      let score = 0;
      checkedElems.forEach(checkedElem => score += parseInt(checkedElem.value, 10) || 0 );
      scoregad2.textContent = score;
      if (score <= 2) {
        textgad2.textContent = 'Absence de TAG';
      } else {
        textgad2.textContent = 'Trouble anxieux généralisé très probable';
      }
    }
  };
  container.addEventListener('change', calcgad2);
});

}catch(e){console.error("Script de la fiche recommandations/depression",e);}})();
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

}catch(e){console.error("Script de la fiche recommandations/depression",e);}})();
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

}catch(e){console.error("Script de la fiche recommandations/depression",e);}})();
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

}catch(e){console.error("Script de la fiche recommandations/depression",e);}})();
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

}catch(e){console.error("Script de la fiche recommandations/depression",e);}})();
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

}catch(e){console.error("Script de la fiche recommandations/depression",e);}})();