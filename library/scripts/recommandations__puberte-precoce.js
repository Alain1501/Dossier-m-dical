(function(){try{

window.__dmReady( () => {
  const fatherHeightElem = document.getElementById('height-father');
  const motherHeightElem = document.getElementById('height-mother');
  const resultFElem = document.getElementById('height-female');
  const resultMElem = document.getElementById('height-male');
  [...document.querySelectorAll('#target-height input[type="number"]')].forEach((elem) => { elem.addEventListener('input', () => calcTargetHeight() ) })
  const calcTargetHeight = () => {
    let heightMale = 0;
    let heightFemale = 0;
    if (fatherHeightElem.value > 0 && motherHeightElem.value > 0) {
      heightMale = ((parseInt(fatherHeightElem.value, 10) + parseInt(motherHeightElem.value, 10)) / 2) + 6.5;
      heightFemale = ((parseInt(fatherHeightElem.value, 10) + parseInt(motherHeightElem.value, 10)) / 2) - 6.5;
      resultFElem.innerText = heightFemale;
      resultMElem.innerText = heightMale;
    }
  }
})

}catch(e){console.error("Script de la fiche recommandations/puberte-precoce",e);}})();