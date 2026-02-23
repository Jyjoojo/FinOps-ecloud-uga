#!/bin/bash
# ==============================================
# Script de deploiement FinOps eCloud Backend
# A executer sur la VM Debian eCloud de l'UGA
# ssh ecloud@129.88.212.71
# ==============================================

set -e

echo "========================================="
echo "  FinOps eCloud - Deploiement Backend    "
echo "========================================="

# 1. Mise a jour systeme
echo ""
echo "[1/7] Mise a jour des paquets systeme..."
sudo apt update && sudo apt upgrade -y

# 2. Installation des dependances systeme
echo ""
echo "[2/7] Installation des dependances systeme..."
sudo apt install -y \
    python3 \
    python3-pip \
    python3-venv \
    postgresql \
    postgresql-client \
    libpq-dev \
    git \
    curl

# 3. Configuration PostgreSQL
echo ""
echo "[3/7] Configuration de PostgreSQL..."
sudo systemctl enable postgresql
sudo systemctl start postgresql

# Creer l'utilisateur et la base de donnees
sudo -u postgres psql -c "CREATE USER finops_user WITH PASSWORD 'changez_ce_mot_de_passe';" 2>/dev/null || echo "Utilisateur finops_user existe deja"
sudo -u postgres psql -c "CREATE DATABASE finops_ecloud OWNER finops_user;" 2>/dev/null || echo "Base finops_ecloud existe deja"
sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE finops_ecloud TO finops_user;"

# 4. Configuration du projet Python
echo ""
echo "[4/7] Configuration de l'environnement Python..."
PROJECT_DIR="$HOME/finops-ecloud-backend"

if [ ! -d "$PROJECT_DIR" ]; then
    mkdir -p "$PROJECT_DIR"
fi

cd "$PROJECT_DIR"

# Creer l'environnement virtuel
if [ ! -d "venv" ]; then
    python3 -m venv venv
fi

source venv/bin/activate

# Copier les fichiers du projet (suppose que les fichiers sont deja transferes)
echo "Assurez-vous que les fichiers du projet sont dans $PROJECT_DIR"

# Installer les dependances Python
pip install --upgrade pip
pip install -r requirements.txt

# 5. Configuration du fichier .env
echo ""
echo "[5/7] Configuration du fichier .env..."
if [ ! -f ".env" ]; then
    cat > .env << 'EOF'
DATABASE_URL=postgresql://finops_user:changez_ce_mot_de_passe@localhost:5432/finops_ecloud
SSH_DEFAULT_PORT=22
SSH_DEFAULT_USERNAME=ecloud
SSH_PRIVATE_KEY_PATH=~/.ssh/id_rsa
COLLECT_INTERVAL_MINUTES=5
CORS_ORIGINS=["http://localhost:3000"]
EOF
    echo "Fichier .env cree. MODIFIEZ LE MOT DE PASSE dans .env et PostgreSQL !"
else
    echo "Fichier .env existant conserve."
fi

# 6. Initialisation de la base de donnees
echo ""
echo "[6/7] Initialisation de la base de donnees..."
# Alembic migration
if [ -d "alembic" ]; then
    alembic upgrade head 2>/dev/null || echo "Migration Alembic ignoree (premiere fois, utilisation de create_all)"
fi

# 7. Creation du service systemd
echo ""
echo "[7/7] Creation du service systemd..."
sudo tee /etc/systemd/system/finops-backend.service > /dev/null << EOF
[Unit]
Description=FinOps eCloud Backend API
After=network.target postgresql.service

[Service]
Type=simple
User=ecloud
WorkingDirectory=$PROJECT_DIR
Environment=PATH=$PROJECT_DIR/venv/bin
ExecStart=$PROJECT_DIR/venv/bin/uvicorn main:app --host 0.0.0.0 --port 8000
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
EOF

sudo systemctl daemon-reload
sudo systemctl enable finops-backend
sudo systemctl restart finops-backend

echo ""
echo "========================================="
echo "  Deploiement termine !                  "
echo "========================================="
echo ""
echo "  API accessible sur: http://129.88.212.71:8000"
echo "  Documentation:      http://129.88.212.71:8000/docs"
echo "  Health check:       http://129.88.212.71:8000/api/v1/health"
echo ""
echo "  Commandes utiles:"
echo "    sudo systemctl status finops-backend"
echo "    sudo journalctl -u finops-backend -f"
echo ""
echo "  IMPORTANT: Modifiez le mot de passe PostgreSQL !"
echo "========================================="
