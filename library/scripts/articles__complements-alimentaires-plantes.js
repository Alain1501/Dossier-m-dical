(function(){try{

  // Anses
window.__dmReady( () => {
  $(function () {
    $('#anses-plantes').DataTable({
      ajax: '/data/anses-plantes.json',
      columns: [
        { data: 'Nom scientifique' },
        { data: 'Nom vernaculaire' },
        { data: 'Parties utilisées' },
        { data: 'Contre-indications' },
        { data: 'Interactions médicamenteuses' },
        { data: 'grossesse' },
        { data: 'pediatrie' },
      ]
    })
  })
})

}catch(e){console.error("Script de la fiche articles/complements-alimentaires-plantes",e);}})();