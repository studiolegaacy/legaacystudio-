# Guide d'intégration Calendly-like pour LEEGACY Studio Admin

## 🎯 Vue d'ensemble

L'admin web a été redesigné avec une expérience Calendly-like complètement intégrée à Supabase. Le système permet de gérer les réservations de studio avec une interface moderne et intuitive.

## 📁 Fichiers créés/modifiés

### Nouveaux composants Calendly-like
- `src/components/calendar/CalendarShell.tsx` - Composant principal avec layout 2 colonnes
- `src/components/calendar/EventTypeCard.tsx` - Cartes des types d'événements
- `src/components/calendar/DayGrid.tsx` - Grille jour avec créneaux cliquables
- `src/components/calendar/WeekGrid.tsx` - Vue semaine
- `src/components/calendar/SmallToolbar.tsx` - Barre d'outils avec navigation
- `src/components/calendar/BookingDrawer.tsx` - Drawer de création/édition des réservations

### Routes API
- `src/app/api/calendar/day/route.ts` - Endpoint pour récupérer les données du jour
- `src/app/api/event-types/route.ts` - CRUD des types d'événements
- `src/app/api/event-types/[id]/route.ts` - Gestion individuelle des types d'événements

### Migration Supabase
- `supabase/migration_event_types.sql` - Table event_types avec types par défaut

### Pages mises à jour
- `src/app/admin/calendar/page.tsx` - Maintenant utilise CalendarShell
- `src/components/Sidebar.tsx` - Calendrier en position principale
- `src/app/admin/layout.tsx` - Header avec actions Calendly-like

## 🗄️ Base de données

### Table event_types créée
```sql
CREATE TABLE event_types (
  id UUID PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  duration_minutes INTEGER NOT NULL,
  buffer_before_minutes INTEGER DEFAULT 0,
  buffer_after_minutes INTEGER DEFAULT 15,
  price_cents INTEGER DEFAULT 0,
  color_hex TEXT DEFAULT '#E22121',
  is_active BOOLEAN DEFAULT true,
  engineers_allowed UUID[] DEFAULT '{}',
  min_notice_hours INTEGER DEFAULT 12,
  max_booking_days INTEGER DEFAULT 30,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### Types d'événements par défaut
- **Session 2h** - 120min, 70€, notice 12h
- **Mix 3h** - 180min, 105€, notice 24h  
- **Mastering 2h** - 120min, 80€, notice 24h
- **Session 1h** - 60min, 35€, notice 6h
- **Consultation 30min** - 30min, Gratuit, notice 2h

## 🚀 Comment tester

### 1. Prérequis
```bash
# Installer les dépendances
npm install

# S'assurer que Supabase est configuré
# Variables d'environnement dans .env.local:
# NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
# NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

### 2. Configuration Supabase
```sql
-- Exécuter dans l'éditeur SQL de Supabase
-- Le fichier: supabase/migration_event_types.sql
```

### 3. Tests fonctionnels

#### Test 1: Navigation
1. Aller sur `/admin/calendar`
2. Vérifier que "Calendrier" est en 2ème position dans la sidebar
3. Vérifier que le header contient les boutons d'action

#### Test 2: Types d'événements
1. Dans la sidebar gauche, voir les cartes des types d'événements
2. Cliquer sur une carte pour la sélectionner
3. Vérifier que les informations s'affichent (durée, prix, ingénieurs)

#### Test 3: Filtres
1. Utiliser le filtre "Ingénieurs" pour sélectionner/désélectionner
2. Activer "Montrer seulement les dispos"
3. Changer le fuseau horaire

#### Test 4: Grille jour
1. Sélectionner un type d'événement
2. Choisir une date
3. Voir les créneaux verts (disponibles) et rouges (occupés)
4. Cliquer sur un créneau vert pour ouvrir le drawer

#### Test 5: Création de réservation
1. Cliquer sur un créneau disponible
2. Remplir le formulaire dans le drawer
3. Vérifier les validations (notice minimale, etc.)
4. Créer la réservation
5. Vérifier qu'elle apparaît dans la grille

#### Test 6: Vue semaine
1. Passer en vue "Semaine"
2. Vérifier l'affichage 7 jours × ingénieurs
3. Tester la navigation avec les flèches

### 4. Tests API

#### Test des endpoints
```bash
# Types d'événements
curl http://localhost:3000/api/event-types

# Données du jour
curl "http://localhost:3000/api/calendar/day?date=2025-01-20&engineers=engineer_id_1,engineer_id_2"

# Créer une réservation
curl -X POST http://localhost:3000/api/bookings \
  -H "Content-Type: application/json" \
  -d '{
    "client_name": "Test Client",
    "engineer_id": "engineer_id",
    "start_time": "2025-01-20T14:00:00Z",
    "end_time": "2025-01-20T16:00:00Z",
    "status": "pending"
  }'
```

## 🎨 Fonctionnalités Calendly-like

### ✅ Implémentées
- **Layout 2 colonnes** : Configuration à gauche, calendrier à droite
- **Types d'événements** : Cartes avec durée, prix, ingénieurs éligibles
- **Filtres avancés** : Ingénieurs, disponibilités, fuseau horaire
- **Grille jour/semaine** : Créneaux cliquables avec statuts visuels
- **Drawer de réservation** : Formulaire complet avec validations
- **Navigation temporelle** : Aujourd'hui, flèches, sélecteur de date
- **Validation métier** : Notice minimale, fenêtre de réservation, contraintes 2h

### 🔄 À développer (optionnel)
- **Vue mois** : Affichage mensuel
- **Réorganisation** : Drag & drop des réservations
- **Notifications** : Rappels automatiques
- **Export** : CSV/PDF des réservations
- **Templates rapides** : Boutons "+2h", "+3h"

## 🔧 Configuration avancée

### Personnalisation des types d'événements
```typescript
// Modifier les types par défaut dans migration_event_types.sql
// Ou via l'interface admin (à implémenter)
```

### Styles personnalisés
```css
/* Variables CSS dans globals.css */
--accent: #e10a1a;  /* Rouge LEEGACY */
--bg: #0b0c0c;      /* Fond principal */
--surface: #151618; /* Surfaces */
```

### Intégration Stripe
```typescript
// Les paiements sont gérés via la table payments existante
// L'intégration Stripe peut être ajoutée dans BookingDrawer
```

## 🐛 Dépannage

### Problèmes courants
1. **Créneaux non visibles** : Vérifier que les ingénieurs sont actifs
2. **Erreurs API** : Vérifier les variables d'environnement Supabase
3. **Styles cassés** : Vérifier que globals.css est importé
4. **RLS errors** : Vérifier les politiques Supabase

### Logs utiles
```bash
# Logs du serveur Next.js
npm run dev

# Logs Supabase (dans le dashboard)
# Onglet Logs > API
```

## 📈 Performance

### Optimisations implémentées
- **Lazy loading** des composants calendrier
- **Pagination** des données par jour
- **Cache** des types d'événements
- **RLS** pour la sécurité

### Métriques recommandées
- Temps de chargement initial < 2s
- Réactivité des clics < 200ms
- Taille bundle < 500KB

## 🎯 Prochaines étapes

1. **Tester** l'intégration complète
2. **Déployer** la migration Supabase
3. **Former** les utilisateurs sur la nouvelle interface
4. **Collecter** les retours et itérer
5. **Ajouter** les fonctionnalités optionnelles

---

**Note** : Cette intégration respecte les contrats backend existants et utilise uniquement Supabase comme source de vérité. Aucune modification des tables existantes n'a été nécessaire.
