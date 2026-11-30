(function(){try{

const chartOptions1 = {
  chart: {
    type: 'bar'
  },
  series: [{
    name: 'Participation',
    type: 'column',
    data: [59.5, 46.3, 29.6]
  }, {
    name: 'Mortalité',
    type: 'column',
    data: [836, 12757, 16975]
  }],
  title: { text: 'Taux de participation au dépistage des cancers en 2026' },
  xaxis: { categories: ['Col de l’utérus', 'Sein', 'Côlon-rectum'] },
  yaxis: [
    {
      title: {
        text: "Participation (%)"
      },
      labels: {
        style: { colors: '#757575' }
      }
    },
    {
      seriesName: 'Mortalité',
        opposite: true,
        decimalsInFloat: false,
        title: {
          text: "Mortalité annuelle",
        },
        labels: {
        style: { colors: '#757575' }
      }
    }
  ],
  tooltip: {
    y: [
      { formatter: function(value) { return value + ' %' }},
      { formatter: function(value) { return value + ' décès/an' }}
    ]
  },
  colors:['#AF34DC', '#000']
}

const chartOptions2 = {
  series: [{
    name: 'Participation',
    data: [
    { x: 'Danemark', y: 83.3},
    { x: 'Finlande', y: 81.5},
    { x: 'Norvège', y: 76.6},
    { x: 'Pays-Bas', y: 70.2},
    { x: 'Espagne', y: 68.9},
    { x: 'Belgique', y: 58},
    { x: 'Italie', y: 55.4},
    { x: 'Allemagne', y: 52},
    { x: 'France', y: 46.7, fillColor: '#000'},
    { x: 'Pologne', y: 37.3},
    ]
  }],
  chart: { type: 'bar', height: 480 },
  plotOptions: { bar: { horizontal: true } },
  title: { text: 'Participation au dépistage du cancer du sein' },
  xaxis: { title: { text: '' }, max: 90 },
  tooltip: {
    y: [
      { formatter: function(value) { return value + ' %' }}
    ]
  },
  colors:['#AF34DC']
}

}catch(e){console.error("Script de la fiche articles/participation-depistage-cancers",e);}})();