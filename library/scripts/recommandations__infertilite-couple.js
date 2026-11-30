(function(){try{

const chartOptions1 = {
  chart: { type: 'bar', height: 256 },
  series: [
  {
    name: 'Taux par ponction - hors ICSI',
    type: 'column',
    data: [19.5, 18.2, 15.2, 12.4, 6.6, 2.0]
  },
  {
    name: 'Taux par ponction - ICSI',
    type: 'column',
    data: [17.7, 17.3, 13.7, 10.1, 6.5, 1.5]
  }],
  title: { text: 'Taux d’accouchement par ponction en FIV (ICSI et hors ICSI) selon l’âge de la femme' },
  xaxis: { categories: ['< 30', '30-34', '35-37', '38-39', '40-42', '≥ 43'] },
  yaxis: [
    {
      labels: {
        style: { colors: '#757575' }
      },
      decimalsInFloat: 0,
      tickAmount: 2,
      max: 100
    },
  ],
  tooltip: {
    y: [
      { formatter: function(value) { return `${value} %`; }},
      { formatter: function(value) { return `${value} %`; }}
    ] },
  dataLabels: {
    formatter: function(value) { return `${value} %`; }
  }
}

}catch(e){console.error("Script de la fiche recommandations/infertilite-couple",e);}})();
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

}catch(e){console.error("Script de la fiche recommandations/infertilite-couple",e);}})();