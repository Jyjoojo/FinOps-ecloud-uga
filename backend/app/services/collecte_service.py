"""
Service de collecte de metriques.
Orchestre la collecte SSH et la persistance en base de donnees.
"""

import logging
from datetime import datetime, timezone
from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.models.machine_virtuelle import MachineVirtuelle
from app.models.utilisateur_systeme import UtilisateurSysteme
from app.models.paquet import Paquet
from app.models.type_ressource import TypeRessource
from app.models.metrique import Metrique
from app.services.ssh_collector import SSHCollector

logger = logging.getLogger(__name__)


def get_or_create_type_ressource(db: Session, nom: str, unite: str) -> TypeRessource:
    """Recupere ou cree un type de ressource."""
    tr = db.query(TypeRessource).filter(TypeRessource.nom == nom).first()
    if not tr:
        tr = TypeRessource(nom=nom, unite=unite)
        db.add(tr)
        db.flush()
    return tr


def get_or_create_user(db: Session, nom_user: str, id_machine: int) -> UtilisateurSysteme:
    """Recupere ou cree un utilisateur systeme."""
    user = (
        db.query(UtilisateurSysteme)
        .filter(
            UtilisateurSysteme.nom_user == nom_user,
            UtilisateurSysteme.id_machine == id_machine,
        )
        .first()
    )
    if not user:
        user = UtilisateurSysteme(nom_user=nom_user, id_machine=id_machine)
        db.add(user)
        db.flush()
    return user


def get_or_create_paquet(db: Session, nom_paquet: str, version: str = None) -> Paquet:
    """Recupere ou cree un paquet."""
    paquet = db.query(Paquet).filter(Paquet.nom_paquet == nom_paquet).first()
    if not paquet:
        paquet = Paquet(nom_paquet=nom_paquet, version=version)
        db.add(paquet)
        db.flush()
    elif version and paquet.version != version:
        paquet.version = version
        db.flush()
    return paquet


def collect_for_machine(
    db: Session,
    machine: MachineVirtuelle,
    password: str = None,
) -> bool:
    """
    Collecte les metriques pour une machine virtuelle specifique.
    
    Priorite pour le mot de passe :
    1. Parametre `password` (passe dans l'API)
    2. `machine.ssh_password` (stocke en base)
    3. Cle SSH (~/.ssh/id_rsa)
    """
    logger.info("Debut collecte pour %s (%s)", machine.nom, machine.adresse_ip)

    # Utilise le password fourni, sinon celui stocke en base
    ssh_password = password or machine.ssh_password
    ssh_username = machine.ssh_username or "ecloud"
    ssh_port = machine.ssh_port or 22

    collector = SSHCollector(
        host=machine.adresse_ip,
        port=ssh_port,
        username=ssh_username,
        password=ssh_password,
    )
    data = collector.collect_all()

    if data is None:
        logger.error("Echec collecte pour %s", machine.nom)
        return False

    now = datetime.now(timezone.utc)

    try:
        # Types de ressource
        type_cpu = get_or_create_type_ressource(db, "CPU", "%")
        type_ram = get_or_create_type_ressource(db, "RAM", "MB")
        type_disk = get_or_create_type_ressource(db, "DISQUE", "GB")

        # Metriques CPU
        db.add(Metrique(
            valeur=data.cpu_percent,
            timestamp=now,
            id_machine=machine.id_machine,
            id_type_ressource=type_cpu.id_type,
        ))

        # Metriques RAM
        db.add(Metrique(
            valeur=data.ram_used_mb,
            timestamp=now,
            id_machine=machine.id_machine,
            id_type_ressource=type_ram.id_type,
        ))

        # Metriques Disque
        db.add(Metrique(
            valeur=data.disk_used_gb,
            timestamp=now,
            id_machine=machine.id_machine,
            id_type_ressource=type_disk.id_type,
        ))

        # Utilisateurs systeme
        for nom_user in data.utilisateurs:
            get_or_create_user(db, nom_user, machine.id_machine)

        # Paquets
        for pkg in data.paquets:
            get_or_create_paquet(db, pkg["nom"], pkg.get("version"))

        db.commit()
        logger.info("Collecte reussie pour %s", machine.nom)
        return True
    except Exception as e:
        db.rollback()
        logger.error("Erreur persistance pour %s: %s", machine.nom, str(e))
        return False


def collect_all_machines():
    """Collecte les metriques pour toutes les machines actives. (utilise par le scheduler)"""
    db = SessionLocal()
    try:
        machines = (
            db.query(MachineVirtuelle)
            .filter(MachineVirtuelle.statut == "active")
            .all()
        )
        logger.info("Collecte programmee pour %d machines actives", len(machines))
        results = {}
        for machine in machines:
            results[machine.nom] = collect_for_machine(db, machine)
        return results
    finally:
        db.close()
