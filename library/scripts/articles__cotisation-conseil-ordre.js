(function(){try{

const chartOptions1 = {
  // https://www.insee.fr/fr/information/2417794
  series: [{
    name: 'Euros courants',
    data: [214, 219, 227, 235, 245, 252, 260, 275, 290, 295, 300, 300, 300, 305, 320, 330, 333, 335, 335, 335, 335, 335, 340, 353, 364, 365]
  }, {
    name: 'Euros 2024',
    data: [315.78, 316.92, 321.88, 326.28, 333.97, 338.01, 343.63, 353.51, 372.47, 373.21, 371.69, 364.56, 361.41, 365.6, 383.42, 394.7, 394.19, 389.37, 385.11, 383.27, 377.08, 358.36, 346.8, 353, null, null]
  }],
  chart: { type: 'line' },
  stroke: { colors: ['#717cf8', '#4150f5'], curve: 'smooth', width: 3 },
  title: { text: 'Évolution de la cotisation ordinale des médecins de 2001 à 2025' },
  xaxis: {
    categories: [2001, 2002, 2003, 2004, 2005, 2006, 2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026],
    tickAmount: 10
  },
  yaxis: [
    {
      title: { text: "Montant (€)" },
      labels: {
        style: { colors: '#757575' }
      },
      decimalsInFloat: 0,
      min: 0
    }
  ],
  tooltip: {
    y: [{ formatter: function(value) { return `${value} €` } },
      { formatter: function(value) { return `${value} €` } }
    ]
  },
  theme: {
    monochrome: { enabled: true }
  }
}

}catch(e){console.error("Script de la fiche articles/cotisation-conseil-ordre",e);}})();