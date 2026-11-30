(function(){try{

window.__dmReady( () => {
  $(function () {
    $('#ecni-ranks').DataTable({
      ajax: {
        url: 'https://raw.githubusercontent.com/djibe/recommandations-medicales/refs/heads/master/static/data/ecni-2023.json',
        type: "GET",
        dataType: "json",
      },
      columns: [
        { data: 'Rang' },
        { data: 'Titre' },
        { data: 'Nom' },
        { data: 'Prénoms' },
        { data: 'Nom d\'usage' }
      ]
    })
  })
})

}catch(e){console.error("Script de la fiche articles/classement-ecni-2023",e);}})();