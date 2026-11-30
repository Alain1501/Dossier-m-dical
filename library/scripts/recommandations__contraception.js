(function(){try{

const chartOptions1 = {
  series: [{
    name: 'ICF',
    data: [2.947, 2.74, 2.48, 1.945, 1.778, 1.874, 2.016, 1.782, 1.639]
  }],
  chart: { type: 'line', height: 240 },
  markers: { size: 0 },
  stroke: { colors: ['#4150f5'], curve: 'smooth', width: 3 },
  title: { text: 'Évolution de la fécondité en France métropolitaine' },
  xaxis: { categories: [1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020, 2023] },
  yaxis: [
    {
      title: { text: 'Enfants par femme' },
      decimalsInFloat: 2,
      min: 1,
    }
  ]
}

}catch(e){console.error("Script de la fiche recommandations/contraception",e);}})();
(function(){try{

const chartOptions2 = {
  series: [36.5, 25.6, 15.5, 8, 4.6, 4.5, 4.3, 1],
  chart: { type: 'donut' },
  title: { text: 'Contraceptions utilisées par les femmes en France' },
  labels: ['Pilule', 'Stérilet', 'Préservatif', 'Aucune', 'Autres', 'Stérilisation', 'Implant', 'Patch/anneau']
}

}catch(e){console.error("Script de la fiche recommandations/contraception",e);}})();