# FinOps eCloud UGA - Backend API

API FastAPI pour la gestion et le suivi des coûts des machines virtuelles du eCloud de l'Université Grenoble Alpes.

## Architecture

- **Framework**: FastAPI avec Uvicorn
- **Base de données**: PostgreSQL avec SQLAlchemy ORM
- **Migrations**: Alembic
- **Collecte de métriques**: SSH via Paramiko
- **Planification**: APScheduler pour collecte périodique
- **Calcul des coûts**: Règles de tarification configurables

## Fonctionnalités

- ✅ Gestion des machines virtuelles (CRUD)
- ✅ Collecte automatique de métriques (CPU, RAM, Disque)
- ✅ Gestion des utilisateurs système et paquets installés
- ✅ Calcul automatique des coûts par période
- ✅ API REST complète avec documentation OpenAPI
- ✅ Collecte périodique via scheduler

## Prérequis

- **Python 3.8+**
- **PostgreSQL 12+**
- **Git** (pour cloner le projet)
- **Clé SSH** configurée pour accéder aux VMs eCloud

## Installation et Configuration

### 1. Cloner le projet

```bash
cd C:\Projet
git clone <repository-url> finops-ecloud-uga
cd finops-ecloud-uga\backend
```

### 2. Créer un environnement virtuel

```bash
python -m venv venv
venv\Scripts\activate
```

### 3. Installer les dépendances

```bash
pip install -r requirements.txt
```

### 4. Configurer PostgreSQL

#### Créer la base de données et l'utilisateur

Ouvrez PostgreSQL (pgAdmin ou psql) et exécutez :

```sql
-- Créer l'utilisateur
CREATE USER finops_user WITH PASSWORD 'votre_mot_de_passe_sécurisé';

-- Créer la base de données
CREATE DATABASE finops_ecloud OWNER finops_user;

-- Donner les permissions
GRANT ALL PRIVILEGES ON DATABASE finops_ecloud TO finops_user;
```

#### Alternative : Via ligne de commande

```bash
# Se connecter en tant que postgres
psql -U postgres

# Dans psql, exécuter les commandes SQL ci-dessus
```

### 5. Configurer les variables d'environnement

Copiez le fichier d'exemple :

```bash
copy .env.example .env
```

Éditez `.env` avec vos valeurs :

```env
# PostgreSQL
DATABASE_URL=postgresql://finops_user:votre_mot_de_passe@localhost:5432/finops_ecloud

# SSH (pour collecte sur VMs eCloud)
SSH_DEFAULT_PORT=22
SSH_DEFAULT_USERNAME=ecloud
SSH_PRIVATE_KEY_PATH=C:\Users\votre_user\.ssh\id_rsa

# Scheduler (collecte toutes les 5 minutes)
COLLECT_INTERVAL_MINUTES=5

# CORS (pour le frontend)
CORS_ORIGINS=["http://localhost:3000"]
```

### 6. Initialiser la base de données

#### Créer les tables via Alembic

```bash
# Appliquer les migrations
alembic upgrade head
```

#### Initialiser les données de base

```bash
python scripts\seed_data.py
```

Cela crée :
- Types de ressources (CPU, RAM, DISQUE)
- Règles de coût par défaut
- Une machine de test (Debian-leyem-707)

## Lancement de l'application

### Mode développement

```bash
# Avec rechargement automatique
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### Mode production

```bash
# Sans rechargement
uvicorn main:app --host 0.0.0.0 --port 8000
```

L'API sera accessible sur : http://localhost:8000

## Documentation API

Une fois l'application lancée, accédez à la documentation interactive :

- **Swagger UI** : http://localhost:8000/docs
- **ReDoc** : http://localhost:8000/redoc

## Endpoints principaux

### Machines virtuelles
- `GET /api/machines/` - Lister toutes les machines
- `POST /api/machines/` - Créer une nouvelle machine
- `GET /api/machines/{id}` - Détails d'une machine
- `PUT /api/machines/{id}` - Modifier une machine
- `DELETE /api/machines/{id}` - Supprimer une machine

### Métriques
- `GET /api/metriques/` - Historique des métriques
- `POST /api/metriques/collect` - Déclencher une collecte manuelle

### Coûts
- `GET /api/couts/` - Historique des coûts
- `GET /api/couts/estimation/{id_machine}` - Estimation des coûts

### Exports
- `GET /api/exports/` - Exporter les données (CSV/JSON)

## Collecte automatique

Le scheduler démarre automatiquement avec l'application et collecte les métriques toutes les 5 minutes (configurable).

Pour déclencher une collecte manuelle :

```bash
curl -X POST http://localhost:8000/api/metriques/collect
```

## Structure du projet

```
backend/
├── main.py                 # Point d'entrée FastAPI
├── requirements.txt        # Dépendances Python
├── .env.example           # Variables d'environnement (exemple)
├── alembic.ini            # Configuration Alembic
├── alembic/               # Migrations de base de données
├── scripts/
│   ├── seed_data.py       # Script d'initialisation des données
│   └── deploy.sh          # Script de déploiement (Linux)
├── app/
│   ├── config.py          # Configuration Pydantic
│   ├── database.py        # Configuration SQLAlchemy
│   ├── models/            # Modèles de données
│   ├── schemas/           # Schémas Pydantic
│   ├── routers/           # Routes API FastAPI
│   └── services/          # Logique métier
└── README.md              # Cette documentation
```

## Dépannage

### Erreur de connexion PostgreSQL

Vérifiez :
- PostgreSQL est démarré
- L'utilisateur et la base existent
- Le mot de passe dans `.env` est correct
- Le port PostgreSQL (par défaut 5432) n'est pas bloqué

### Erreur SSH lors de la collecte

Vérifiez :
- La clé SSH existe et a les bonnes permissions
- L'utilisateur SSH a accès aux VMs eCloud
- Les VMs sont accessibles depuis votre machine

### Problème de migrations Alembic

```bash
# Voir l'état actuel
alembic current

# Voir les migrations disponibles
alembic history

# Créer une nouvelle migration (si modèle modifié)
alembic revision --autogenerate -m "Description"

# Appliquer les migrations
alembic upgrade head
```

## Développement

### Ajouter une nouvelle fonctionnalité

1. Créer/modifier les modèles dans `app/models/`
2. Générer une migration : `alembic revision --autogenerate`
3. Créer/modifier les schémas dans `app/schemas/`
4. Ajouter les routes dans `app/routers/`
5. Implémenter la logique dans `app/services/`

### Tests

```bash
# Installer pytest si nécessaire
pip install pytest

# Lancer les tests
pytest
```

## Déploiement

Pour déployer en production sur une VM eCloud :

1. Utiliser le script `scripts/deploy.sh` (adapter pour Windows si nécessaire)
2. Configurer un reverse proxy (nginx/apache)
3. Activer SSL/TLS
4. Configurer les variables d'environnement de production
5. Utiliser un gestionnaire de processus (systemd/supervisor)

## Support

Pour toute question ou problème :
- Vérifiez les logs de l'application
- Consultez la documentation API
- Ouvrez une issue sur le repository Git

---

**FinOps eCloud UGA** - Suivi et optimisation des coûts cloud universitaire</content>
<parameter name="filePath">c:\Projet\finops-ecloud-uga\backend\README.md