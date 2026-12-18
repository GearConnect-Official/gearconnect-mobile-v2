/**
 * Config dynamique Expo. La config statique vit dans app.json (reçue ici via `config`) :
 * ce fichier n'ajoute QUE ce qui dépend de l'environnement (.env, profil EAS), à ne pas
 * commiter en dur.
 */

/**
 * Build EAS (stores, preview) : EAS définit EAS_BUILD_PROFILE. Ces builds sont en release et
 * parlent au back en HTTPS (cf. src/config/env.ts), donc pas de HTTP en clair.
 * En local (`expo run:*`), on autorise le HTTP en clair pour joindre un back de dev
 * (`http://<ip>:3001/api`).
 */
const isEasBuild = Boolean(process.env.EAS_BUILD_PROFILE);

/** Ajoute `usesCleartextTraffic` à la config Android du plugin expo-build-properties. */
function withCleartextTraffic(plugins = []) {
  return plugins.map((plugin) => {
    if (!Array.isArray(plugin) || plugin[0] !== 'expo-build-properties') return plugin;
    const [name, options = {}] = plugin;
    return [name, { ...options, android: { ...options.android, usesCleartextTraffic: true } }];
  });
}

module.exports = ({ config }) => ({
  ...config,
  plugins: isEasBuild ? config.plugins : withCleartextTraffic(config.plugins),
  ios: {
    ...config.ios,
    ...(process.env.APPLE_TEAM_ID && { appleTeamId: process.env.APPLE_TEAM_ID }),
    ...(!isEasBuild && {
      infoPlist: {
        ...config.ios?.infoPlist,
        NSAppTransportSecurity: { NSAllowsArbitraryLoads: true },
      },
    }),
  },
  android: {
    ...config.android,
    config: {
      ...config.android?.config,
      googleMaps: {
        apiKey: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY,
      },
    },
  },
});
