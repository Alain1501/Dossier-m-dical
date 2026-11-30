(function(){try{

window.__dmReady( () => {
  $(function () {
    $('#edn-ranks').DataTable({
      ajax: {
        url: 'https://raw.githubusercontent.com/djibe/recommandations-medicales/refs/heads/master/static/data/edn-2024.json',
        type: "GET",
        dataType: "json",
      },
      columns: [
        { data: 'Rang' },
        { data: 'Titre' },
        { data: 'Nom' },
        { data: 'Prénoms' },
        { data: 'Spécialité' }
      ]
    })
  })
})

}catch(e){console.error("Script de la fiche articles/classement-edn-2024",e);}})();