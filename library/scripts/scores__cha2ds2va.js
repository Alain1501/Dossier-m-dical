(function(){try{

window.__dmReady( () => {
  const textChads = document.getElementById('chadsText');
  const scoreChads = document.getElementById('chadsScore');
  const container = document.getElementById('score-cha2ds2va');
  const checkAge75 = document.getElementById('check-age75');
  const checkAge65 = document.getElementById('check-age65');
  const calcChads = () => {
    const elemsChecked = container.querySelectorAll('input[type="checkbox"]:checked');
    let score = 0;
    elemsChecked.forEach(elem => {
      score += parseInt(elem.value, 10) || 0;
    });
    scoreChads.textContent = score;
    if (score > 1) {
      textChads.innerHTML = 'Anticoagulation recommandée<br>(Évaluer le risque hémorragique)';
    } else if (score === 1) {
      textChads.innerHTML = 'Anticoagulation à considérer<br>Évaluer le risque hémorragique';
    } else {
      textChads.innerHTML = 'Risque d’AVC faible<br>Pas d’anticoagulation';
    }
  };
  container.addEventListener('change', event => {
    const target = event.target;
    if (target.matches('input[type="checkbox"]')) {
      if (target === checkAge75 && checkAge75.checked) {
        checkAge65.checked = false;
      } else if (target === checkAge65 && checkAge65.checked) {
        checkAge75.checked = false;
      }
      calcChads();
    }
  });
})

}catch(e){console.error("Script de la fiche scores/cha2ds2va",e);}})();