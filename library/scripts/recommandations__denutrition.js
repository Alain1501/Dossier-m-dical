(function(){try{

  // Outil de calcul de la variation de poids by djibe
  window.__dmReady( () => {
    const initial = document.getElementById('poids-initial')
    const final = document.getElementById('poids-actuel')
    const variation = document.getElementById('variation');
    [initial, final].forEach(elem => elem.addEventListener('input', () => { calcWeightVar() }))
    const calcWeightVar = () => { if (initial.value > 0 && final.value > 0) { variation.value = parseFloat(((final.value - initial.value) / initial.value * 100)).toFixed(1) + ' %' }}
  })
}catch(e){console.error("Script de la fiche recommandations/denutrition",e);}})();
(function(){try{

  window.__dmReady( () => {
  $(function () {
    $('#harris-age, #harris-height, #harris-weight').on('input', () => {
      const age = $('#harris-age').val();
      const height = $('#harris-height').val();
      const weight = $('#harris-weight').val();
      if (age > 0 && height > 0 && weight > 0) {
        $('#harris-calc-female').val('Femme: ' + Math.round(655.0955 + (9.5634 * weight) + (1.8496 * height) - (4.6756 * age)));
        $('#harris-calc-male').val('Homme: ' + Math.round(66.4730 + (13.7516 * weight) + (5.0033 * height) - (6.7550 * age)));
      }
    })
  })
})

}catch(e){console.error("Script de la fiche recommandations/denutrition",e);}})();
(function(){try{

  window.__dmReady( () => {
  $(function () {
    $('[name="chumlea-radio"], #chumlea-age, #chumlea-jambe').on('input', () => {
      let age = $('#chumlea-age').val();
      let jambe = $('#chumlea-jambe').val();
      if (age > 0 && jambe > 0) {
        if ($('#chumlea-female').is(':checked')) {
          $('#chumlea-calc').val(Math.round(84.88 - (0.24 * age) + (1.83 * jambe)))
        } else if ($('#chumlea-male').is(':checked')){
          $('#chumlea-calc').val(Math.round(64.19 - (0.04 * age) + (2.03 * jambe)))
        }
      }
    })
  })
})

}catch(e){console.error("Script de la fiche recommandations/denutrition",e);}})();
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

}catch(e){console.error("Script de la fiche recommandations/denutrition",e);}})();