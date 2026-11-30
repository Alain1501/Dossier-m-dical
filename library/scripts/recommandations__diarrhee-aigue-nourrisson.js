(function(){try{

  // Outil de calcul de la variation de poids by djibe
  window.__dmReady( () => {
    const initial = document.getElementById('poids-initial')
    const final = document.getElementById('poids-actuel')
    const variation = document.getElementById('variation');
    [initial, final].forEach(elem => elem.addEventListener('input', () => { calcWeightVar() }))
    const calcWeightVar = () => { if (initial.value > 0 && final.value > 0) { variation.value = parseFloat(((final.value - initial.value) / initial.value * 100)).toFixed(1) + ' %' }}
  })
}catch(e){console.error("Script de la fiche recommandations/diarrhee-aigue-nourrisson",e);}})();