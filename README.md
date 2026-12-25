# URHC Connect

Version reconstruite avec le catalogue initial de 4 444 vidéos, les contenus institutionnels communiqués et un espace de gestion distinct.

## Lancer

Depuis le dossier parent du projet, exécuter

```powershell
python -m http.server 8765 --bind 127.0.0.1 --directory urhc-connect
```

Ouvrir `http://127.0.0.1:8765/index.html`. L’administration se trouve à `http://127.0.0.1:8765/administration.html`. Aucun lien vers l’administration n’apparaît dans la navigation publique.

## Catalogue

`catalog.js` contient les 4 444 fiches du CSV. Elles sont visibles dès le premier affichage. La bibliothèque permet de rechercher, filtrer, trier et parcourir les résultats par pages. Les fiches de Music et Prédications utilisent les catégories du recensement et les groupes repérés dans les titres. Les groupes et rythmes déduits des titres peuvent être corrigés dans l’administration.

Dans l’administration, ouvrir Catalogue, rechercher une fiche et choisir Modifier. La case Masquer retire la fiche des pages publiques. Elle reste disponible dans le filtre Masqués pour pouvoir la réafficher. Les titres, catégories, groupes, rythmes, années, paroisses, régions, intervenants, langues et miniatures sont modifiables.

Pour reconstruire le catalogue à partir du CSV original situé dans le dossier parent, lancer `python urhc-connect/build_catalog.py`. `build_pages.py` régénère les pages HTML.

## Administration et services

La connexion utilise Firebase Authentication. Les modifications partagées sont enregistrées dans la collection `urhc_editorial` de Firestore. La lecture et les écritures distantes dépendent des autorisations du projet Firebase. L’accès aux propositions utilise `urhc_submissions`. Les paramètres publics communiqués figurent dans `services.js`. Le téléversement Cloudinary utilise l’environnement et le preset fournis.

Le bouton « Ouvrir l’éditeur local » permet de tester les modifications dans ce navigateur. Elles restent sur cet appareil. Pour publier des changements partagés, utiliser la connexion Firebase et vérifier le résultat de chaque enregistrement. La connexion réelle et les autorisations de votre projet n’ont pas été testées avec un compte administrateur. Faire valider les accès et le fonctionnement du service avant toute mise en production.

## Pages

L’accueil, URHC TV, Music, Prédications, Bibliothèque, Actualités, Événements, Histoire, Vision, Direction pastorale, Ministères, Témoignages, Régions et paroisses, Agenda, Parcours, Communauté, Solidarité, Dons, Contact, Connexion, Profil, Fiche média et Programmation disposent de leurs pages HTML.

Les informations institutionnelles de départ proviennent du texte supplémentaire communiqué. Les coordonnées et noms des responsables absents du texte restent à renseigner. Les publications éditoriales se modifient depuis Pages éditoriales. L’identité permet de renseigner le logo officiel et une adresse audio autorisée. Le son démarre sur action du visiteur.

## Lecture

Les fiches de prédication proposent un lecteur intégré lorsque YouTube autorise l’intégration. Les autres liens YouTube ouvrent le lecteur d’origine. Les fichiers audio et vidéo fournis par les responsables peuvent être téléversés vers Cloudinary et lus depuis leur fiche. URHC TV peut enchaîner les programmes lisibles et lire en boucle les fichiers locaux sélectionnés. Le direct officiel se renseigne dans TV et programmation.

Les compteurs affichés sur les fiches YouTube sont ceux du recensement. Les mentions J’aime de cette version sont conservées dans le navigateur. Les statistiques globales, paiements et parcours de don restent à connecter à des services de production.

### Démarrage automatique et fichiers originaux

URHC TV démarre automatiquement une boucle silencieuse de programmes intégrables. Le bouton « Activer le son » permet de rétablir le son. Si le navigateur ou YouTube bloque la lecture, le lecteur affiche son état et propose de reprendre. La lecture intégrée dépend aussi des autorisations d’intégration du propriétaire de chaque vidéo.

Les fiches de prédication, enseignement, conférence et autres catégories non musicales prises en charge proposent la lecture sur le site. Pour lire et télécharger un enregistrement musical ou un autre média dont l’Église dispose des droits, ajouter son fichier original dans `urhc-connect/assets/` ou le téléverser dans Cloudinary. Dans Modifier la fiche, renseigner par exemple `assets/medias/mon-enregistrement.mp4` ou l’adresse Cloudinary dans le champ du fichier original. La fiche propose alors la lecture et le téléchargement de ce fichier.

Pour la musique d’accueil, placer un fichier autorisé dans `assets/accueil.mp3`. Dans Administration, Identité et accueil, saisir `assets/accueil.mp3` puis enregistrer. Une adresse Cloudinary peut aussi être utilisée. Le navigateur peut demander un clic sur « Son » avant de jouer une musique audible.

### Local ou hébergé

Le serveur HTTP local suffit pour les pages, le catalogue, la recherche, les modifications locales et les fichiers présents dans `assets/`. Les miniatures distantes et la lecture YouTube nécessitent Internet. Firebase et Cloudinary nécessitent également une connexion et leurs services configurés. Une fois le site hébergé, les fichiers locaux doivent être inclus dans le déploiement. Les modifications du mode local restent propres au navigateur utilisé.

## Vérifications

Les pages d’accueil, Music et administration ont été ouvertes dans un navigateur. Le catalogue de 4 444 fiches, le tableau de bord local et le formulaire de modification ont été affichés. Les services Firebase, Cloudinary et la lecture YouTube n’ont pas été validés avec vos comptes. Les pages sont adaptées aux écrans étroits par CSS.
