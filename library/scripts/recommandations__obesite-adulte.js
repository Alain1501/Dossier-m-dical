(function(){try{

const chartOptions1 = {
  series: [{
    name: 'Prévalence',
    data: [8.5, 10.1, 11.9, 13.1, 14.5, 15, null, null, 17]
  }],
  chart: { type: 'line', height: 224 },
  markers: { size: 4 },
  stroke: { colors: ['#4150f5'], curve: 'smooth', width: 4 },
  title: { text: 'Évolution de la prévalence de l’obésité chez l’adulte' },
  xaxis: { categories: [1997, 2000, 2003, 2006, 2009, 2012, 2015, 2017, 2020] },
  yaxis: [
    {
      title: { text: 'Prévalence (%)'},
      labels: { style: { colors: '#757575' }},
      decimalsInFloat: 1,
      tickAmount: 5,
      min: 0
    }
  ],
  tooltip: { y: [{ formatter: function(value) { return `${value} %`; }}] }
}

}catch(e){console.error("Script de la fiche recommandations/obesite-adulte",e);}})();
(function(){try{

const chartOptions2 = {
  series: [{
    name: '18-24',
    data: [2.1, 2.6, 2.8, 3.8, 4, 5.4, 9.2]
  },
  {
    name: '25-34',
    data: [5.5, 6.9, 8.3, 8.7, 10.4, 10.8, 13.8]
  },
  {
    name: '35-44',
    data: [7.7, 8.3, 11.6, 13.1, 13.9, 14.3, 16.7]
  },
   {
    name: '45-54',
    data: [10.7, 12.7, 14.3, 14.9, 16, 16, 18.4]
  },
  {
    name: '55-64',
    data: [11.2, 13.5, 15.4, 16.5, 17.9, 18.7, 19.9]
  },
  {
    name: '65+',
    data: [13.2, 15.3, 15.9, 18.3, 19.8, 19.5, 19.2]
  }],
  chart: { type: 'line', height: 256 },
  markers: { size: 4 },
  stroke: { colors: ['#4150f5', '#ffa600', '#af34dc', '#e800ba', '#ff0094', '#ff2b6e'], curve: 'smooth', width: 4 },
  title: { text: 'Prévalence de l’obésité selon l’âge' },
  xaxis: { categories: [1997, 2000, 2003, 2006, 2009, 2012, 2020] },
  yaxis: [
    {
      title: { text: 'Prévalence (%)'},
      labels: { style: { colors: '#757575' }},
      decimalsInFloat: 1,
      tickAmount: 5,
      min: 0
    }
  ],
  tooltip: { y: [{ formatter: function(value) { return `${value} %` }}] },
}

}catch(e){console.error("Script de la fiche recommandations/obesite-adulte",e);}})();
(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scoreScoff = document.getElementById('scoffScore');
  const textScoff = document.getElementById('scoffText');
  const scoffInputs = document.querySelectorAll('#score-scoff input[type="radio"]');
  const calcScoff = () => {
    const scoffElemsChecked = document.querySelectorAll('#score-scoff input[type="radio"]:checked');
    if (scoffElemsChecked.length < 5) {
      return;
    }
    const score = Array.from(scoffElemsChecked).reduce(
      (sum, elem) => sum + parseInt(elem.value, 10),
      0
    );
    scoreScoff.textContent = score;
    textScoff.textContent = score >= 2 ? 'TCA possible' : 'Pas de TCA';
  };
  scoffInputs.forEach(input => input.addEventListener('change', calcScoff));
})

}catch(e){console.error("Script de la fiche recommandations/obesite-adulte",e);}})();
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

}catch(e){console.error("Script de la fiche recommandations/obesite-adulte",e);}})();
(function(){try{

window.addEventListener('DOMContentLoaded', () => {
  const scorephq4 = document.getElementById('phq4Score');
  const textphq4 = document.getElementById('phq4Text');
  const container = document.getElementById('score-phq4');
  const calcphq4 = () => {
    const checkedElems = container.querySelectorAll('input[type="radio"]:checked');
    if (checkedElems.length !== 4) return;
    let score = 0;
    let anxietyValue = 0;
    let depressionValue = 0;
    checkedElems.forEach(elem => {
      const val = parseInt(elem.value, 10) || 0;
      score += val;
      if (elem.name === 'radio-anxiety-1' || elem.name === 'radio-anxiety-2') {
        anxietyValue += val;
      } else if (elem.name === 'radio-depression-1' || elem.name === 'radio-depression-2') {
        depressionValue += val;
      }
    });
    let anxietyText = anxietyValue >= 3 ? '<br>Anxiété probable' : '';
    let depressionText = depressionValue >= 3 ? '<br>Dépression probable' : '';
    scorephq4.textContent = score;
    let severityText = '';
    if (score <= 2) {
      severityText = 'Pas de détresse psychologique';
      anxietyText = '';
      depressionText = '';
    } else if (score <= 5) {
      severityText = 'Détresse psychologique légère';
    } else if (score <= 8) {
      severityText = '<strong>Détresse psychologique modérée</strong>';
    } else {
      severityText = '<strong>Détresse psychologique grave</strong>';
    }
    textphq4.innerHTML = severityText + anxietyText + depressionText;
  };
  container.addEventListener('change', event => {
    if (event.target.matches('input[type="radio"]')) {
      calcphq4();
    }
  });
})

}catch(e){console.error("Script de la fiche recommandations/obesite-adulte",e);}})();