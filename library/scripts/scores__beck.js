(function(){try{

  
window.__dmReady( () => {
  const container = document.getElementById('score-beck');
  const scoreOutput = document.getElementById('beckScore');
  const textOutput = document.getElementById('beckText');
  const copyBtn = document.getElementById('copyBtn');

  const fieldsets = container.querySelectorAll('fieldset');
  const totalQuestions = fieldsets.length;

  container.addEventListener('change', () => {
    const checkedInputs = container.querySelectorAll('input[type="radio"]:checked');

    let totalScore = 0;
    checkedInputs.forEach(input => totalScore += parseInt(input.value, 10));

    if (checkedInputs.length === totalQuestions) {
      scoreOutput.textContent = totalScore;
      textOutput.textContent = getBeckInterpretation(totalScore);
      copyBtn.disabled = false;
    } else {
      scoreOutput.textContent = '-';
      textOutput.textContent = 'Veuillez répondre à toutes les questions';
      copyBtn.disabled = true;
    }
  });

  
  copyBtn.addEventListener('click', () => {
    const results = [];

    fieldsets.forEach(fieldset => {
      const legendText = fieldset.querySelector('legend').textContent.trim().replace(/\.$/, '');
      const selectedInput = fieldset.querySelector('input[type="radio"]:checked');
      if (selectedInput) {
        results.push(`${legendText} : ${selectedInput.value}`);
      }
    });

    const totalScore = scoreOutput.textContent;
    const interpretation = textOutput.textContent;

    const clipboardText = 'Score de Beck : ' + totalScore + '\nInterprétation : ' + interpretation + '\n---\n' + results.join('\n');

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(clipboardText).then(() => {
        showCopyFeedback();
      }).catch(err => {
        console.error('Erreur lors de la copie :', err);
      });
    } else {
      
      const textArea = document.createElement('textarea');
      textArea.value = clipboardText;
      document.body.appendChild(textArea);
      textArea.select();
      try {
        document.execCommand('copy');
        showCopyFeedback();
      } catch (err) {
        console.error('Erreur lors de la copie :', err);
      }
      document.body.removeChild(textArea);
    }
  });

  function showCopyFeedback() {
    const originalText = copyBtn.textContent;
    copyBtn.textContent = 'Copié !';
    setTimeout(() => {
      copyBtn.textContent = originalText;
    }, 2000);
  }

  function getBeckInterpretation(score) {
    if (score <= 4) {
      return "Pas de dépression";
    } else if (score <= 7) {
      return "Dépression légère";
    } else if (score <= 15) {
      return "Dépression modérée";
    } else {
      return "Dépression sévère";
    }
  }
})

}catch(e){console.error("Script de la fiche scores/beck",e);}})();