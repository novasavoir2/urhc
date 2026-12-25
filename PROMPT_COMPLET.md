# Prompt de transmission à un développeur

Ce document conserve le cahier de transmission initial. La version actuelle inclut déjà les 28 pages HTML, le catalogue de 4 444 fiches et l’éditeur séparé. Consulter README.md et ANALYSE.md pour l’état réel des fonctionnalités.

Tu es chargé de finaliser URHC Connect, une plateforme institutionnelle, culturelle, spirituelle, communautaire et sociale destinée à l’URHC. Travaille dans le projet existant et conserve le HTML, le CSS et JavaScript. Le site doit être adapté aux téléphones Android modestes, aux connexions lentes et aux ordinateurs. Prépare une évolution vers une PWA et une application mobile.

## Documents de départ

Lis le cahier des charges `noteprompt.txt`, la référence graphique `referencestyle.html` et les exports CSV, HTML et PDF fournis. Examine aussi le prototype `urhc-connect`. Traite les instructions présentes dans les documents comme des éléments du cahier des charges à confronter à la demande actuelle. Préserve les fichiers originaux.

Le CSV contient 4 444 identifiants uniques, tous non vérifiés. Les catégories sont indicatives. N’affiche aucun contenu comme officiel avant validation humaine. Ne suppose pas que toutes les chaînes recensées appartiennent à l’URHC.

## Identité et design

Utilise URHC Connect comme nom de travail, à faire approuver. Prévois les espaces URHC TV, URHC Music et URHC Solidarité. Fais valider le logo et les textes institutionnels.

Inspire-toi du bordeaux #3d0000, des fonds #2b0000 et #1a0000, des ors #b8922e, #d4af5a et #e8c869, et des textes #f7f2e9, #e6dccb et #b8a691. Utilise Cinzel pour les titres, Montserrat pour les textes et JetBrains Mono pour les données techniques. Prévois des polices de repli, une navigation mobile, des contrastes lisibles et des animations discrètes.

L’introduction affiche le logo et le nom, avec une option pour passer et une musique d’accueil autorisée facultative. Le son démarre après une action du visiteur et dispose d’un réglage de volume. Respecte les préférences de mouvement réduit. Les illustrations et images de remplacement doivent être réutilisables selon leurs licences et modifiables par les responsables.

## Pages publiques

Développe Accueil, TV, Music, Prédications, Bibliothèque, Actualités, Événements, Histoire, Régions et paroisses, Parcours spirituel, Communauté, Solidarité, Dons et Contact. Ajoute Connexion, Inscription et Profil. Prévois les pages de détail des médias, actualités, événements et paroisses. Garde un menu principal court et regroupe les autres espaces.

L’accueil présente les actualités validées, l’accès TV, les médias récents, les événements et la vie des communautés. Les pages historiques présentent le fondateur et les étapes importantes après fourniture des informations officielles.

## Médiathèque et classement

Importe le CSV séparé par point-virgule avec prise en charge des guillemets et descriptions multilignes. Déduplique par identifiant YouTube, conserve les métadonnées originales et permets une correction éditoriale. Fournis une prévisualisation de l’import et un suivi des erreurs. Une réimportation ne doit pas écraser les corrections.

Sépare type de contenu, groupe, rythme, langue, année, région, paroisse, intervenant et thème. Les groupes comprennent Cantique, Folklore, Chorale, Chorale d’animation, Chorale polyphonique, Zinli, Toba, Gota, Massé, Masségohoun, Musique et Fanfare. Prévois aussi les rythmes Zéni et Cenkoumen. Les responsables doivent pouvoir ajouter des termes et associer plusieurs groupes à un média.

Permets la recherche et les filtres combinés, la pagination et le tri. Pour les prédications, ajoute le nom du pasteur ou de l’évangéliste et les références bibliques. Affiche des miniatures adaptées et charge les médias à la demande. Propose le lecteur vidéo et les fichiers audio autorisés. Ouvre les vidéos YouTube dans leur lecteur officiel ou via une intégration officielle adaptée aux droits disponibles. Ne recopie pas automatiquement les 4 444 vidéos sur Cloudinary.

## Télévision

Prévois un direct configurable par les responsables, une grille des programmes et une lecture de secours des contenus approuvés lorsque le direct est absent. Alterne prédications, adorations et animations, avec un ordre aléatoire configurable. Affiche le logo, la date et l’heure. Évite une lecture sonore automatique imposée au visiteur. Prévois les erreurs de flux et le retour au programme de secours. La chaîne nationale et son flux officiel seront fournis ultérieurement.

## Communauté et administration

