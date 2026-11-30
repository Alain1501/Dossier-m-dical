(function(){try{

async function loadData() {
  const spinner = document.getElementById('spinner');
  spinner.style.display = 'block'; // Afficher le spinner
  const normalizeText = (text) => {
    if (!text) return '';
    return text
      .normalize("NFD")               // Separate base letters from their accents
      .replace(/[\u0300-\u036f]/g, "") // Remove the accent marks
      .toUpperCase();                 // Convert to uppercase for case-insensitivity
  };
  try {
    const response = await fetch('https://raw.githubusercontent.com/djibe/recommandations-medicales/refs/heads/master/static/data/bdpm-search.json');
    const data = await response.json();
    const medicationList = document.getElementById('medication-list');
    const searchInput = document.getElementById('search-input-med');
    const resultCount = document.getElementById('result-count');
    const noResults = document.getElementById('no-results');
    data.forEach(item => {
      const a = document.createElement('a');
      if (item.procedure === 'Procédure centralisée') {
        a.href = `https://base-donnees-publique.medicaments.gouv.fr/medicament/${item.cis}/extrait#tab-rcp-et-notice`;
      } else {
        a.href = `https://base-donnees-publique.medicaments.gouv.fr/medicament/${item.cis}/extrait#tab-rcp`;
      }
      a.textContent = item.libelle;
      a.target = "_blank";
      a.classList.add('list-group-item', 'list-group-item-action');
      a.dataset.dci = item.dci;
      medicationList.appendChild(a);
    });
    searchInput.addEventListener('input', () => {
      const filter = normalizeText(searchInput.value.trim());
      const li = medicationList.getElementsByTagName('a');
      let count = 0;
      for (let i = 0; i < li.length; i++) {
        const libelle = li[i].textContent || li[i].innerText;
        const dci = li[i].dataset.dci;
        const normalizedLibelle = normalizeText(libelle);
        const normalizedDci = normalizeText(dci);
        if (normalizedLibelle.indexOf(filter) > -1 || normalizedDci.indexOf(filter) > -1) {
          li[i].style.display = "";
          count++;
        } else {
          li[i].style.display = "none";
        }
      }
      resultCount.textContent = count; // Mettre à jour le compteur
      if (count === 0) {
        noResults.style.display = "block";
      } else {
        noResults.style.display = "none";
      }
    });
  } catch (error) {
    console.error('Erreur lors du chargement des données :', error);
  } finally {
    spinner.style.display = 'none'; // Masquer le spinner
  }
}
loadData();

}catch(e){console.error("Script de la fiche recommandations/monographies-medicaments",e);}})();