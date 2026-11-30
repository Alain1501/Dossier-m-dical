(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scoregad2 = document.getElementById('gad2Score');
  const textgad2 = document.getElementById('gad2Text');
  const container = document.getElementById('score-gad2');
  const calcgad2 = () => {
    const checkedElems = container.querySelectorAll('input[type="radio"]:checked');
    if (checkedElems.length === 2) {
      let score = 0;
      checkedElems.forEach(checkedElem => score += parseInt(checkedElem.value, 10) || 0 );
      scoregad2.textContent = score;
      if (score <= 2) {
        textgad2.textContent = 'Absence de TAG';
      } else {
        textgad2.textContent = 'Trouble anxieux généralisé très probable';
      }
    }
  };
  container.addEventListener('change', calcgad2);
});

}catch(e){console.error("Script de la fiche scores/gad-2",e);}})();