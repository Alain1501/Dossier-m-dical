(function(){try{

const chartOptions1 = {
  series: [
  {
    name: 'Estrogène',
    data: [
    {
      x: 'Combiné continu',
      y: [new Date(Date.UTC(2021, 0, 1)).getTime(), new Date(Date.UTC(2021, 0, 31)).getTime()]
    },
    {
      x: 'Combiné discontinu',
      y: [new Date(Date.UTC(2021, 0, 1)).getTime(), new Date(Date.UTC(2021, 0, 25)).getTime()]
    },
    {
      x: 'Séquentiel continu',
      y: [new Date(Date.UTC(2021, 0, 1)).getTime(), new Date(Date.UTC(2021, 0, 31)).getTime()]
    },
    {
      x: 'Séquentiel discontinu',
      y: [new Date(Date.UTC(2021, 0, 1)).getTime(), new Date(Date.UTC(2021, 0, 25)).getTime()]
    }
    ]
  },
  {
    name: 'Progestatif',
    data: [
    {
      x: 'Combiné continu',
      y: [
        new Date(Date.UTC(2021, 0, 1)).getTime(),
        new Date(Date.UTC(2021, 0, 31)).getTime()
      ]
    },
    {
      x: 'Combiné discontinu',
      y: [
        new Date(Date.UTC(2021, 0, 1)).getTime(),
        new Date(Date.UTC(2021, 0, 25)).getTime()
      ]
    },
    {
      x: 'Séquentiel continu',
      y: [
        new Date(Date.UTC(2021, 0, 12)).getTime(),
        new Date(Date.UTC(2021, 0, 25)).getTime()
      ]
    },
    {
      x: 'Séquentiel discontinu',
      y: [
        new Date(Date.UTC(2021, 0, 12)).getTime(),
        new Date(Date.UTC(2021, 0, 25)).getTime()
      ]
    }
    ]
  },
  {
    name: 'Hémorragie',
    data: [
    {
      x: 'Séquentiel continu',
      y: [
        new Date(Date.UTC(2021, 0, 25)).getTime(),
        new Date(Date.UTC(2021, 0, 31)).getTime()
      ]
    },
    {
      x: 'Séquentiel discontinu',
      y: [
        new Date(Date.UTC(2021, 0, 25)).getTime(),
        new Date(Date.UTC(2021, 0, 31)).getTime()
      ]
    }
    ]
  }
  ],
  chart: {
    height: 350,
    type: 'rangeBar'
  },
  title: { text: 'Schémas d’administration du THM' },
  plotOptions: { bar: { horizontal: true } },
  xaxis: {
    type: 'datetime',
    min: new Date(Date.UTC(2021, 0, 1, 0)).getTime(),
    max: new Date(Date.UTC(2021, 0, 31, 0)).getTime(),
    labels: {
      format: 'd',
      datetimeFormatter: {
        year: '',
        month: '',
        day: 'd',
        hour: '',
      }
    },
    title: {text: 'Jour du traitement'}
  },
  tooltip: { x: { format: 'd' }}
}

}catch(e){console.error("Script de la fiche recommandations/menopause",e);}})();
(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scoreStopBang = document.getElementById('stopbangScore');
  const textStopBang = document.getElementById('stopbangText');
  const checkboxHomme = document.getElementById('stopbang7');
  const checkboxObesite = document.getElementById('stopbang5');
  const checkboxTourCou = document.getElementById('stopbang8');
  const messageTourCou = document.getElementById('message-tour-cou');
  const checkboxes = document.querySelectorAll('#score-stop-bang input[type="checkbox"]');
  const updateNeckMessage = () => {
    messageTourCou.textContent = checkboxHomme.checked ? '43' : '41';
  };
  const calculateStopBang = () => {
    const elemsChecked = document.querySelectorAll('#score-stop-bang input[type="checkbox"]:checked');
    let score = 0;
    let majeur = 0;    elemsChecked.forEach(elem => {
      score += parseInt(elem.value, 10) || 0;
      if (elem.classList.contains('stopbang-majeur')) {
        majeur += 1;
      }
    });
    scoreStopBang.textContent = score;
    const hasHighRiskFactors = checkboxHomme.checked || checkboxObesite.checked || checkboxTourCou.checked;
    if (score >= 5 || (majeur >= 2 && hasHighRiskFactors)) {
      textStopBang.innerHTML = '<strong>Risque élevé</strong> de SAOS';
    } else if (score >= 3) {
      textStopBang.innerHTML = '<strong>Risque moyen</strong> de SAOS';
    } else {
      textStopBang.innerHTML = '<strong>Faible risque</strong> de SAOS';
    }
  };
  checkboxes.forEach(checkbox => {
    checkbox.addEventListener('change', () => {
      updateNeckMessage();
      calculateStopBang();
    });
  });
  updateNeckMessage();
  calculateStopBang();
})

}catch(e){console.error("Script de la fiche recommandations/menopause",e);}})();