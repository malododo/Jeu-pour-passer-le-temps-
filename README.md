# Ligne d'Horizon

Jeu de gestion de transports en 3D (bus, trains, bateaux, avions) inspiré de Transport Fever, pensé pour le téléphone en mode paysage.

## Installer sur Android

1. Ouvre l'onglet **Releases** du dépôt depuis ton téléphone.
2. Télécharge le fichier `LigneHorizon-vXX.apk` de la dernière version.
3. Ouvre-le et autorise l'installation depuis cette source.

Chaque envoi sur la branche `main` fabrique automatiquement un nouvel APK (onglet **Actions**). Les mises à jour s'installent par-dessus l'ancienne version, les sauvegardes sont conservées.

## Organisation

- `web/` : le jeu (HTML et JavaScript, moteur WebGL2 maison, sans dépendance).
- `android/` : l'application Android qui affiche le jeu en plein écran.
- `.github/workflows/apk.yml` : fabrication automatique de l'APK.

Pour jouer sur ordinateur : ouvre `web/index.html` dans un navigateur récent.
