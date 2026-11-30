(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scoreIpss = document.getElementById('ipssScore');
  const textIpss = document.getElementById('ipssText');
  const container = document.getElementById('score-ipss');
  const TOTAL_QUESTIONS = 7;
  const calcIpss = () => {
    const checkedElems = container.querySelectorAll('input[type="radio"]:checked');
    if (checkedElems.length === TOTAL_QUESTIONS) {
      let score = 0;
      checkedElems.forEach(checkedElem => score += parseInt(checkedElem.value, 10) || 0);
      scoreIpss.textContent = score;
      if (score <= 7) {
        textIpss.textContent = 'Symptômes légers';
      } else if (score <= 19) {
        textIpss.textContent = 'Symptômes modérés';
      } else {
        textIpss.textContent = 'Symptômes sévères';
      }
    }
  };
  container.addEventListener('change', calcIpss);
});

}catch(e){console.error("Script de la fiche recommandations/andropause-deficit-testosterone",e);}})();