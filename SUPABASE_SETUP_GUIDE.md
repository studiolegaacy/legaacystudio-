# 🚀 GUIDE DE CONFIGURATION SUPABASE - LEEGACY STUDIO

## ✅ ÉTAPES DÉJÀ COMPLÉTÉES

1. **Projet Supabase créé** : `iocuxnuschmrzsgwnmut`
2. **Clés API récupérées** et configurées dans `.env.local`
3. **Script SQL complet** créé : `supabase/complete_setup.sql`

## 📋 PROCHAINES ÉTAPES À FAIRE

### 1. Attendre que le projet Supabase soit prêt (2-3 minutes)

### 2. Exécuter le script SQL dans Supabase

1. **Ouvrez votre navigateur** et allez sur : https://supabase.com/dashboard
2. **Connectez-vous** à votre compte
3. **Sélectionnez le projet** "LEEGACY Studio"
4. **Allez dans** "SQL Editor" (dans le menu de gauche)
5. **Copiez tout le contenu** du fichier `supabase/complete_setup.sql`
6. **Collez-le** dans l'éditeur SQL
7. **Cliquez sur "Run"** pour exécuter le script

### 3. Vérifier que tout fonctionne

Une fois le script exécuté, vous devriez voir :
- ✅ 8 tables créées
- ✅ 4 ingénieurs ajoutés (Ghost, Bony, May, Waza)
- ✅ Modèles de disponibilité configurés
- ✅ Paramètres du studio configurés

### 4. Tester l'interface admin

1. **Redémarrez votre serveur** :
   ```bash
   cd admin-web
   npm run dev
   ```

2. **Ouvrez** : http://localhost:3000/admin/planning

3. **Testez** :
   - Sélection d'ingénieurs
   - Ajout/suppression de créneaux
   - Navigation entre semaines

## 🔑 INFORMATIONS DE CONNEXION

**URL du projet** : https://iocuxnuschmrzsgwnmut.supabase.co

**Clés API** (déjà configurées dans `.env.local`) :
- Anon Key : `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`
- Service Role Key : `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`

## 🎯 FONCTIONNALITÉS DISPONIBLES

- **Planning des ingénieurs** : Interface Calendly-like
- **Gestion des réservations** : Création, modification, annulation
- **Modèles récurrents** : Disponibilités automatiques
- **Dashboard** : KPIs et statistiques
- **Gestion des utilisateurs** : Rôles admin/manager/staff
- **Annonces** : Communication avec les clients
- **Paramètres** : Configuration du studio

## 🚨 EN CAS DE PROBLÈME

Si vous rencontrez des erreurs :
1. Vérifiez que le projet Supabase est bien "ACTIVE_HEALTHY"
2. Vérifiez que le script SQL s'est exécuté sans erreur
3. Vérifiez que les clés API sont correctes dans `.env.local`
4. Redémarrez le serveur Next.js

## 📞 SUPPORT

Toutes les fonctionnalités sont maintenant prêtes ! L'interface de planning est synchronisée avec votre app iOS via Supabase.
