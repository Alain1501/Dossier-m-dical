(function(){try{

const chartOptions1 = {
  // https://www.insee.fr/fr/information/2417794
  series: [{
    name: 'Euros 2023',
    data: [21.02, 23.71, 21.20, 22.86, 22.92, 23.21, 24.11, 24.84, 24.19, 23.35,
     23.91, 23.16, 25.15, 24.63, 25.44, 26.16, 25.65, 25.35, 26.34, 26.2,
      25.78, 25.36, 28.37, 27.80, 27.22, 26.73, 27.62, 28.51, 27.73, 27.70,
       27.29, 27.94, 27.40, 27.16, 27.03, 27.02, 26.97, 29.01, 28.49,
        28.18, 28.04, 27.59, 26.22, 25, null, null]
  },
  {
    name: 'Euros courants',
    data: [7.01, 7.97, 8.48, 9.76, 10.39, 11.11, 11.46, 12.45, 12.96, 12.96, 13.53, 13.72, 13.72, 15.24, 15.63, 16.65, 16.77, 16.77, 17.34, 17.53, 17.53, 17.53, 20, 20, 20, 20, 21, 22, 22, 22, 22, 23, 23, 23, 23, 23, 23, 25, 25, 25, 25, 25, 25, 25, 26.5, 30]
  }],
  chart: { type: 'line' },
  markers: { size: 0 },
  stroke: { colors: ['#4150f5', '#717cf8'], curve: 'smooth', width: 3 },
  title: { text: 'Honoraires de la consultation d’un médecin généraliste en secteur 1' },
  xaxis: {
    categories: [1980, 1981, 1982, 1983, 1984, 1985, 1986, 1987, 1988, 1989,
     1990, 1991, 1992, 1993, 1994, 1995, 1996, 1997, 1998, 1999,
      2000, 2001, 2002, 2003, 2004, 2005, 2006, 2007, 2008, 2009,
       2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019,
        2020, 2021, 2022, 2023, 2024, 2025],
    tickAmount: 22
  },
  yaxis: [
    {
      title: { text: "Montant (€)" },
      labels: { style: { colors: '#757575' } },
      decimalsInFloat: 0,
      min: 0
    }
  ],
  tooltip: { y: [{ formatter: function(value) { return `${value} €` }}] },
  theme: { monochrome: { enabled: true } },
  annotations: {
    xaxis: [{
      x: 2002,
      strokeDashArray: 0,
      borderColor: '#e0e0e0',
      label: {
        borderColor: 'transparent',
        position: 'bottom',
        style: {
          color: '#fff',
          background: '#4150f5',
        },
      text: 'Passage à l’euro',
      }
    }]
  }
}

}catch(e){console.error("Script de la fiche articles/evolution-tarif-consultation-generaliste",e);}})();