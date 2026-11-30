(function(){try{

  document.getElementById('btn-table-fullscreen').addEventListener('click', function() {
    const innerDiv = document.querySelector('.table-fullscreen');
    if (!innerDiv) {
      console.error("Table not found.");
      return;
    }
    const targetWrapper = innerDiv.closest('div.data-table');
    if (!targetWrapper) {
      console.error("Parent wrapper not found.");
      return;
    }
    const newTab = window.open('about:blank', '_blank');
    let styles = '';
    for (const stylesheet of document.styleSheets) {
      try {
        for (const rule of stylesheet.cssRules) {
          styles += rule.cssText;
        }
      } catch (e) { 
      }
    } 
    newTab.document.write(`
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Tableau en plein page</title>
        <style>
          ${styles}
          body {
            font-family: 'Roboto', system-ui, -apple-system, sans-serif;
            padding: 40px;
            background-color: #fff;
          }
        </style>
      </head>
      <body>
        ${targetWrapper.outerHTML}
      </body>
      </html>
    `);
    newTab.document.close();
  });

}catch(e){console.error("Script de la fiche recommandations/allergie-penicilline-antibiotiques",e);}})();