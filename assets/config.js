// Réglages de la page de vente — seul fichier à modifier au déploiement.
window.MA_CONFIG = {
  /** serveur de vente (shop/server), sans « / » final */
  serverUrl: 'https://math-adventure.bisous.me',
  /** l'appli en ligne : sans licence, elle s'ouvre en version d'essai */
  appUrl: 'https://math-adventure-app-sooty.vercel.app/',
  /** vidéos d'installation pour les parents */
  guideUrl: 'https://math-adventure-app-sooty.vercel.app/guide/',
  /** ID du pixel Meta (laisser vide pour désactiver) */
  pixelId: '1149409637780474',
  whatsapp: '2290161879788',
  price: 4900,
  /** prix barré affiché (mettre 0 pour ne pas en afficher). Pendant le lancement, c'est le prix d'après. */
  oldPrice: 0,
  /**
   * Prix de lancement : compte à rebours vers une VRAIE date, la même pour tous les visiteurs.
   * Après endsAt, la page affiche priceAfter : changer le prix dans Chariow le même jour
   * (puis mettre price = priceAfter et launch = null ici).
   */
  /** code : code promo Chariow envoyé tout seul avec le paiement pendant l'offre (le prix Chariow ne bouge pas) */
  launch: null, // offre du jour 03/12 (2 900 F, code DAY2000) arrêtée à 15 h ; ancien réglage : { endsAt: '2026-12-03T23:59:59+00:00', priceAfter: 4900, code: 'DAY2000' }. Black Friday retiré le 29/11 (bandeau + compte à rebours) ; ancien réglage : { endsAt: '2026-12-05T23:59:59+01:00', priceAfter: 7900 }
  /** pays du numéro proposé si le lien de la pub (?c=bf) et le fuseau horaire du téléphone ne disent rien */
  defaultCountry: 'GA',
  /** ID du projet Microsoft Clarity (clarity.microsoft.com → Paramètres → ID du projet ; vide = désactivé) */
  clarityId: 'zk9uufyf0p',
  /** réduction du code personnel montré aux visiteurs qui reviennent (code Chariow MATH1000 côté serveur ; 0 = désactivé) */
  promoOff: 0,
  /**
   * Test A/B du message d'accueil (titre, sous-titre, section « chez nous ») : chaque nouveau visiteur
   * tire une variante au hasard dans `variants` et la garde. Résultats par variante sur /stats.
   * conges (B) = « Les congés arrivent. Occupez vos enfants avec des jeux amusants… »
   * jeu (C) = « Et si les maths devenaient le jeu préféré de vos enfants ? »
   * comprendre = l'ancien message (visible seulement avec ?h=comprendre).
   * Après `until`, tout le monde voit `after`. Un lien de pub peut forcer sa variante : ?h=conges.
   */
  /**
   * Test des prix (05/12) : chaque nouveau visiteur tire un prix dans `variants` et le garde.
   * Le prix Chariow reste 4 900 F ; le serveur ajoute le code qui va avec (PRICE_CODES : 3900 → MATH1000, 2900 → DAY2000).
   * Pas de prix barré : on mesure le prix seul. ?p=3900 force un prix (lien de pub ou pour vérifier).
   * Après `until`, tout le monde voit `after`. Mettre null pour arrêter le test (retour à `price`).
   */
  priceTest: { variants: [4900, 3900, 2900], until: '2027-01-05T23:59:59+00:00', after: 4900 },
  heroTest: { variants: ['jeu', 'conges'], until: '2027-01-05T23:59:59+00:00', after: 'jeu' },
};
