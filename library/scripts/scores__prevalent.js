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

}catch(e){console.error("Script de la fiche scores/prevalent",e);}})();