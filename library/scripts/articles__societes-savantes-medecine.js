(function(){try{

window.__dmReady( () => {
  $(function () {
    $('#societes-table').DataTable({
      "columnDefs": [{
        "targets": 4,
        "render": function ( data, type, row, meta ) {
          return '<a href="'+data+'" target="_blank" rel="external nofollow noopener">'+data+'</a>';
        }
      },
      {
        "targets": 5,
        "render": function ( data, type, row, meta ) {
          if (data != 'No') {return '<a href="'+data+'" target="_blank" rel="external nofollow noopener">'+data+'</a>'}else {return data};
        }
      },
      {
        "targets": 6,
        "render": function ( data, type, row, meta ) {
          return '<a href="'+data+'" target="_blank" rel="external nofollow noopener">'+data+'</a>';
        }
      },
      {
        "targets": 7,
        "render": function ( data, type, row, meta ) {
          if (data != 'No') {return '<a href="'+data+'" target="_blank" rel="external nofollow noopener">'+data+'</a>'}else {return data};
        }
      },
      {
        "targets": 8,
        "render": function ( data, type, row, meta ) {
          return '<a href="'+data+'" target="_blank" rel="external nofollow noopener">'+data+'</a>';
        }
      }]
    })
  })
})

}catch(e){console.error("Script de la fiche articles/societes-savantes-medecine",e);}})();