(function(){try{

const chartOptions1 = {
  series: [{
    name: 'Nombre d’IVG',
    data: [208325, 211533, 204105, 203679, 202426, 193763, 202567, 204157, 211075, 210735,
    205099, 215611, 220070, 216436, 221587, 219421, 228678, 226812, 222188, 222277,
    225836, 221970, 219148, 228984, 227055, 220319, 216189, 217416, 225162, 232999,
    222469, 223763, 242040, 251169, 251270]
  },
  {
    name: 'Ratio d’avortement',
    data: [0.26, 0.27, 0.26, 0.27, 0.27, 0.26, 0.27, 0.27, 0.27, 0.27,
    0.25, 0.27, 0.28, 0.27, 0.28, 0.27, 0.28, 0.28, 0.27, 0.27,
    0.27, 0.27, 0.27, 0.28, 0.28, 0.28, 0.28, 0.28, 0.30, 0.31,
    0.29, 0.29, 0.32, 0.36, 0.38]
  }],
  chart: { type: 'line', height: 320 },
  markers: { size: 0 },
  stroke: { colors: ['#4150f5', '#ffa600'], curve: 'smooth', width: 4 },
  title: { text: 'Évolution de l’activité d’IVG en France de 1990 à 2024' },
  xaxis: {
    categories: [1990, 1991, 1992, 1993, 1994, 1995, 1996, 1997, 1998, 1999, 2000, 2001, 2002, 2003, 2004, 2005, 2006, 2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024],
    tickAmount: 7
  },
  yaxis: [
    {
      title: {
        text: 'IVG',
        style: { color: '#4150f5' }
      },
      labels: { style: { colors: '#757575' }},
      min: 0,
      decimalsInFloat: 0
    },
    {
      seriesName: 'Ratio',
        opposite: true,
        title: {
          text: 'Ratio',
          style: {color: '#ffa600'}
        },
        labels: { style: { colors: '#757575' }},
        min: 0
    }
  ]
}

}catch(e){console.error("Script de la fiche recommandations/interruption-volontaire-grossesse",e);}})();