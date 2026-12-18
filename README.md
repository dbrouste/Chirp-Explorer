# Chirp Explorer

Explorez les paramètres acoustiques de cris de chauves-souris à partir d’un ou plusieurs CSV. Chaque point représente un chirp. Vous pouvez comparer des enregistrements en 2D ou 3D, sélectionner des points au lasso et étudier leurs ressemblances avec la PCA, UMAP ou t-SNE.

## Premier essai

1. Téléchargez [le dépôt au format ZIP](https://github.com/dbrouste/Chirp-Explorer/archive/refs/heads/main.zip) et décompressez-le.
2. Ouvrez **index.html** dans un navigateur récent. Le navigateur traite les CSV localement. Une connexion Internet est nécessaire pour charger les bibliothèques JavaScript.
3. Dans **Charger un ou plusieurs CSV**, choisissez [exemple.csv](exemple.csv). Ce fichier contient 11 chirps fictifs.
4. Saisissez **80** dans **Confiance minimale**, puis validez. Il reste **8 chirps**. Le score égal à 80 est inclus.
5. Pour la vue 3D, choisissez `duration_ms`, `f_start_khz` et `f_end_khz` comme axes. Survolez un point pour retrouver son enregistrement.

## Comparer plusieurs exports

Sélectionnez les fichiers ensemble avec Ctrl sous Windows ou Linux, Cmd sous macOS, ou Maj pour une plage. Chaque nouvelle sélection remplace la précédente. Si la lecture d’un fichier échoue, l’explorateur indique son nom et conserve les données précédentes.

Les lignes sont réunies sans dédoublonnage. Les colonnes sont associées par nom, quel que soit leur ordre. Vérifiez que les unités correspondent entre exports. En mode multifichier, les infobulles 3D indiquent le CSV d’origine.

Utilisez un CSV avec en-têtes et une ligne par chirp, par exemple un export de paramètres de [Bat-Acoustic-Analyser](https://github.com/dbrouste/Bat-Acoustic-Analyser). Les colonnes suivantes sont utiles pour explorer les données.

| Colonne | Usage |
| --- | --- |
| `wav`, `chirp_id` | Retrouver le fichier audio et le chirp |
| `duration_ms` | Durée en millisecondes |
| `f_start_khz`, `f_end_khz` | Fréquences initiale et finale en kHz |
| `harmonic_order` | Filtrer la fondamentale H1 ou les harmoniques H2, H3… |
| `confidence_score` | Filtrer sur la concordance locale, de 0 à 100 |
| `species` | Distinguer les espèces par couleur si elles sont renseignées |

## Interpréter les filtres

L’explorateur lit le score fourni dans le CSV. Il ne le recalcule pas lors du regroupement des fichiers. Le score de Bat-Acoustic-Analyser mesure la ressemblance du contour fréquentiel avec les chirps voisins du même rang harmonique dans un WAV. Si un chirp isolé diffère fortement de deux voisins qui se ressemblent, ces voisins sont comparés directement. Un score faible peut aussi signaler une variation biologique réelle.

Laissez le seuil vide pour inclure les chirps sans score. Tout seuil renseigné, même zéro, les exclut. Si aucun CSV ne contient la colonne, le filtre reste masqué.

Les filtres de confiance et de rang harmonique se combinent. Utilisez ensuite le lasso 2D pour limiter les analyses à une sélection. Après un changement de filtre, relancez les projections.

## Choisir une analyse

- **PCA (ACP)** permet d’examiner quelles variables contribuent le plus aux axes de variation.
- **UMAP et t-SNE** permettent d’explorer les voisinages entre chirps. Essayez plusieurs réglages avant d’interpréter un groupe.
- **DBSCAN** permet de repérer des regroupements sur la projection UMAP. Une séparation visuelle ne suffit pas à identifier une espèce.

## Tests

Avec Node.js installé, exécutez ces commandes à la racine du dépôt.

```sh
npm install --no-save --no-package-lock papaparse@5.4.1
node --test tests/test_chirp_explorer.cjs
```

Les tests couvrent les filtres, la sélection, la lecture de plusieurs CSV et le rejet d’un fichier mal formé.
