import os
import logging
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric import rsa
from app.config import settings

logger = logging.getLogger(__name__)

def ensure_ssh_keys():
    """Génère la paire de clés SSH du serveur si elle n'existe pas."""
    private_path = os.path.expanduser(settings.SSH_PRIVATE_KEY_PATH)
    public_path = private_path + ".pub"

    if os.path.exists(private_path):
        logger.info(f"Clé SSH existante trouvée : {private_path}")
        return

    logger.info("Génération d'une nouvelle paire de clés SSH pour le serveur...")
    
    # Créer le répertoire .ssh si besoin
    os.makedirs(os.path.dirname(private_path), exist_ok=True)

    # Générer la clé privée RSA
    key = rsa.generate_private_key(public_exponent=65537, key_size=4096)

    # Sauvegarder la clé privée
    private_key = key.private_bytes(
        encoding=serialization.Encoding.PEM,
        format=serialization.PrivateFormat.TraditionalOpenSSL,
        encryption_algorithm=serialization.NoEncryption()
    )
    with open(private_path, "wb") as f:
        f.write(private_key)
    os.chmod(private_path, 0o600)

    # Sauvegarder la clé publique
    public_key = key.public_key().public_bytes(
        encoding=serialization.Encoding.OpenSSH,
        format=serialization.PublicFormat.OpenSSH
    )
    with open(public_path, "wb") as f:
        f.write(public_key)
    
    logger.info(f"Paire de clés SSH générée avec succès dans {os.path.dirname(private_path)}")