# FinOps eCloud UGA

Application de suivi et gestion des coûts des machines virtuelles du eCloud de l'Université Grenoble Alpes.

## Architecture

- **Backend** : API FastAPI (Python) avec PostgreSQL
- **Frontend** : Application Next.js (React/TypeScript)

## Prérequis

- **Python 3.8+**
- **Node.js 18+**
- **PostgreSQL 12+**
- **Git**
- **Clé SSH** configurée pour accéder aux VMs eCloud

## Installation et Lancement

### 1. Cloner le projet

```bash
cd C:\Projet
git clone <repository-url> finops-ecloud-uga
cd finops-ecloud-uga
```

### 2. Configuration de la base de données PostgreSQL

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

### 3. Configuration du Backend

```bash
cd backend

# Créer un environnement virtuel
python -m venv venv
venv\Scripts\activate

# Installer les dépendances
pip install -r requirements.txt

# Configurer les variables d'environnement
copy database.env .env
# Éditez .env avec vos valeurs (DATABASE_URL, SSH_PRIVATE_KEY_PATH, etc.)

# Initialiser la base de données
alembic upgrade head
python scripts\seed_data.py
```

### 4. Configuration du Frontend

```bash
cd ../frontend/finops-ecloud-uga

# Installer les dépendances
npm install

# Lancer le serveur de développement
npm run dev
```

### 5. Lancement du Backend

Dans un terminal séparé :

```bash
cd backend
venv\Scripts\activate
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

## Accès aux applications

- **Frontend** : http://localhost:3000
- **Backend API** : http://localhost:8000
- **Documentation API** : http://localhost:8000/docs

## Fonctionnalités principales

- Gestion des machines virtuelles
- Collecte automatique de métriques (CPU, RAM, Disque)
- Calcul des coûts en temps réel
- Exports de données
- Interface utilisateur moderne

## Support

Pour toute question, consultez la documentation ou contactez l'équipe de développement.