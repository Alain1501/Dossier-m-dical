(function(){try{

window.__dmReady( function() {
$(function () {
  const Slider = $('#age');
  const Input = $('#ageInput');
  const min = 50;
  const max = 90;
  const decisionElem = $('#decision-frax');
  Slider.ionRangeSlider({
    skin: "flat",
    min: min,
    max: max,
    extra_classes: 'flex-fill'
  });
  let sliderInstance = Slider.data('ionRangeSlider');
  Input.on('input', function() {
    let val = this.value;
    if (val < min) { val = min }
    else if (val > max) { val = max }
    sliderInstance.update({ from: val });
  });
  Slider.on('change', function() {
    let age = Slider.val();
    let str = '';
    switch (age) {
      case '50': str = 5; break;
      case '51': str = 5.2; break;
      case '52': str = 5.4; break;
      case '53': str = 5.6; break;
      case '54': str = 5.8; break;
      case '55': str = 6; break;
      case '56': str = 6.18; break;
      case '57': str = 6.36; break;
      case '58': str = 6.54; break;
      case '59': str = 6.72; break;
      case '60': str = 6.9; break;
      case '61': str = 7.38; break;
      case '62': str = 7.86; break;
      case '63': str = 8.34; break;
      case '64': str = 8.82; break;
      case '65': str = 9.3; break;
      case '66': str = 10.04; break;
      case '67': str = 10.78; break;
      case '68': str = 11.52; break;
      case '69': str = 12.26; break;
      case '70': str = 13; break;
      case '71': str = 14.2; break;
      case '72': str = 15.4; break;
      case '73': str = 16.6; break;
      case '74': str = 17.8; break;
      case '75': str = 19; break;
      case '76': str = 20.6; break;
      case '77': str = 22.2; break;
      case '78': str = 23.8; break;
      case '79': str = 25.4; break;
      case '80': str = 27; break;
      case '81': str = 28.6; break;
      case '82': str = 30.2; break;
      case '83': str = 31.8; break;
      case '84': str = 33.4; break;
      case '85': str = 35; break;
      case '86': str = 35.2; break;
      case '87': str = 35.4; break;
      case '88': str = 35.6; break;
      case '89': str = 35.8; break;
      case '90': str = 36; break;
    }
    str += ' %';
    return decisionElem.html(str);
  });
});
})

}catch(e){console.error("Script de la fiche recommandations/osteoporose",e);}})();
(function(){try{

window.__dmReady( function() {
  $('input[name="chip-traitement"]').on('click', function(){
  $('.card-osteoporose .collapse').collapse('hide');
  $(`#div-${this.id}`).collapse('show');
  });
})

}catch(e){console.error("Script de la fiche recommandations/osteoporose",e);}})();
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

}catch(e){console.error("Script de la fiche recommandations/osteoporose",e);}})();
(function(){try{

window.__dmReady( () => {
  const ageEl = document.getElementById('gfr-age');
  const creatinineEl = document.getElementById('gfr-creatinine');
  const gfrEl = document.getElementById('input-gfr');
  const container = document.getElementById('form-gfr');
  const calcGFR = () => {
    const unitEl = container.querySelector('input[name="gfr-unit"]:checked');
    const sexEl = container.querySelector('input[name="gfr-sex"]:checked');
    const ageVal = parseInt(ageEl.value, 10);
    let creatinineVal = parseFloat(creatinineEl.value);
    if (!unitEl || !sexEl || isNaN(ageVal) || isNaN(creatinineVal) || ageVal <= 0 || creatinineVal <= 0) {
      gfrEl.value = '';
      return;
    }
  const creatinine = unitEl.value === 'mol' ? creatinineVal / 88.4 : creatinineVal / 10; 
  let alpha, beta, kappa;
    if (sexEl.value === 'man') {
      alpha = -0.411;
      beta = 1.0;
      kappa = 0.9;
    } else {
      alpha = -0.329;
      beta = 1.018;
      kappa = 0.7;
    }
    const scrOverKappa = creatinine / kappa;
    const minPart = Math.pow(Math.min(scrOverKappa, 1), alpha);
    const maxPart = Math.pow(Math.max(scrOverKappa, 1), -1.209);
    const agePart = Math.pow(0.9938, ageVal);
    const gfr = 141 * minPart * maxPart * agePart * beta;
    gfrEl.value = Math.round(gfr);
  };
  container.addEventListener('input', calcGFR);
  container.addEventListener('change', calcGFR);
});

}catch(e){console.error("Script de la fiche recommandations/osteoporose",e);}})();