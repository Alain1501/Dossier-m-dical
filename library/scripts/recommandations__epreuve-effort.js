(function(){try{

window.__dmReady( () => {
  $(function () {
    $('#chip-tout').on('click', function(){
      if ( $(this).prop('checked') ) {
        $('.chip-filter.collapsed:not(".chip-activator")').trigger('click')
      } else {
        $('.chip-filter:not(".chip-activator"):not(".collapsed")').trigger('click')
      }
    })
  })
})

}catch(e){console.error("Script de la fiche recommandations/epreuve-effort",e);}})();