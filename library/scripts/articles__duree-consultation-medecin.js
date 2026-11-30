(function(){try{

const chartOptions1 = {
  series: [{
    name: 'Durée d’une consultation',
    data: [
    { x: 'Suède', y: 22.5},
    { x: 'États-Unis', y: 21.1},
    { x: 'Bulgarie', y: 20.0},
    { x: 'Russie', y: 17.2},
    { x: 'Suisse', y: 17.0},
    { x: 'France', y: 16.0, fillColor: '#ff2b6e'},
    { x: 'Espagne', y: 13.4},
    { x: 'Pologne', y: 10.3},
    { x: 'Japon', y: 10.2},
    { x: 'Royaume-Uni', y: 9.2},
    { x: 'Allemagne', y: 7.6},
    { x: 'Brésil', y: 7.1},
    { x: 'Irak', y: 6.3},
    { x: 'Hongrie', y: 6.0},
    { x: 'Inde', y: 2.3},
    { x: 'Chine', y: 2.0},
    { x: 'Pakistan', y: 1.8}
    ]
  }],
  chart: { type: 'bar', height: 620 },
  //dataLabels: { enabled: false },
  plotOptions: { bar: { horizontal: true } },
  title: { text: 'Durée d’une consultation d’un médecin généraliste dans le monde' },
  xaxis: { title: { text: 'Minutes' } },
  tooltip: {
    y: [
      { formatter: function(value) { return value + ' minutes' }}
    ]
  }
}

}catch(e){console.error("Script de la fiche articles/duree-consultation-medecin",e);}})();