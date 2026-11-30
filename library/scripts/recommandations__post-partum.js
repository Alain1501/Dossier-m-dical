(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scorephq2 = document.getElementById('phq2Score');
  const textphq2 = document.getElementById('phq2Text');
  const radios = document.querySelectorAll('#score-phq2 input[type="radio"]');
  const calcphq2 = () => {
    const checkedElems = document.querySelectorAll('#score-phq2 input[type="radio"]:checked');
    if (checkedElems.length === 2) {
      const score = Array.from(checkedElems).reduce(
        (acc, elem) => acc + parseInt(elem.value, 10),
        0
      );
      scorephq2.textContent = score;
      textphq2.textContent = score < 3
        ? "Absence de dépression"
        : "Épisode dépressif majeur probable";
    }
  };
  radios.forEach((elem) => elem.addEventListener('change', calcphq2));
})

}catch(e){console.error("Script de la fiche recommandations/post-partum",e);}})();
(function(){try{

window.__dmReady( () => {
  const textCesarRf = document.getElementById('cesarFdrText');
  const scoreCesarRf = document.getElementById('cesarScore');
  const container = document.getElementById('score-cesarienne-fdr');
  const calcCesarFdr = () => {
    const elemsChecked = container.querySelectorAll('input[type="checkbox"]:checked');
    if (elemsChecked.length === 0) {
      scoreCesarRf.textContent = '0';
      textCesarRf.innerHTML = 'Risque thrombotique faible<br>Pas d’antithrombotique';
      return;
    }
    let score = 1;
    elemsChecked.forEach(elem => {
      score *= parseFloat(elem.value) || 1;
    });
    scoreCesarRf.textContent = score;
    if (score >= 10) {
      textCesarRf.innerHTML = 'HBPM à dose préventive pendant 7-14 jours<br>Risque thromboembolique &gt; 3 %';
    } else {
      textCesarRf.innerHTML = 'Risque thrombotique faible<br>Pas d’antithrombotique';
    }
  };
  container.addEventListener('change', event => {
    if (event.target.matches('input[type="checkbox"]')) {
      calcCesarFdr();
    }
  });
});

}catch(e){console.error("Script de la fiche recommandations/post-partum",e);}})();