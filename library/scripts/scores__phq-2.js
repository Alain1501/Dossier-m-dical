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

}catch(e){console.error("Script de la fiche scores/phq-2",e);}})();