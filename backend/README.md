# Sethas BTP - Backend API

Backend Node.js ESM complet pour la gestion d'une entreprise BTP avec Express, PostgreSQL, Sequelize et JWT.

## 🚀 Fonctionnalités

- ✅ **Authentification JWT** avec refresh tokens
- 👥 **Gestion des utilisateurs** avec rôles (admin, manager, supervisor, worker)
- 🏗️ **Gestion des chantiers** avec suivi du budget et progression
- 📝 **Gestion des devis** avec lignes de détail et calculs automatiques
- 💰 **Gestion des factures** avec suivi des paiements et factures impayées
- 📦 **Gestion des stocks** avec mouvements et alertes de stock faible
- ⏰ **Gestion des présences** avec check-in/check-out et validation
- 📊 **Dashboard** avec statistiques et graphiques financiers

## 🛠️ Technologies

- **Node.js** 18+ (ESM)
- **Express** - Framework web
- **PostgreSQL** - Base de données
- **Sequelize** - ORM
- **JWT** - Authentification
- **Bcrypt** - Hachage des mots de passe
- **Helmet** - Sécurité HTTP
- **Express Rate Limit** - Protection contre les abus
- **Morgan** - Logger HTTP

## 📦 Installation

\`\`\`bash
# Installer les dépendances
cd backend
npm install

# Copier le fichier .env.example
cp .env.example .env

# Configurer les variables d'environnement dans .env
\`\`\`

## ⚙️ Configuration

Modifier le fichier `.env` avec vos configurations :

\`\`\`env
NODE_ENV=development
PORT=5000

DB_HOST=localhost
DB_PORT=5432
DB_NAME=sethas_btp
DB_USER=postgres
DB_PASSWORD=your_password

JWT_SECRET=your_secret_key
JWT_REFRESH_SECRET=your_refresh_secret
\`\`\`

## 🗄️ Base de données

\`\`\`bash
# Synchroniser la base de données
npm run db:sync

# Remplir avec des données de test
npm run db:seed
\`\`\`

## 🚀 Démarrage

\`\`\`bash
# Mode développement (avec hot reload)
npm run dev

# Mode production
npm start
\`\`\`

Le serveur démarre sur `http://localhost:5000`

## 📚 Documentation API

### Authentification

- `POST /api/v1/auth/register` - Inscription
- `POST /api/v1/auth/login` - Connexion
- `POST /api/v1/auth/refresh-token` - Rafraîchir le token
- `GET /api/v1/auth/profile` - Profil utilisateur (protégé)
- `PUT /api/v1/auth/profile` - Modifier le profil (protégé)
- `POST /api/v1/auth/change-password` - Changer le mot de passe (protégé)

### Chantiers

- `POST /api/v1/chantiers` - Créer un chantier
- `GET /api/v1/chantiers` - Liste des chantiers (pagination, filtres)
- `GET /api/v1/chantiers/:id` - Détails d'un chantier
- `GET /api/v1/chantiers/:id/stats` - Statistiques d'un chantier
- `PUT /api/v1/chantiers/:id` - Modifier un chantier
- `DELETE /api/v1/chantiers/:id` - Supprimer un chantier

### Devis

- `POST /api/v1/devis` - Créer un devis
- `GET /api/v1/devis` - Liste des devis (pagination, filtres)
- `GET /api/v1/devis/:id` - Détails d'un devis
- `PUT /api/v1/devis/:id` - Modifier un devis
- `PATCH /api/v1/devis/:id/status` - Changer le statut
- `DELETE /api/v1/devis/:id` - Supprimer un devis

### Factures

- `POST /api/v1/factures` - Créer une facture
- `GET /api/v1/factures` - Liste des factures
- `GET /api/v1/factures/overdue` - Factures impayées
- `GET /api/v1/factures/:id` - Détails d'une facture
- `PUT /api/v1/factures/:id` - Modifier une facture
- `POST /api/v1/factures/:id/payment` - Enregistrer un paiement
- `DELETE /api/v1/factures/:id` - Supprimer une facture

### Stocks

- `POST /api/v1/stocks` - Créer un article
- `GET /api/v1/stocks` - Liste des stocks
- `GET /api/v1/stocks/low-stock` - Alertes stock faible
- `GET /api/v1/stocks/movements` - Historique des mouvements
- `GET /api/v1/stocks/:id` - Détails d'un article
- `PUT /api/v1/stocks/:id` - Modifier un article
- `POST /api/v1/stocks/movements` - Enregistrer un mouvement
- `DELETE /api/v1/stocks/:id` - Supprimer un article

### Présences

- `POST /api/v1/presences/check-in` - Pointer l'arrivée
- `POST /api/v1/presences/check-out` - Pointer le départ
- `GET /api/v1/presences/my-presences` - Mes présences
- `POST /api/v1/presences` - Créer une présence
- `GET /api/v1/presences` - Liste des présences
- `GET /api/v1/presences/:id` - Détails d'une présence
- `PUT /api/v1/presences/:id` - Modifier une présence
- `PATCH /api/v1/presences/:id/validate` - Valider une présence
- `DELETE /api/v1/presences/:id` - Supprimer une présence

### Dashboard

- `GET /api/v1/dashboard/stats` - Statistiques générales
- `GET /api/v1/dashboard/activities` - Activités récentes
- `GET /api/v1/dashboard/financial-chart` - Graphique financier
- `GET /api/v1/dashboard/chantiers-progress` - Progression des chantiers

### Utilisateurs

- `GET /api/v1/users` - Liste des utilisateurs
- `GET /api/v1/users/:id` - Détails d'un utilisateur
- `PUT /api/v1/users/:id` - Modifier un utilisateur
- `DELETE /api/v1/users/:id` - Désactiver un utilisateur

## 🔐 Authentification

Toutes les routes (sauf `/auth/register` et `/auth/login`) nécessitent un token JWT :

\`\`\`bash
Authorization: Bearer <token>
\`\`\`

## 👥 Rôles et permissions

- **admin** : Accès complet
- **manager** : Gestion des chantiers, devis, factures, stocks
- **supervisor** : Consultation et validation des présences
- **worker** : Accès limité (présences personnelles)

## 🧪 Comptes de test

Après le seed :

- **Admin** : `admin@sethas.com` / `admin123`
- **Manager** : `manager@sethas.com` / `manager123`
- **Worker** : `worker@sethas.com` / `worker123`

## 📊 Architecture

\`\`\`
backend/
├── src/
│   ├── config/          # Configuration (DB, env)
│   ├── models/          # Modèles Sequelize
│   ├── controllers/     # Logique métier
│   ├── routes/          # Routes API
│   ├── middleware/      # Middlewares (auth, validation)
│   ├── validators/      # Validateurs express-validator
│   ├── utils/           # Utilitaires (JWT, helpers)
│   ├── scripts/         # Scripts (sync, seed)
│   ├── app.js           # Configuration Express
│   └── server.js        # Point d'entrée
├── .env.example         # Variables d'environnement
└── package.json         # Dépendances
\`\`\`

## 🛡️ Sécurité

- Mots de passe hachés avec bcrypt (12 rounds)
- Protection CSRF avec Helmet
- Rate limiting (100 requêtes / 15 min)
- Validation des entrées avec express-validator
- Tokens JWT avec expiration
- CORS configuré

## 📝 Licence

MIT
