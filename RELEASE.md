# Release sur les stores (phase de test)

L'app est construite par **EAS Build** (service cloud d'Expo) et envoyée aux testeurs par
**EAS Submit** :

- Android : piste de **test interne** Google Play (liste de testeurs par e-mail, sans review) ;
- iOS : **TestFlight** (à activer quand le compte Apple Developer existe).

Les builds de store parlent au back de prod en HTTPS (`https://api.gearconnect.fr/api`, cf.
`src/config/env.ts`). Le HTTP en clair n'est autorisé qu'en build local (`app.config.js`).

## Automatique : push sur `main`

Le workflow [`.github/workflows/release.yml`](.github/workflows/release.yml) se lance à chaque
push sur `main` :

1. lint, format, tests ;
2. `eas build --profile production --auto-submit` : build Android (et iOS si
   `IOS_RELEASE_ENABLED=true`), puis envoi automatique aux testeurs.

Lancement manuel : onglet **Actions** > **Release stores** > **Run workflow** (choix de la
plateforme).

Le suivi détaillé (logs de build, soumissions) est sur expo.dev, projet `gearconnect-mobile-v2`.

## Versions

- `expo.version` dans `app.json` = version affichée aux utilisateurs (ex. `1.0.0`) : à monter à la
  main avant une nouvelle version.
- Les numéros de build (`versionCode` Android, `buildNumber` iOS) sont gérés par EAS
  (`appVersionSource: remote`) et incrémentés à chaque build `production`.

## Secrets et variables

Le repo est **public** : aucun secret ni identifiant de store dans le code.

| Où | Nom | Rôle |
|---|---|---|
| GitHub > Settings > Secrets > Actions | `EXPO_TOKEN` | Jeton d'accès expo.dev (Account settings > Access tokens) |
| GitHub > Settings > Variables > Actions | `IOS_RELEASE_ENABLED` | `true` pour inclure iOS dans la release automatique |
| EAS > Environment variables (`preview`, `production`) | `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clé publique Clerk |
| EAS > Environment variables (`preview`, `production`) | `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY` | Clé Google Maps (carte Android), voir plus bas |
| EAS > Credentials | keystore Android, compte de service Google, certificats et clé App Store Connect | Signature et envoi aux stores |

## Mise en place (une seule fois)

### Android

1. Play Console : l'app **GearConnect** (package `com.gearconnect.app`) existe déjà. C'est la
   fiche de l'ancienne appli v1, que la v2 reprend.
   - La v2 doit être signée avec la même clé d'import que la v1. Cette clé a été copiée dans les
     credentials EAS du projet (`eas credentials -p android` pour la voir).
   - Les numéros de version de la v2 démarrent à 100, car la v1 est montée jusqu'à 12.
2. Google exige que le premier envoi d'une app se fasse à la main. C'est déjà fait (envois de la
   v1), donc `eas submit` peut envoyer directement.
3. Test interne > Testeurs : créer la liste d'e-mails, puis partager le lien d'inscription.
4. Envoi automatique : créer un compte de service Google Cloud avec accès à l'app dans la Play
   Console (Utilisateurs et autorisations), puis l'ajouter avec
   `eas credentials -p android` > Google Service Account.

### Clé Google Maps (carte Android)

Sans clé, l'app remplace la carte par la liste des événements. Pour afficher la carte :

1. Google Cloud Console : activer **Maps SDK for Android**, puis créer une clé d'API limitée à cette
   API et aux applications Android `com.gearconnect.app`. Ajouter une ligne par signature :
   - app installée depuis Google Play : SHA-1 de la **clé de signature d'application** (Play Console >
     Protégé avec Play > Protection Play Store > Gérer la signature d'application Play), pas celui de la
     clé d'import ;
   - APK `preview` : SHA-1 affiché par `eas credentials -p android` ;
   - build local : `cd android && ./gradlew signingReport`.
2. Mettre la clé dans `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY` : variables EAS (`preview` et `production`) et
   `.env` local.
3. **Refaire le build** : la clé est inscrite dans l'app à la construction. Relancer seulement Metro
   ferme l'app en ouvrant la carte.

### iOS (quand le compte Apple Developer est actif)

1. `eas build -p ios --profile production` en interactif (connexion Apple) : EAS crée l'App ID,
   le certificat de distribution et le profil.
2. `eas submit -p ios` en interactif : crée l'app dans App Store Connect et la clé API utilisée
   ensuite par la CI. Reporter l'`ascAppId` obtenu dans `eas.json` (`submit.production.ios`).
3. TestFlight : créer un groupe de testeurs externes (invitation par e-mail). Le premier build est
   relu par Apple : fournir un compte de démo pour la connexion.
4. GitHub : variable `IOS_RELEASE_ENABLED=true`.

## En local après ce changement

Le package Android / bundle iOS est passé de `com.anonymous.gearconnectmobilev2` à
`com.gearconnect.app` : régénérer les dossiers natifs avec `bunx expo prebuild --clean` (l'ancienne
app de dev installée sur l'émulateur ou le téléphone reste à part et peut être désinstallée).
