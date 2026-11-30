(function(){try{

window.__dmReady( () => {
  $(function () {
    $('#ecni-ranks').DataTable({
      ajax: '/data/ecni-2024.json',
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

}catch(e){console.error("Script de la fiche articles/classement-ecni-2024",e);}})();