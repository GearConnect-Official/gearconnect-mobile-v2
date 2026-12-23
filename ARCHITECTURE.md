# Architecture cible — GearConnect Mobile v2

## Principes

- **Flat over nested** : pas de route group `()` sans layout partagé
- **`src/` separé de `app/`** : le routing ne contient pas de logique métier
- **Ecrans partagés au top level** : `userProfile`, `postDetail` etc. sont accessibles depuis partout sans navigation cross-group
- **Nesting max 2 niveaux** dans `app/` pour rester navigable
- **Exception deep links** : une route dont l'URL doit correspondre à un lien public (ex. `post/[id].tsx` ↔ `https://gearconnect.app/post/:id`, déclaré dans `app.json` via `intentFilters` / `associatedDomains`) peut utiliser un segment dynamique. Elle reste un wrapper léger : la lecture du paramètre se fait dans le composant `src/` (ex. `SharedPostScreen`)

---

## Arborescence complète

```
gearconnect-mobile-v2/
│
├── app/
│   ├── _layout.tsx                        # Root layout (providers, fonts, splash)
│   ├── index.tsx                          # Redirect vers (auth) ou (app)
│   ├── +html.tsx                          # Config HTML (web)
│   │
│   ├── (auth)/                            # --- Auth flow (layout sans tab bar) ---
│   │   ├── _layout.tsx                    # Auth layout (pas de nav, fond custom)
│   │   ├── welcome.tsx
│   │   ├── login.tsx
│   │   ├── register.tsx
│   │   └── forgotPassword.tsx
│   │
│   └── (app)/                             # --- App principale (auth guard) ---
│       ├── _layout.tsx                    # App layout (auth check, providers app)
│       │
│       ├── (tabs)/                        # --- Tab navigation ---
│       │   ├── _layout.tsx                # Tab bar config (home, profile, events, publications)
│       │   ├── home.tsx
│       │   ├── profile.tsx                # Profil de l'utilisateur connecté (wrapper -> ProfileScreen)
│       │   ├── events.tsx
│       │   └── publications.tsx
│       │
│       │   # --- Ecrans partagés (accessibles depuis n'importe quel tab) ---
│       ├── userProfile.tsx                # Profil utilisateur (accédé depuis 14+ endroits)
│       ├── postDetail.tsx                 # Détail d'un post
│       ├── comments.tsx                   # Commentaires d'un post (/comments?id=:postId)
│       ├── post/
│       │   └── [id].tsx                   # Deep link d'un post partagé (gearconnect.app/post/:id)
│       ├── userSearch.tsx                 # Recherche utilisateurs
│       ├── publication.tsx                # Création de publication
│       ├── verify.tsx                     # Vérification
│       │
│       │   # --- Messages & social ---
│       ├── messages.tsx                   # Liste des conversations
│       ├── conversation.tsx               # Conversation individuelle
│       ├── newConversation.tsx            # Nouvelle conversation
│       ├── groups.tsx                     # Liste des groupes
│       ├── groupDetail.tsx                # Détail d'un groupe
│       ├── groupChannel.tsx               # Channel dans un groupe
│       ├── eventGroups.tsx                # Groupes liés à un event
│       │
│       │   # --- Events ---
│       ├── createEvent.tsx                # Création d'événement
│       ├── selectOrganizers.tsx           # Sélection organisateurs
│       ├── myCreatedEvents.tsx            # Mes événements créés
│       ├── eventDetail.tsx                # Détail d'un événement
│       ├── editEvent.tsx                  # Modification d'un événement
│       ├── postEventInfo.tsx              # Infos post-event
│       ├── productList.tsx                # Produits liés à un event
│       ├── createEventReview.tsx          # Créer un avis event
│       ├── modifyEventReview.tsx          # Modifier un avis event
│       │
│       │   # --- Profil & paramètres ---
│       ├── editProfile.tsx                # Modifier son profil
│       ├── followList.tsx                 # Liste followers/following
│       ├── settings.tsx                   # Paramètres
│       ├── accountReactivation.tsx        # Compte en cours de suppression : réactiver ou se déconnecter
│       ├── privacySettings.tsx            # Paramètres de confidentialité
│       ├── notificationSettings.tsx       # Paramètres de notifications
│       ├── permissions.tsx                # Permissions
│       ├── termsAndConditions.tsx         # CGU
│       ├── verificationRequest.tsx        # Demande de certification du compte
│       ├── verificationDashboard.tsx      # Dashboard vérification
│       ├── performances.tsx               # Performances
│       ├── addPerformance.tsx             # Ajouter une performance
│       ├── selectEvent.tsx                # Sélectionner un event (pour performance)
│       │
│       │   # --- Support & signalement ---
│       ├── support.tsx                    # Mes tickets de support
│       ├── newTicket.tsx                  # Nouveau ticket de support
│       ├── ticket.tsx                     # Échange avec le support (/ticket?id=:id)
│       └── report.tsx                     # Signaler un compte, un post ou un commentaire (/report?userId=:id)
│
├── src/
│   ├── components/
│   │   ├── ui/                            # Composants réutilisables génériques
│   │   │   ├── AppHeader.tsx              # Header commun : logo à gauche, actions à droite
│   │   │   ├── Brand.tsx                  # Logo GearConnect (petit ou grand)
│   │   │   ├── Button.tsx
│   │   │   ├── CarbonBackground.tsx       # Texture carbone en fond d'écran
│   │   │   ├── ChoiceChips.tsx            # Choix unique en pastilles (sujet, motif)
│   │   │   ├── DateBlock.tsx              # Jour + mois d'une date d'événement
│   │   │   ├── EventCard.tsx              # Carte événement (feed, carte)
│   │   │   ├── Input.tsx
│   │   │   ├── ScreenHeader.tsx           # En-tête des écrans empilés : retour (ou fermer), titre, action
│   │   │   ├── ShiftLights.tsx            # Voyants façon compte-tours
│   │   │   ├── TabBar.tsx                 # Barre d'onglets avec bouton publier central
│   │   │   ├── Text.tsx                   # Texte avec les variantes de typographie
│   │   │   ├── UnreadDot.tsx              # Pastille « à lire » (réponse du support)
│   │   │   ├── Modal.tsx
│   │   │   ├── LoadingSpinner.tsx
│   │   │   ├── EmptyState.tsx
│   │   │   ├── ErrorBoundary.tsx
│   │   │   └── index.ts
│   │   │
│   │   ├── media/                         # Composants médias (Cloudinary)
│   │   │   ├── CloudinaryImage.tsx
│   │   │   ├── CloudinaryImageUpload.tsx
│   │   │   ├── CloudinaryMedia.tsx
│   │   │   ├── CloudinaryVideo.tsx
│   │   │   ├── CloudinaryVideoUpload.tsx
│   │   │   ├── AspectBannerImage.tsx
│   │   │   ├── VerifiedAvatar.tsx
│   │   │   └── index.ts
│   │   │
│   │   ├── feed/                          # Composants du fil d'actualité
│   │   │   ├── HomeScreen.tsx             # Feed (scroll infini, post épinglé optionnel)
│   │   │   ├── FeedHeader.tsx             # Header du feed (masqué au scroll)
│   │   │   ├── SharedPostScreen.tsx       # Lit l'id du deep link -> HomeScreen avec post épinglé
│   │   │   ├── PostItem.tsx
│   │   │   ├── MediaCarousel.tsx
│   │   │   ├── PostHeader.tsx
│   │   │   ├── PostFooter.tsx
│   │   │   ├── PostOptionsMenu.tsx
│   │   │   ├── ProfilePost.tsx
│   │   │   ├── usePosts.ts                # Logique : feed paginé, like, partage
│   │   │   ├── comments/                  # Sous-feature commentaires (écran dédié, pas de modale)
│   │   │   │   ├── CommentsScreen.tsx
│   │   │   │   ├── CommentItem.tsx        # Un commentaire ou une réponse (mention « en réponse à », like, suppression)
│   │   │   │   ├── commentRows.ts         # Fonction pure : fil à deux niveaux mis à plat, réponses repliées
│   │   │   │   ├── useComments.ts         # Logique : liste paginée, ajout, réponse, like, suppression, repli, surlignage
│   │   │   │   └── index.ts
│   │   │   ├── likes/                     # Like générique (post, commentaire)
│   │   │   │   ├── LikeButton.tsx
│   │   │   │   ├── likeState.ts           # Fonction pure : état suivant d'un like
│   │   │   │   └── index.ts
│   │   │   ├── shares/                    # Partage (événement, pas un toggle)
│   │   │   │   ├── ShareButton.tsx
│   │   │   │   └── index.ts
│   │   │   └── index.ts                   # Ré-exporte aussi les sous-dossiers comments/likes/shares
│   │   │
│   │   ├── stories/                       # Composants stories
│   │   │   ├── StoryPreview.tsx
│   │   │   ├── StoryViewer.tsx
│   │   │   └── index.ts
│   │   │
│   │   ├── profile/                       # Composants profil
│   │   │   ├── AccountReactivationScreen.tsx # Réactivation d'un compte en cours de suppression
│   │   │   ├── ProfileScreen.tsx          # Écran profil (orchestrateur : useProfile + onglets)
│   │   │   ├── UserProfileScreen.tsx      # Profil d'un autre utilisateur (lecture + abonnement)
│   │   │   ├── ProfileHeader.tsx          # Avatar, pseudo, description, compteurs et bouton fourni par l'écran
│   │   │   ├── ProfileAvatar.tsx          # Avatar au coin coupé (photo ou initiales)
│   │   │   ├── StatsBar.tsx               # Compteurs du profil, colonne masquée si pas de valeur
│   │   │   ├── UserSearchScreen.tsx       # Recherche de profils (ouverte depuis le fil)
│   │   │   ├── FollowListScreen.tsx       # Abonnés ou abonnements d'un profil
│   │   │   ├── UserSearchField.tsx        # Champ de recherche d'un membre
│   │   │   ├── UserRow.tsx                # Ligne d'un membre (recherche, abonnés, abonnements)
│   │   │   ├── ProfileTabs.tsx            # Onglets publications / likés
│   │   │   ├── ProfileGrid.tsx            # Grille 3 colonnes des posts (publications / likés)
│   │   │   ├── EditProfileModal.tsx       # Popup : changer photo + description
│   │   │   ├── ReverificationModal.tsx    # Popup : mot de passe avant une action sensible
│   │   │   ├── SettingsScreen.tsx         # Paramètres : certification, support, CGU, confidentialité, déconnexion, suppression
│   │   │   ├── VerificationRequestScreen.tsx # Demande de certification : formulaire ou état de la demande
│   │   │   ├── useProfile.ts              # Logique : profil + posts/likés paginés
│   │   │   ├── useFollow.ts               # Logique : s'abonner / se désabonner
│   │   │   ├── useUserSearch.ts           # Logique : recherche pendant la saisie
│   │   │   ├── useFollowList.ts           # Logique : abonnés ou abonnements paginés, avec recherche
│   │   │   ├── useEditProfile.ts          # Logique : édition photo + description
│   │   │   ├── useAccountReactivation.ts  # Logique : date de suppression prévue, réactivation
│   │   │   ├── useDeleteAccount.ts        # Logique : confirmation, vérif. d'identité, suppression du compte
│   │   │   ├── useVerificationRequest.ts  # Logique : état de la certification, envoi de la demande
│   │   │   └── index.ts
│   │   │
│   │   ├── support/                       # Tickets de support (traités dans le dashboard admin)
│   │   │   ├── SupportScreen.tsx          # Mes tickets et leur état
│   │   │   ├── TicketRow.tsx              # Ligne d'un ticket
│   │   │   ├── NewTicketForm.tsx          # Nouveau ticket : sujet, titre, message
│   │   │   ├── TicketScreen.tsx           # Échange avec le support, réponse et clôture
│   │   │   ├── TicketMessageBubble.tsx    # Un message de l'échange
│   │   │   ├── ticketLabels.ts            # Sujets proposés, libellé et couleur de chaque état
│   │   │   ├── useTickets.ts              # Logique : liste, rechargée à chaque retour sur l'écran
│   │   │   ├── useNewTicket.ts            # Logique : saisie et envoi d'un ticket
│   │   │   ├── useTicket.ts               # Logique : échange, réponse, marquer comme résolu
│   │   │   ├── useUnreadSupport.ts        # Logique : une réponse du support attend d'être lue (pastilles)
│   │   │   └── index.ts
│   │   │
│   │   ├── report/                        # Signalement à la modération (traité dans le dashboard admin)
│   │   │   ├── ReportScreen.tsx           # Motif + précisions
│   │   │   ├── reportTarget.ts            # Fonctions pures : lien vers l'écran, lecture de l'URL, titre
│   │   │   ├── useReport.ts               # Logique : saisie et envoi du signalement
│   │   │   └── index.ts
│   │   │
│   │   ├── events/                        # Composants événements
│   │   │   ├── CreateEvent/
│   │   │   │   ├── ActionButtons.tsx
│   │   │   │   ├── AdditionalInfo.tsx
│   │   │   │   ├── BasicInfo.tsx
│   │   │   │   ├── ImageUpload.tsx
│   │   │   │   ├── InputField.tsx
│   │   │   │   ├── MediaInfo.tsx
│   │   │   │   ├── NavigationButtons.tsx
│   │   │   │   ├── ProductList.tsx
│   │   │   │   ├── StepIndicator.tsx
│   │   │   │   ├── TopBar.tsx
│   │   │   │   └── index.ts
│   │   │   ├── EventDetailReview.tsx
│   │   │   ├── EventTag.tsx
│   │   │   ├── EventItem.tsx
│   │   │   ├── RelatedProductsSection.tsx
│   │   │   └── index.ts
│   │   │
│   │   ├── map/                           # Carte des événements
│   │   │   ├── MapScreen.tsx              # Carte native (Apple Maps / Google Maps) + pins
│   │   │   ├── MarkerList.tsx             # Mêmes événements en liste, si la carte ne peut pas s'afficher
│   │   │   ├── MapPreview.tsx             # Petite carte d'un seul lieu (formulaire, détail d'un événement)
│   │   │   ├── MapSearchBar.tsx           # Recherche + filtres rapides
│   │   │   ├── MapBottomSheet.tsx         # Panneau des événements (tri, sélection)
│   │   │   ├── mapFilters.ts              # Fonctions pures : filtres et tri des marqueurs
│   │   │   ├── userLocation.ts            # Position de l'utilisateur (null si refusée ou introuvable)
│   │   │   ├── useMap.ts                  # Logique : position, événements proches, sélection
│   │   │   └── index.ts
│   │   │
│   │   ├── messaging/                     # Composants messagerie
│   │   │   ├── MessageBubble.tsx
│   │   │   ├── ConversationItem.tsx
│   │   │   ├── GroupMemberItem.tsx
│   │   │   └── index.ts
│   │   │
│   │   ├── publication/                   # Composants création publication
│   │   │   ├── CaptionInput.tsx
│   │   │   ├── Header.tsx
│   │   │   ├── ImageCropper.tsx
│   │   │   ├── ImageViewer.tsx
│   │   │   ├── MediaSection.tsx
│   │   │   ├── PublicationForm.tsx
│   │   │   └── index.ts
│   │   │
│   │   └── modals/                        # Modales partagées
│   │       ├── StoryModal.tsx
│   │       └── index.ts
│   │
│   ├── providers/                         # Context providers
│   │   ├── AuthProvider.tsx
│   │   ├── ThemeProvider.tsx
│   │   ├── MessagingProvider.tsx
│   │   ├── AnalyticsProvider.tsx
│   │   ├── AppProviders.tsx               # Compose tous les providers
│   │   └── index.ts
│   │
│   ├── hooks/                             # Custom hooks
│   │   ├── useCloudinary.ts
│   │   ├── useConversation.ts
│   │   ├── useFeedback.ts
│   │   ├── useInfiniteScroll.ts
│   │   ├── useNetworkStatus.ts
│   │   ├── useOptimizedInteractions.ts
│   │   ├── usePostsCache.ts
│   │   ├── useScreenTracking.ts
│   │   ├── useVisibilityTracker.ts
│   │   └── index.ts
│   │
│   ├── services/                          # Appels API & services externes
│   │   ├── api/
│   │   │   ├── axiosConfig.ts             # Config Axios (interceptors, base URL)
│   │   │   ├── authService.ts
│   │   │   ├── chatService.ts
│   │   │   ├── commentService.ts
│   │   │   ├── eventService.ts
│   │   │   ├── favoritesService.ts
│   │   │   ├── followService.ts
│   │   │   ├── groupService.ts
│   │   │   ├── messageService.ts
│   │   │   ├── notificationService.ts
│   │   │   ├── performanceService.ts
│   │   │   ├── postService.ts
│   │   │   ├── privacySettingsService.ts
│   │   │   ├── relatedProductService.ts
│   │   │   ├── reportService.ts           # Signale un compte ou un contenu (POST /reports)
│   │   │   ├── shareService.ts            # Enregistre un partage (POST /shares)
│   │   │   ├── supportService.ts          # Tickets de support (/landing/contact)
│   │   │   ├── tagService.ts
│   │   │   ├── userService.ts
│   │   │   └── verificationService.ts     # Demande de certification du compte
│   │   ├── cloudinary.service.ts          # Upload & gestion médias
│   │   ├── mixpanelService.ts             # Analytics
│   │   ├── sessionReplayService.ts        # Session replay
│   │   ├── keepAwakeService.ts            # Keep awake
│   │   └── websocketService.ts            # WebSocket temps réel
│   │
│   ├── types/                             # Types TypeScript
│   │   ├── api.types.ts
│   │   ├── comment.types.ts
│   │   ├── event.types.ts
│   │   ├── follow.types.ts
│   │   ├── group.types.ts
│   │   ├── messages.types.ts
│   │   ├── performance.types.ts
│   │   ├── post.types.ts
│   │   ├── report.types.ts
│   │   ├── story.types.ts
│   │   ├── support.types.ts
│   │   ├── user.types.ts
│   │   └── verification.types.ts
│   │
│   ├── utils/                             # Fonctions utilitaires
│   │   ├── calendarHelper.ts
│   │   ├── dateUtils.ts
│   │   ├── distanceUtils.ts               # Distance affichée (« 3,2 KM »)
│   │   ├── errorUtils.ts                  # Message d'erreur affiché (coupure réseau traduite)
│   │   ├── eventMissingInfo.ts
│   │   ├── eventSelection.ts
│   │   ├── eventUtils.ts                  # Sponsors, lien billetterie, prix, carrousel, lien cartes d'un événement
│   │   ├── fileSecurity.ts
│   │   ├── mediaUtils.ts
│   │   ├── messageUtils.ts
│   │   └── postFetchFactories.ts
│   │
│   ├── styles/                            # Design tokens globaux (thème)
│   │   ├── theme.ts
│   │   ├── colors.ts                      # scale (teintes brutes) + colors (rôles) + mapColors
│   │   ├── typography.ts                  # fonts + textStyles
│   │   ├── spacing.ts
│   │   ├── radius.ts                      # Coins du thème carbone
│   │   ├── sizing.ts                      # iconSize, borderWidth, hitSlop, opacity, sizing (zone tactile, contrôles)
│   │   ├── sheet.styles.ts                # Popups qui montent du bas (profil, mot de passe)
│   │   ├── navigationTheme.ts             # Thème du Stack calé sur les tokens (sombre uniquement)
│   │   └── googleMapStyle.ts              # Style sombre de la carte Google (Android)
│   │
│   └── config/                            # Configuration app
│       ├── constants.ts
│       ├── defaultImage.ts
│       └── env.ts                         # Variables EXPO_PUBLIC_* : URL de l'API, carte native disponible ou non
│
├── assets/                                # Assets statiques
│   ├── fonts/
│   └── images/
│
├── __tests__/                             # Tests
│
├── docs/                                  # Documentation
│
├── app.config.js                          # Config Expo
├── tsconfig.json
├── package.json
├── .env.example
└── .gitignore
```

