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

}catch(e){console.error("Script de la fiche scores/questionnaire-grio-apports-calcium",e);}})();