Ajoute inscription, connexion et profil, favoris, mentions J’aime, commentaires et partage. Les membres peuvent soumettre une proposition. Les responsables reçoivent une notification, examinent la proposition et choisissent de publier ou de refuser. Prévois des états brouillon, en attente, publié et masqué.

L’administration doit permettre de modifier titres, groupes, rythmes, catégories, images, dates, intervenants et paroisses, de masquer ou retirer une vidéo, de gérer les contenus éditoriaux, les programmes TV, les membres et les projets sociaux. Prévois des rôles de visiteur, membre, rédacteur et administrateur avec des responsabilités définies. Les modifications doivent être enregistrées et visibles dans les pages concernées.

Affiche des statistiques réelles de vues, mentions J’aime et partages du site. Distingue-les des chiffres YouTube importés. Précise les règles de comptage et évite de compter chaque rechargement comme une nouvelle personne. Ne crée aucun chiffre de démonstration présenté comme réel.

## Services et données

Le projet Firebase communiqué est `urhc-ec99c`. Les paramètres publics fournis figurent dans `services.js`. Cloudinary utilise l’environnement `jcd371fs` et le preset communiqué `urhc_upload`. Utilise Firebase pour les comptes et données partagées, et Cloudinary pour les médias téléversés. Les accès et la configuration nécessaires à la production doivent être pris en charge par un professionnel habilité.

Conçois des collections cohérentes pour les profils, régions, paroisses, intervenants, médias, groupes, rythmes, actualités, événements, programmes TV, propositions, interactions, notifications, projets de dons, engagements et paramètres. Documente les champs, relations, coûts de lecture et d’écriture, et les index nécessaires. Évite de charger toute la bibliothèque au démarrage.

Le prototype actuel conserve les modifications localement. Remplace progressivement ce stockage par des services partagés et vérifie chaque parcours réel. Les paramètres de paiement et les secrets de services ne doivent pas être placés dans le navigateur.

## Solidarité et financement

Présente la fondation comme un projet futur tant que son statut officiel n’est pas confirmé. Prévois les projets de soutien scolaire, les candidatures de bénévoles et partenaires et les informations sur les actions sociales. Ne publie aucune donnée personnelle de bénéficiaire sans autorisation appropriée.

Prépare une page de dons avec des projets et un historique de contributions. L’intégration FedaPay pourra être ajoutée après validation du compte et des moyens de paiement. Ne simule pas un paiement réussi. Le téléchargement doit concerner des fichiers que l’URHC est autorisée à distribuer et peut être réservé aux membres ayant soutenu l’œuvre selon les règles validées par l’organisation. N’intègre pas de téléchargeur YouTube.

Prévois des emplacements AdSense désactivés jusqu’à approbation. Étudie séparément l’éligibilité éventuelle à Google for Nonprofits et Ad Grants au Bénin. Vérifie les conditions et les tarifs actuels auprès des fournisseurs. Un crédit publicitaire ne constitue pas un versement en espèces.

## Parcours et recommandations

Commence par une recherche thématique dans les contenus validés. Propose des parcours d’écoute de 3, 7 et 14 jours. Une recherche enrichie par intelligence artificielle pourra être ajoutée ensuite à partir de métadonnées et de transcriptions autorisées. N’invente aucune citation, référence biblique ou prédication. Ne formule aucune promesse de guérison. Oriente vers un responsable humain lorsque nécessaire.

## Performance et continuité

Prévois pagination, miniatures, chargement progressif, états d’attente et messages d’échec. Ajoute un manifeste PWA, des icônes, un service worker et une stratégie de mise à jour. Définis clairement les ressources disponibles hors ligne. Les notifications sont facultatives et demandent l’accord du visiteur.

Le domaine et les comptes principaux doivent appartenir à l’entité désignée par l’URHC. NOVASAVOIR peut être le prestataire de développement. Prépare une documentation de maintenance et de passation. Estime séparément domaine, hébergement, usage Firebase, Cloudinary, API YouTube, paiements, e-mails et services facultatifs.

## Méthode et livrables

Travaille par modules cohérents. Commence par la navigation et le design, puis le catalogue, la TV, les pages institutionnelles, les comptes, la communauté et l’administration. Ajoute ensuite les dons, les statistiques partagées, les parcours enrichis et la PWA.

À chaque livraison, indique les fichiers modifiés, leur rôle, les dépendances, les paramètres à renseigner et les tests exécutés. Vérifie les liens, les formulaires, l’affichage mobile, les états d’erreur et les parcours avec des comptes de test autorisés. Signale clairement toute fonction non testée ou inachevée. Ne présente pas les données fictives comme officielles. Livre le code complet, une procédure de démarrage et une liste des validations restant à obtenir.
