(function(){try{

const chartOptions1 = {
  series: [{
    name: 'Femmes',
    data: [0.39, 0.47, 0.5, 0.49, 0.67, 0.62]
  }, {
    name: 'Hommes',
    data: [4.01, 6.53, 10.18, 14.81, 17.46, 8.5]
  }],
  colors:['#ff0581', '#4150f5'],
  chart: { height: 280 },
  title: { text: 'Incidence annuelle de la mort subite chez le sportif' },
  subtitle: { text: 'Par million de participants par tranche d’âge' },
  xaxis: { categories: ['15-24', '25-34', '35-44', '45-54', '55-64', '65-75'] },
  yaxis: { decimalsInFloat: 0, min: 0 },
  tooltip: {
    y: { formatter: function (val) { return val + ' morts subites/million' } }
  }
}

}catch(e){console.error("Script de la fiche recommandations/certificat-sport",e);}})();