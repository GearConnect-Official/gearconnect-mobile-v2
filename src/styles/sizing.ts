/** Tailles des icônes (Feather, FontAwesome). */
export const iconSize = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  display: 40,
} as const;

/** Épaisseurs de trait : bordures, séparateurs, indicateurs d'onglet. */
export const borderWidth = {
  thin: 1,
  medium: 2,
  thick: 3,
} as const;

/** Zone tactile ajoutée autour des petits boutons. */
export const hitSlop = {
  sm: 8,
  md: 10,
} as const;

export const opacity = {
  disabled: 0.4,
  pressed: 0.75,
} as const;

/** Dimensions communes des contrôles. */
export const sizing = {
  /** Taille mini d'une zone tactile (recommandation iOS et Android). */
  touchTarget: 44,
  /** Hauteur des contrôles compacts : chips, tri, bouton publier. */
  compact: 32,
  /** Poignée en haut des panneaux glissants. */
  handleWidth: 36,
  handleHeight: 4,
  /** Hauteur de l'aperçu de carte sur la page d'un événement. */
  mapPreview: 160,
  /** Largeur max du contenu centré (écrans de message). */
  maxContentWidth: 400,
} as const;