---

## Routing — Comment ça marche

Avec cette structure flat, la navigation est simple :

```typescript
// Depuis n'importe quel écran
router.push('/userProfile?id=123');
router.push('/postDetail?id=456');
router.push('/eventDetail?id=789');
router.push('/conversation?id=abc');
router.push('/settings');
```

Pas besoin de connaître le nesting. Chaque écran a une URL unique et directe.

---

## Stack technique

| Outil               | Usage                   |
| ------------------- | ----------------------- |
| **Expo ~54**        | Framework React Native  |
| **Expo Router**     | Navigation file-based   |
| **TypeScript**      | Typage                  |
| **Clerk**           | Authentification        |
| **Axios**           | Appels API              |
| **Cloudinary**      | Upload & gestion médias |
| **Mixpanel**        | Analytics               |
| **Reanimated**      | Animations              |
| **Gesture Handler** | Gestes tactiles         |

---

## Conventions

### Nommage des fichiers

| Type              | Convention              | Exemple            |
| ----------------- | ----------------------- | ------------------ |
| Ecrans (app/)     | camelCase               | `eventDetail.tsx`  |
| Composants (src/) | PascalCase              | `PostItem.tsx`     |
| Services          | camelCase               | `eventService.ts`  |
| Hooks             | camelCase avec `use`    | `useCloudinary.ts` |
| Types             | camelCase avec `.types` | `event.types.ts`   |

