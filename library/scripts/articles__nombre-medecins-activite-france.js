(function(){try{

const chartOptions1 = {
  series: [{
    name: 'Généralistes',
    data: [91524, 83215, 82058, 81395, 81870]
  }],
  chart: { height: 256},
  plotOptions: { bar: { dataLabels: { position: 'top' }}},
  dataLabels: {
    enabled: true,
    offsetY: -30
  },
  title: { text: 'Nombre de généralistes en activité' },
  xaxis: {
    categories: [2012, 2022, 2023, 2024, 2025]
  },
  yaxis: { min: 0 }
}

}catch(e){console.error("Script de la fiche articles/nombre-medecins-activite-france",e);}})();
(function(){try{

const chartOptions2 = {
  series: [{
    name: 'Hommes',
    data: [-1, -3, -15, -65, -277, -753, -3989, -7255, -4722, -3808, -3384, -3454, -5122, -3317, -325]
  },
  {
    name: 'Femmes',
    data: [0, 2, 4, 9, 85, 297, 1874, 6090, 5188, 4808, 4601, 6152, 9231, 6405, 746]
  }],
  chart: { stacked: true },
  colors: ['#4150f5', '#ff0094'],
  dataLabels: {
    enabled: true,
    formatter: function (val) { return Math.abs(val) }
    },
  title: { text: 'Pyramide des âges des médecins généralistes en 2025' },
  xaxis: {
    categories: ['95-99', '90-94', '85-89', '80-84', '75-79', '70-74', '65-69', '60-64', '55-59', '50-54', '45-49', '40-44', '35-39', '30-34', '25-29'],
    overwriteCategories: ['95-99', '90-94', '85-89', '80-84', '75-79', '70-74', '65-69', '60-64', '55-59', '50-54', '45-49', '40-44', '35-39', '30-34', '25-29'],
  },
  yaxis: {
    forceNiceScale: false,
    min: -10000,
    max: 10000,
    title: { text: 'Âge' }
  },
  plotOptions: {
    bar: {
      horizontal: true
    }
  },
  tooltip: {
    shared: true,
    // TODO: xaxisformatter: https://apexcharts.com/javascript-chart-demos/bar-charts/custom-datalabels/
    // formatter: function (value, { w }) {return `Semaine ${w.globals.categoryLabels[value - 1]}`;}
    y: {
      formatter: function (val) { return Math.abs(val) }
    }
  }
}

}catch(e){console.error("Script de la fiche articles/nombre-medecins-activite-france",e);}})();