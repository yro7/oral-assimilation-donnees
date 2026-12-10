/**
 * Met à jour les images des slides depuis le dossier figs/ du dépôt GitHub.
 *
 * Une image est liée à une figure par son texte alternatif (champ Titre) :
 *     figs/tp1_04_impact_R.png
 * Seules les images ainsi marquées sont modifiées.
 */
const DEPOT = 'https://raw.githubusercontent.com/yro7/oral-assimilation-donnees/main/';

// Images déjà présentes dans les slides ; sert une seule fois, dans installer().
const LIENS = {
  'SLIDES_API1834408160_0': 'tp1_01_reference_ebauche_kf.png',   // slide 3
  'SLIDES_API757289535_0':  'tp1_02_impact_reseau_H.png',        // slide 4
  'SLIDES_API978961137_0':  'tp1_04_impact_R.png',               // slide 5
  'SLIDES_API1305620794_0': 'tp1_07_rang_Pf_et_cout.png',        // slide 6
  'SLIDES_API162305230_0':  'tp2_02_enkf_vs_etkf_Nmem.png',      // slide 7
  'SLIDES_API1273982432_0': 'tp2_03_impact_inflation.png',       // slide 8
  'SLIDES_API816293718_0':  'tp2_04_impact_obs_H_dt.png',        // slide 9
  'SLIDES_API816293718_1':  'tp3_02_localisation_matrices.png',  // slide 10
  'SLIDES_API816293718_2':  'tp3_03_courbe_U_crad_Nens.png',     // slide 11
  'SLIDES_API816293718_3':  'tp3_04_lorenz96_localisation.png',  // slide 12
};

function onOpen() {
  SlidesApp.getUi().createMenu('Figures')
    .addItem('Actualiser depuis GitHub', 'actualiser')
    .addToUi();
}

/** À lancer une seule fois : marque les images, puis vérifie GitHub toutes les 5 min. */
function installer() {
  // Identifiant mémorisé dans Google, pour ne pas l'écrire dans le dépôt.
  PropertiesService.getScriptProperties()
    .setProperty('PRESENTATION', SlidesApp.getActivePresentation().getId());
  images_().forEach(function (img) {
    const nom = LIENS[img.getObjectId()];
    if (nom) img.setTitle('figs/' + nom);
  });
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'actualiser') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('actualiser').timeBased().everyMinutes(5).create();
  actualiser();
}

/** Remplace uniquement les images dont le fichier a changé sur GitHub. */
function actualiser() {
  const props = PropertiesService.getScriptProperties();
  const erreurs = [];
  images_().forEach(function (img) {
    const chemin = img.getTitle();
    if (!/^figs\/[\w.-]+\.png$/.test(chemin)) return;
    try {
      // L'ETag identifie la version déjà dans les slides : GitHub répond 304 si rien n'a changé.
      const cle = img.getObjectId() + '|' + chemin;
      const etag = props.getProperty(cle);
      const rep = UrlFetchApp.fetch(DEPOT + chemin, {
        headers: etag ? { 'If-None-Match': etag } : {},
        muteHttpExceptions: true,
      });
      const code = rep.getResponseCode();
      if (code === 304) return;
      if (code !== 200) throw new Error('HTTP ' + code);

      const h = rep.getHeaders();
      const nouvelEtag = h['ETag'] || h['Etag'] || h['etag'];
      if (etag && nouvelEtag === etag) return;

      img.replace(rep.getBlob().setContentType('image/png'));
      img.setTitle(chemin);
      if (nouvelEtag) props.setProperty(cle, nouvelEtag);
      console.log('Mise à jour : ' + chemin);
    } catch (e) {
      erreurs.push(chemin + ' : ' + e.message);
    }
  });
  if (erreurs.length) throw new Error(erreurs.join('\n'));
}

function images_() {
  const res = [];
  const id = PropertiesService.getScriptProperties().getProperty('PRESENTATION');
  SlidesApp.openById(id).getSlides().forEach(function (s) {
    s.getImages().forEach(function (i) { res.push(i); });
  });
  return res;
}
