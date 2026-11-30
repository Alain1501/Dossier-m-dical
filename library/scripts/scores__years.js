(function(){try{

  window.__dmReady( function() {
    const btnCalculer = document.getElementById('btn-calculer');
    btnCalculer.addEventListener('click', function() {
      const DVTsuspected = document.getElementById('cb-tvp').checked;
      const hasHemoptysie = document.getElementById('cb-hemoptysie').checked;
      const PEsuspected = document.getElementById('cb-ep').checked;
      const isPregnant = document.getElementById('cb-enceinte').checked;
      const inputDdimeres = document.getElementById('input-ddimeres').value;
      const resultContainer = document.getElementById('result-container');
      const dDimeres = parseFloat(inputDdimeres);
      let htmlResultat = '';

      if (isPregnant && DVTsuspected) {
        htmlResultat = `<div class="alert alert-warning mb-3" role="alert"><strong>Attention :</strong>
            Un doppler veineux est recommandé en premier du fait de la suspicion de TVP.
            <br>Si TVP: anticoaguler, sinon effectuer la prise en charge ci-dessous.</div>`
      } else if (inputDdimeres === null || inputDdimeres.trim() === '') {
        resultContainer.innerHTML = '<div class="alert alert-danger" role="alert">Préciser le résultat des D-dimères.</div>';
        resultContainer.style.display = 'block';
        return;
      }

      let score = 0;
      if (DVTsuspected) score++;
      if (hasHemoptysie) score++;
      if (PEsuspected) score++;

      const ceil = (score === 0) ? 1000 : 500;

      
      const epExclue = dDimeres < ceil;
      const resultClass = epExclue ? 'alert-success' : 'alert-danger';
      const resultText = epExclue ? "Embolie pulmonaire exclue. Pas d’angioscanner." : "Angioscanner recommandé.";

      htmlResultat += `<div class="alert ${resultClass}" role="alert"><h4 class="alert-heading">${resultText}</h4><hr><p class="mb-0"><strong>Explication :</strong><br>
        Score = ${score}<br>
        Seuil de d-dimères : ${ceil} ng/mL<br>
        D-dimères renseignés : ${dDimeres} ng/mL</p></div>`;

      resultContainer.innerHTML = htmlResultat;
      resultContainer.style.display = 'block';
  });
});

}catch(e){console.error("Script de la fiche scores/years",e);}})();