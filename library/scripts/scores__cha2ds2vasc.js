(function(){try{

  
window.__dmReady( () => {
  const textChads = document.getElementById('chadsText');
  const scoreChads = document.getElementById('chadsScore');
  const container = document.getElementById('score-cha2ds2vasc');

  const age75 = document.getElementById('check-age75');
  const age65 = document.getElementById('check-age65');

  const calcChads = () => {
    const checkboxFemme = document.getElementById('check-femme');
    const elemsChecked = container.querySelectorAll('input[type="checkbox"]:checked');

    let score = 0;
    elemsChecked.forEach(elem => {
      score += parseInt(elem.value, 10) || 0;
    });

    scoreChads.textContent = score;

    const isFemme = checkboxFemme && checkboxFemme.checked;

    if (score === 0 || (score === 1 && isFemme)) {
      textChads.innerHTML = 'Risque d’AVC faible<br>Pas d’antithrombotique';
    } else if ((score === 1 && !isFemme) || (score === 2 && isFemme)) {
      textChads.innerHTML = 'Anticoagulation à considérer<br>Évaluer le risque hémorragique';
    } else {
      textChads.innerHTML = 'Anticoagulation recommandée<br>Évaluer le risque hémorragique';
    }
  };

  container.addEventListener('change', event => {
    const target = event.target;
    if (target.matches('input[type="checkbox"]')) {
      
      if (target === age75 && age75.checked) {
        age65.checked = false;
      } else if (target === age65 && age65.checked) {
        age75.checked = false;
      }

      calcChads();
    }
  });
})

}catch(e){console.error("Script de la fiche scores/cha2ds2vasc",e);}})();