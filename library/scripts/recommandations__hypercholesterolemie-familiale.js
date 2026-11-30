(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scoreDlcn = document.getElementById('dlcnScore');
  const textDlcn = document.getElementById('dlcnText');
  const tendinousElem = document.getElementById('dutch-hyperchol-31');
  const arcusElem = document.getElementById('dutch-hyperchol-32');
  const dlcnElems = document.querySelectorAll('#score-dutch-hyperchol input.elem-dlcn');
  function calcDlcn() {
    let score = 0;
    const dlcnElemsChecked = document.querySelectorAll('#score-dutch-hyperchol input.elem-dlcn:checked');
    dlcnElemsChecked.forEach(dlcnElem => {
      score += parseInt(dlcnElem.value, 10) || 0;
    });
    if (tendinousElem && arcusElem && tendinousElem.checked && arcusElem.checked) {
      score -= parseInt(arcusElem.value, 10) || 0;
    }
    scoreDlcn.textContent = score;
    if (score < 3) {
      textDlcn.textContent = "Pas d’argument diagnostique d’HF";
    } else if (score <= 5) {
      textDlcn.textContent = "HF possible";
    } else if (score <= 8) {
      textDlcn.textContent = "HF probable";
    } else {
      textDlcn.textContent = "HF certaine";
    }
  }
  dlcnElems.forEach(elem => {
    elem.addEventListener('change', calcDlcn);
  });
});

}catch(e){console.error("Script de la fiche recommandations/hypercholesterolemie-familiale",e);}})();