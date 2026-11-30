(function(){try{

window.__dmReady( () => {
  $(function () {
    $('#cisp2-table').DataTable({
      ajax: '/data/cisp2.json',
      bAutoWidth: false,
      columns: [
        { data: 'code' },
        { data: 'label' },
        { data: 'synonym' }
      ]
    })
  })
})

}catch(e){console.error("Script de la fiche cabinet/cisp-2",e);}})();