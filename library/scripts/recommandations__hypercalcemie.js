(function(){try{

  // Outil de calcul de la calcémie corrigée by djibe
  window.__dmReady( () => {
    const calcemia = document.getElementById('input-calcemia')
    const albumine = document.getElementById('input-albumine')
    const corrected = document.getElementById('input-corrected');
    [calcemia, albumine].forEach(elem => elem.addEventListener('input', () => { calcCorrected() }))
    const calcCorrected = () => {
    if (calcemia.value > 0 && albumine.value > 0) {
      let calc = (0.025 * (40 - parseFloat(albumine.value)) + parseFloat(calcemia.value)).toFixed(2);
      corrected.value = calc + ' mmol/L';

      if (calc < 2.2 || calc > 2.6) {
        corrected.classList.add('text-danger');
      } else {
        corrected.classList.remove('text-danger');
      }
    }
    }
  })
}catch(e){console.error("Script de la fiche recommandations/hypercalcemie",e);}})();