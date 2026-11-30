(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scoreFirst = document.getElementById('firstScore')
  const textFirst = document.getElementById('firstText')
  const radios = [...document.querySelectorAll('#score-first input[type="radio"]')]
  const calcFirst = () => {
    const checkedRadios = radios.filter(radio => radio.checked)
    if (checkedRadios.length !== 6) {
      scoreFirst.textContent = '-'
      textFirst.textContent = 'Veuillez compléter les informations'
      return
    }
    const score = checkedRadios.reduce(
      (total, radio) => total + Number(radio.value),
      0
    )
    scoreFirst.textContent = score
    textFirst.textContent = score >= 5
      ? 'Syndrome fibromyalgique très probable'
      : 'Rechercher un autre diagnostic'
    }
    radios.forEach(radio => {
    radio.addEventListener('change', calcFirst)
    })
    calcFirst()
})

}catch(e){console.error("Script de la fiche scores/first",e);}})();