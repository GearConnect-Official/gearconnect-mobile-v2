/**
 * Patchs idempotents de @clerk/expo, lancés en postinstall pour survivre aux `bun install`
 * (en local comme sur EAS Build).
 *
 * 1. Expo Go — @clerk/expo@3.4.x embarque des modules natifs (ClerkExpo, ClerkGoogleSignIn).
 *    Sur Android, les specs font `requireNativeModule(...)` qui **throw** quand le
 *    natif est absent (cas d'Expo Go) → crash de toute l'app au démarrage.
 *    On entoure ces appels d'un try/catch : Clerk retombe alors proprement en mode
 *    JS pur (l'auth/getToken fonctionnent, ils sont réseau). Sans effet sur un dev
 *    build (le natif existe, le try réussit).
 *
 * 2. Build Android — @clerk/expo@3.7.x importe `androidx.savedstate.compose`
 *    (ClerkComposeNativeViewHost.kt) sans déclarer la dépendance qui le fournit :
 *    `:clerk-expo:compileReleaseKotlin` échoue (« Unresolved reference 'compose' »).
 *    On ajoute `androidx.savedstate:savedstate-compose` à son build.gradle.
 */
const fs = require('node:fs');
const path = require('node:path');

const CLERK_DIR = path.join(__dirname, '..', 'node_modules', '@clerk', 'expo');
const SPECS_DIR = path.join(CLERK_DIR, 'dist', 'specs');

/** savedstate-compose apparaît en 1.3.0 ; à l'exécution, Gradle retient la plus haute version. */
const SAVEDSTATE_COMPOSE_DEP = 'implementation "androidx.savedstate:savedstate-compose:1.3.2"';

/** Specs Android à rendre non-fatals : fichier + nom du module natif requis. */
const TARGETS = [
  {
    file: 'NativeClerkModule.android.js',
    name: 'ClerkExpo',
    varName: 'NativeClerkModule_android_default',
  },
  {
    file: 'NativeClerkGoogleSignIn.android.js',
    name: 'ClerkGoogleSignIn',
    varName: 'NativeClerkGoogleSignIn_android_default',
  },
];

function patchFile({ file, name, varName }) {
  const filePath = path.join(SPECS_DIR, file);
  if (!fs.existsSync(filePath)) return;

  const original = `var ${varName} = (0, expo.requireNativeModule)("${name}");`;
  const patched = `var ${varName} = {};\ntry {\n\t${varName} = (0, expo.requireNativeModule)("${name}");\n} catch (e) {}`;

  const content = fs.readFileSync(filePath, 'utf8');
  if (!content.includes(original)) return; // déjà patché (ou format changé) : on ne touche pas
  fs.writeFileSync(filePath, content.replace(original, patched));
  console.log(`[patch-clerk] ${file} : requireNativeModule("${name}") rendu non-fatal`);
}

/** Déclare la dépendance savedstate-compose manquante dans android/build.gradle de Clerk. */
function patchAndroidGradle() {
  const filePath = path.join(CLERK_DIR, 'android', 'build.gradle');
  if (!fs.existsSync(filePath)) return;

  const content = fs.readFileSync(filePath, 'utf8');
  if (content.includes('androidx.savedstate:savedstate-compose')) return; // déjà déclarée
  const anchor = /^(\s*)implementation "androidx\.lifecycle:lifecycle-viewmodel-compose:.*$/m;
  const match = content.match(anchor);
  if (!match) return; // format changé : on ne touche pas
  const patched = content.replace(anchor, `${match[0]}\n${match[1]}${SAVEDSTATE_COMPOSE_DEP}`);
  fs.writeFileSync(filePath, patched);
  console.log('[patch-clerk] android/build.gradle : savedstate-compose ajoutée');
}

try {
  for (const target of TARGETS) {
    patchFile(target);
  }
  patchAndroidGradle();
} catch (e) {
  // Ne jamais faire échouer l'install pour ce patch.
  console.warn('[patch-clerk] patch ignoré :', e instanceof Error ? e.message : e);
}
