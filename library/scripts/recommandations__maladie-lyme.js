(function(){try{

  const chartOptions1 = {
    series: [{
      name: "Incidence",
      data: [42,42,41,44,55,41,51,84,69,104,76,91,71,51,59,53]
    }],
    xaxis: {
      categories: [2009,2010,2011,2012,2013,2014,2015,2016,2017,2018,2019,2020,2021,2022,2023,2024],
      tickAmount: 5
    },
    chart: {
      height: 192,
      type: 'line',
    },
    stroke: { colors: ['#4150f5'], curve: 'smooth', width: 4 },
    title: { text: 'Incidence de la maladie de Lyme en France' },
    yaxis: { min: 0, max: 120 }
  }

}catch(e){console.error("Script de la fiche recommandations/maladie-lyme",e);}})();