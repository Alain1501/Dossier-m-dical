(function(){try{

  // Outil de calcul de la variation de hcg by djibe
  window.__dmReady( () => {
    const initial = document.getElementById('hcg-initial')
    const final = document.getElementById('hcg-actuel')
    const variation = document.getElementById('variation');
    [initial, final].forEach(elem => elem.addEventListener('input', () => { calchCGVar() }))
    const calchCGVar = () => { if (initial.value > 0 && final.value > 0) { variation.value = parseFloat(((final.value - initial.value) / initial.value * 100)).toFixed(1) + ' %' }}
  })
}catch(e){console.error("Script de la fiche recommandations/grossesse-extra-uterine",e);}})();