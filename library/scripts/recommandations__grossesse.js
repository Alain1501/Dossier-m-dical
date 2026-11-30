(function(){try{

const chartOptions1 = {
  series: [{
    name: 'Maternités',
    data: [1369, 1035, 814, 695, 581, 519, 471, 458, 457, 435]
  },
  {
    name: 'Indicateur de fécondité',
    data: [192.7, 181.4, 173.3, 187.4, 198, 199.2, 183.6, 178.2, 163.9, 156]
  }],
  chart: { type: 'line', height: 280 },
  markers: { size: 0 },
  stroke: { colors: ['#4150f5', '#ffa600'], curve: 'smooth', width: 4 },
  title: { text: 'Évolution du nombre de maternités en France métropolitaine' },
  xaxis: { categories: [1975, 1985, 1996, 2000, 2006, 2012, 2018, 2020, 2023, 2025] },
  yaxis: [
    {
      title: { text: 'Maternités'},
      labels: { style: { colors: '#757575' }},
      decimalsInFloat: 0,
      forceNiceScale: true,
      tickAmount: 4,
      min: 0
    },
    {
      opposite: true,
      title: { text: 'Fécondité (pour 100 femmes)' },
      decimalsInFloat: 1,
      min: 0
    }
  ],
}

}catch(e){console.error("Script de la fiche recommandations/grossesse",e);}})();
(function(){try{

const chartOptions2 = {
  series: [{
    name: 'Fécondité',
    data: [0.1, 0.2, 0.4, 0.7, 1.4, 2.3, 3.1, 4.1, 5.3, 6.5, 8.0, 9.6, 11.0, 12.3, 13.2, 13.7, 13.7, 13.1, 12.0, 10.9, 9.7, 8.4, 7.0, 5.5, 4.6, 3.6, 2.5, 1.8, 1.1, 0.6, 0.4, 0.2, 0.1, 0.0, 0.0, 0.0]
  }],
  chart: { type: 'line', height: 280 },
  markers: { size: 0 },
  stroke: { colors: ['#4150f5', '#ffa600'], width: 4 },
  title: { text: 'Fécondité selon l’âge de la mère en 2019' },
  xaxis: { categories: [15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50],
    tickAmount: 13,
    title: { text: 'Âge'},
  },
  yaxis: [
    {
      title: { text: 'Fécondité'},
      labels: { style: { colors: '#757575' }},
      decimalsInFloat: 0,
      forceNiceScale: true,
      tickAmount: 4,
      min: 0
    }
  ],
  tooltip: {
    y: [{ formatter: function(value) { return value} }]
  },
}

}catch(e){console.error("Script de la fiche recommandations/grossesse",e);}})();
(function(){try{

const chartOptions3 = {
  series: [{
    name: 'Mortalité',
    data: [12.9, 9.4, 7.6, 7.7, 9.5, 13.5]
  },
  {
    name: 'Naissances',
    data: [13123, 81250, 200843, 251686, 141385, 38856]
  }],
  chart: { type: 'line', height: 280 },
  markers: { size: 0 },
  stroke: { colors: ['#4150f5', '#ffa600'], width: 4 },
  title: { text: 'Mortinatalité selon l’âge de la mère en 2022' },
  xaxis: { categories: ['< 20', '20-24', '25-29', '30-34', '35-39', '≥ 40'],
    tickAmount: 13,
    title: { text: 'Âge'},
  },
  yaxis: [
    {
      title: { text: 'Mortalité (‰)'},
      labels: { style: { colors: '#757575' }},
      decimalsInFloat: 0,
      forceNiceScale: true,
      tickAmount: 4,
      min: 0
    },
    {
      opposite: true,
      title: { text: 'Naissances' },
      decimalsInFloat: 0,
    }
  ],
  tooltip: {
    y: [{ formatter: function(value) { return `${value} ‰` } }]
  },
}

}catch(e){console.error("Script de la fiche recommandations/grossesse",e);}})();