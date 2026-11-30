(function(){try{

  // Anses
window.__dmReady( () => {
  $(function () {
    $('#table-mp').DataTable({
      ajax: '/data/maladie-professionnelle.json',
      columns: [
        { data: 'TABLEAU_MP' },
        { data: 'LIBELLE' },
        { data: 'EXAMEN' }
      ]
    })
  })
})

}catch(e){console.error("Script de la fiche recommandations/maladie-professionnelle",e);}})();