(function(){try{

window.__dmReady( () => {
  $(function () {
    $('#open-bio').DataTable({
      ajax: '/data/open-bio-2024.json',
      columns: [
        { data: 'L_ACTE' },
        { data: 'DNB' },
        { data: 'REM' },
      ]
    })
  })
})

}catch(e){console.error("Script de la fiche articles/examens-biologiques-ville",e);}})();