### Imports

Chaque dossier dans `src/components/` et `src/` a un `index.ts` pour des imports propres :

- `@/*` pointe vers `src/*`
- on n'utilise pas `@/src/...`
- on importe plutôt `@/components/...`, `@/providers/...`, `@/utils/...`

```typescript
// Plutôt que
import { PostItem } from '@/src/components/feed/PostItem';

// On fait
import { PostItem } from '@/components/feed';
```

### TypeScript alias

En TypeScript 6+ / 7+, `baseUrl` est déprécié pour les projets qui utilisent `paths`.
Dans `gearconnect-mobile-v2/tsconfig.json`, il faut donc supprimer `baseUrl` et laisser les entrées `paths` relatives au fichier de configuration :

```json
{
  "compilerOptions": {
    "paths": {
      "@/*": ["./src/*", "./*"]
    }
  }
}
```

Si vous aviez besoin d’un `baseUrl`, remplacez-le désormais en préfixant les chemins dans `paths` plutôt que de garder `baseUrl`.

### Structure d'un écran

```typescript
// app/(app)/eventDetail.tsx
import { EventDetailScreen } from "@/components/events";

export default function EventDetail() {
  return <EventDetailScreen />;
}
```

Les écrans dans `app/` sont des **wrappers légers**. Toute la logique vit dans `src/`.
