(function(){try{

    const jsonUrl = '/data/adaptation-antibiotiques-fonction-renale.json';
    // Formater le nom des stades
    function formaterStade(stadeKey) {
        switch (stadeKey) {
          case 'stage_1':
            return 'DFG normal (≥ 90)';
            break;
          case 'stage_2':
            return 'MRC stade 2 (60-89)';
            break;
          case 'stage_3':
            return 'IRC modérée (30-59)';
            break;
          case 'stage_4':
            return 'IRC sévère (15-29)';
            break;
          case 'stage_5':
            return 'IRC terminale (&lt; 15)';
            break;
        }
    }
    async function chargerEtAfficherDonnees() {
        const conteneur = document.getElementById('resultats-container');
        try {
            const reponse = await fetch(jsonUrl);
            if (!reponse.ok) throw new Error(`Erreur HTTP: ${reponse.status}`);
            const donnees = await reponse.json();
            conteneur.innerHTML = '';
            // Niveau 1 : Parcourir les antibiotiques
            for (const [nomAntibio, voies] of Object.entries(donnees)) {
                // Ignorer les propriétés qui ne sont pas des objets (sécurité)
                if (typeof voies !== 'object' || voies === null) continue;
                let antibioHTML = `
                    <div class="card card-body m-2">
                        <h3 class="typography-headline-4">${nomAntibio}</h3>
                `;
                // Niveau 2 : Parcourir les voies d'administration (PO, IV, etc.)
                for (const [voie, schemas] of Object.entries(voies)) {
                    antibioHTML += `
                        <div class="voie-section">
                            <p class="typography-headline-4 m-2"><span class="badge" style="background-color: var(--primary-light)">Voie ${voie}</span></p>
                    `;
                    // Niveau 3 : Parcourir les schémas posologiques (3 g/j, 100 mg/kg/j, etc.)
                    for (const [schema, details] of Object.entries(schemas)) {
                        let maxBadge = details.max ? `<span class="badge badge-secondary" style="font-size: 0.875rem;
  font-weight: 400;">Max ${details.max}</span>` : '';
                        let lignesTableau = '';
                        // Niveau 4 : Parcourir les stades (stage_1, stage_2...)
                        for (const [cle, valeur] of Object.entries(details)) {
                            if (cle !== 'max') {
                                lignesTableau += `
                                    <tr>
                                        <th scope="row">${formaterStade(cle)}</th>
                                        <td>${valeur}</td>
                                    </tr>
                                `;
                            }
                        }
                        antibioHTML += `
                            <div class="data-table d-flex m-2" style="width: fit-content">
                                <div class="typography-headline-6 d-flex justify-content-between p-3">
                                    <span>Schéma : ${schema}</span>
                                    ${maxBadge}
                                </div>
                                <table class="table table-wrap">
                                    <tbody>
                                        ${lignesTableau}
                                    </tbody>
                                </table>
                            </div>
                        `;
                    }
                    antibioHTML += `</div>`; // Fin voie-section
                }
                antibioHTML += `</div>`; // Fin antibio-section
                conteneur.insertAdjacentHTML('beforeend', antibioHTML);
            }
        } catch (erreur) {
            console.error("Erreur :", erreur);
            conteneur.innerHTML = `<p class="error">Impossible de charger les données. Vérifiez que votre serveur local tourne et que le chemin du fichier est correct.</p>`;
        }
    }
    window.__dmReady( chargerEtAfficherDonnees);

}catch(e){console.error("Script de la fiche recommandations/adaptation-antibiotiques-fonction-renale",e);}})();
(function(){try{

        const searchInput = document.getElementById('search-input-atb');
        const container = document.getElementById('resultats-container');
        // We target the parent items of the h3 tags to hide the whole block
        const resultItems = container.getElementsByClassName('card');
        searchInput.addEventListener('keyup', (e) => {
            const term = e.target.value.toLowerCase();
            // Loop through each item block
            Array.from(resultItems).forEach(item => {
                const title = item.querySelector('h3').textContent;
                // If the term exists in the title, show it; otherwise, hide it
                if (title.toLowerCase().indexOf(term) !== -1) {
                    item.style.display = 'block';
                } else {
                    item.style.display = 'none';
                }
            });
        });

}catch(e){console.error("Script de la fiche recommandations/adaptation-antibiotiques-fonction-renale",e);}})();