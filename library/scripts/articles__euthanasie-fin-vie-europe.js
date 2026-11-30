(function(){try{

function drawRegionsMap() {
  var geoData = google.visualization.arrayToDataTable([
    ['Country', 'Réglementation'],
    ['Austria', 1],
    ['Belgium', 2],
    ['Bulgaria', 0],
    ['Croatia', 0],
    ['Cyprus', 0],
    ['Czech Republic', 0],
    ['Denmark', 0],
    ['Estonia', 0],
    ['Finland', 0],
    ['France', 0],
    ['Germany', 0],
    ['Greece', 0],
    ['Hungary', 0],
    ['Ireland', 0],
    ['Italy', 0],
    ['Latvia', 0],
    ['Lithuania', 0],
    ['Luxembourg', 3],
    ['Malta', 0],
    ['Netherlands', 3],
    ['Norway', 0],
    ['Poland', 0],
    ['Portugal', 3],
    ['Romania', 0],
    ['Slovakia', 0],
    ['Slovenia', 0],
    ['Spain', 3],
    ['Sweden', 0],
    ['Switzerland', 1],
    ['GB', 1],
  ])
  var geoOptions = {
  colorAxis: {minValue: 0, colors: ['#ECEDFE', '#4150f5']},
  datalessRegionColor: '#fff',
  legend: {textStyle: {fontName: 'Roboto, sans-serif' }},
  region: '150',
  tooltip: {showColorCode: true}
  }
  var chart = new google.visualization.GeoChart(document.getElementById('geochart'))
  chart.draw(geoData, geoOptions)
}

}catch(e){console.error("Script de la fiche articles/euthanasie-fin-vie-europe",e);}})();