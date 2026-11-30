(function(){try{

  // Score COPD Assessment Test by djibe from GSK
  window.__dmReady( event => {
    const scoreCAT = document.getElementById('catScore')
    const textCAT = document.getElementById('catText')
    const goldb = "<p>Groupe <strong>GOLD B</strong> si &lt; 2 exacerbations sans hospitalisation, sinon <strong>GOLD D</strong></p><p>Intensifier le traitement bronchodilatateur</p>"
    scoreCAT.innerHTML = 24
    textCAT.innerHTML = goldb
    $(function () {
      $('.slider-default').on('change', function() {
        sum = 0
        $('.slider-default').each(function(){
          sum += parseFloat(this.value);
        })
        scoreCAT.innerHTML = sum
        if (sum < 10) {
          catText.innerHTML = "<p>Groupe <strong>GOLD A</strong> si &lt; 2 exacerbations sans hospitalisation, sinon <strong>GOLD C</strong></p><p>Dyspnée contrôlée</p>"
            return;
        }
        return catText.innerHTML = goldb
      })
  })
})
}catch(e){console.error("Script de la fiche scores/chronic-airways-assessment-test",e);}})();