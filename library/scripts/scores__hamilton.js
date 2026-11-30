(function(){try{

  
window.addEventListener('DOMContentLoaded', () => {
  const scoreHamilton = document.getElementById('hamiltonScore');
  const textHamilton = document.getElementById('hamiltonText');
  const container = document.getElementById('score-hamilton');
  const copyBtn = document.getElementById('copyHamiltonBtn');

  const TOTAL_QUESTIONS = 17;

  const calcHamilton = () => {
    const checkedElems = container.querySelectorAll('input[type=\"radio\"]:checked');

    if (checkedElems.length === TOTAL_QUESTIONS) {
      let score = 0;
      checkedElems.forEach(checkedElem => score += parseInt(checkedElem.value, 10) || 0);

      scoreHamilton.textContent = score;

      if (score <= 9) {
        textHamilton.textContent = 'Pas de syndrome dépressif';
      } else if (score <= 13) {
        textHamilton.textContent = 'Symptômes dépressifs légers';
      } else if (score <= 17) {
        textHamilton.textContent = 'Symptômes dépressifs légers à modérés';
      } else {
        textHamilton.textContent = 'Symptômes dépressifs modérés à sévères';
      }

      if (copyBtn) copyBtn.disabled = false;
    } else {
      if (copyBtn) copyBtn.disabled = true;
    }
  };

  const copyResults = async () => {
    const checkedElems = container.querySelectorAll('input[type=\"radio\"]:checked');
    if (checkedElems.length !== TOTAL_QUESTIONS) return;

    let details = [];
    checkedElems.forEach(input => {
      const fieldset = input.closest('fieldset');
      const questionTitle = fieldset ? fieldset.querySelector('legend').textContent.trim() : '';
      details.push(questionTitle + ' : ' + input.value);
    });

    const report = [
      'Score de dépression d’Hamilton : ' + scoreHamilton.textContent + '/52',
      'Interprétation : ' + textHamilton.textContent,
      '---',
      ...details
    ].join('\n');

    try {
      await navigator.clipboard.writeText(report);
      const originalText = copyBtn.textContent;
      copyBtn.textContent = 'Copié !';
      copyBtn.classList.replace('btn-outline-primary', 'btn-success');
      setTimeout(() => {
        copyBtn.textContent = originalText;
        copyBtn.classList.replace('btn-success', 'btn-outline-primary');
      }, 2000);
    } catch (err) {
      console.error('Erreur lors de la copie :', err);
    }
  };

  container.addEventListener('change', calcHamilton);
  if (copyBtn) copyBtn.addEventListener('click', copyResults);
})

}catch(e){console.error("Script de la fiche scores/hamilton",e);}})();