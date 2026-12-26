# Profilio

Profil personnel plein écran avec décor nocturne, carte centrale et éditeur en direct.

## Démarrer

Ouvre `index.html` dans ton navigateur ou lance un serveur local avec Node.js.

```powershell
node server.js
```

Puis ouvre [http://127.0.0.1:4173](http://127.0.0.1:4173). Arrête le serveur avec `Ctrl+C`.

## Personnaliser

Pour mettre à jour ton lien court personnel, double-clique sur **Profilio - ouvrir.cmd** dans ce dossier. L’éditeur s’ouvre dans ton navigateur. Clique sur **Personnaliser**, puis **Mettre à jour mon lien** et **Publier**. Le lien reste [profilio / hayato](https://hayato3akuma-prog.github.io/Profilio/p/hayato/). GitHub Pages peut prendre quelques minutes pour afficher les changements.

Cette publication utilise Git et le dépôt GitHub local déjà connecté. Node.js et Git doivent être installés. Si tu ouvres le dossier de l’application depuis `profilio-publish/mes projet`, le dépôt parent est utilisé. Dans le dossier de travail initial, le dossier `profilio-publish` doit être présent.

Clique sur **Personnaliser** pour modifier le pseudo, la bio, l’avatar, le badge, les liens et le décor. Tu peux importer une image, choisir une couleur, activer les particules et régler l’opacité du verre dans **Décor**. **Enregistrer** conserve le profil dans ce navigateur. Les liens de départ ouvrent les sites des plateformes et peuvent être remplacés par tes propres liens.

Clique sur **Partager** pour choisir le nom du lien et copier une version du profil. Le lien contient les données du profil au moment de sa création. Après une modification, crée un nouveau lien. Pour que d’autres personnes puissent l’ouvrir, le site doit être hébergé sur une adresse accessible publiquement. Une adresse `localhost` ou un fichier local fonctionne uniquement sur ton appareil. Les images intégrées peuvent rendre le lien très long.

Les GIF animés peuvent être importés comme avatar ou fond, ou ajoutés avec leur lien HTTPS direct se terminant par `.gif`. Les GIF ajoutés par lien restent hébergés chez leur fournisseur. Pour les gros fichiers, privilégie un lien direct ou l’export HTML. La sauvegarde locale utilise aussi IndexedDB si le stockage habituel est plein.

**Exporter** crée une page HTML autonome du profil, avec ses images intégrées. Tu peux ouvrir ce fichier ou l’héberger ailleurs. La sauvegarde locale ne publie pas de page sur Internet.

Après modification de `landscape.svg`, `avatar.svg` ou `profile.css`, lance `node build-assets.cjs` pour actualiser les ressources intégrées à l’export.
