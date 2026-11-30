(function(){try{

const chartOptions1 = {
  series: [{
    name: 'Densité',
    data: [
    { x: 'Portugal', y: 307.85},
    { x: 'Pays-Bas', y: 181.32},
    { x: 'France', y: 139.08, fillColor: '#ff2b6e'},
    { x: 'Finlande', y: 125.99},
    { x: 'Belgique', y: 123.56},
    { x: 'France (CNOM)', y: 119.97, fillColor: '#ff2b6e'},
    { x: 'Allemagne', y: 106.07},
    { x: 'Pologne', y: 104.95},
    { x: 'Norvège', y: 104.81},
    { x: 'Italie', y: 100.42},
    { x: 'Espagne', y: 94.76},
    { x: 'Danemark', y: 68.93},
    ]
  }],
  chart: { type: 'bar', height: 480 },
  plotOptions: { bar: { horizontal: true } },
  title: { text: 'Comparaison de la densité des médecins généralistes en Europe' },
  xaxis: { title: { text: 'Densité de généralistes (/100k hab)' }, max: 350 },
  tooltip: {
    y: [
      { formatter: function(value) { return value + ' pour 100k hab' }}
    ]
  }
}

}catch(e){console.error("Script de la fiche articles/densite-medecins-generalistes-france-europe",e);}})();