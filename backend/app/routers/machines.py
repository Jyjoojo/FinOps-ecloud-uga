import os
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.config import settings # Ajout de l'import manquant
from app.database import get_db
from app.models.machine_virtuelle import MachineVirtuelle
from app.models.metrique import Metrique
from app.schemas.machine_virtuelle import (
    MachineVirtuelleCreate,
    MachineVirtuelleUpdate,
    MachineVirtuelleResponse,
    MachineVirtuelleDetail,
    TestConnexionRequest,
    TestConnexionResponse,
)
from app.services.ssh_collector import SSHCollector
from app.services.collecte_service import collect_for_machine

router = APIRouter()

@router.get("/", response_model=List[MachineVirtuelleResponse])
def lister_machines(
    statut: str | None = None,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
):
    """Lister toutes les machines virtuelles."""
    query = db.query(MachineVirtuelle)
    if statut:
        query = query.filter(MachineVirtuelle.statut == statut)
    machines = query.offset(skip).limit(limit).all()
    
    # ssh_configured est toujours True pour les machines en base (Option 1)
    return [
        MachineVirtuelleResponse(
            id_machine=m.id_machine,
            nom=m.nom,
            adresse_ip=m.adresse_ip,
            os=m.os,
            statut=m.statut,
            date_creation=m.date_creation,
            ssh_username=m.ssh_username,
            ssh_port=m.ssh_port,
            ssh_configured=True, 
        )
        for m in machines
    ]

@router.get("/{id_machine}", response_model=MachineVirtuelleDetail)
def obtenir_machine(id_machine: int, db: Session = Depends(get_db)):
    """Obtenir les détails d'une machine."""
    machine = db.query(MachineVirtuelle).filter(MachineVirtuelle.id_machine == id_machine).first()
    if not machine:
        raise HTTPException(status_code=404, detail="Machine non trouvée")
    
    derniere_metrique = db.query(Metrique).filter(Metrique.id_machine == id_machine).order_by(Metrique.timestamp.desc()).first()
    
    return MachineVirtuelleDetail(
        id_machine=machine.id_machine,
        nom=machine.nom,
        adresse_ip=machine.adresse_ip,
        os=machine.os,
        statut=machine.statut,
        date_creation=machine.date_creation,
        ssh_username=machine.ssh_username,
        ssh_port=machine.ssh_port,
        ssh_configured=True,
        nombre_utilisateurs=len(machine.utilisateurs),
        nombre_metriques=len(machine.metriques),
        derniere_collecte=derniere_metrique.timestamp if derniere_metrique else None,
        paquets=machine.paquets
    )

@router.post("/", response_model=MachineVirtuelleResponse, status_code=status.HTTP_201_CREATED)
def creer_machine(machine: MachineVirtuelleCreate, db: Session = Depends(get_db)):
    # 1. Charger la clé publique locale
    pub_key_path = os.path.expanduser(settings.SSH_PRIVATE_KEY_PATH) + ".pub"
    if not os.path.exists(pub_key_path):
        raise HTTPException(status_code=500, detail="Clé publique serveur introuvable")
    
    with open(pub_key_path, "r") as f:
        public_key = f.read().strip()

    # 2. Déploiement via mot de passe
    collector = SSHCollector(
        host=machine.adresse_ip, 
        port=machine.ssh_port,
        username=machine.ssh_username, 
        password=machine.ssh_password
    )
    
    if not collector.connect():
        raise HTTPException(status_code=401, detail="Identifiants SSH invalides")

    if not collector.deploy_public_key(public_key):
        collector.disconnect()
        raise HTTPException(status_code=500, detail="Échec déploiement clé SSH")
    
    collector.disconnect()

    # 3. VERIFICATION : Tester la connexion par CLE avant de valider
    tester = SSHCollector(
        host=machine.adresse_ip,
        port=machine.ssh_port,
        username=machine.ssh_username,
        password=None # Force l'usage de la clé
    )
    if not tester.connect():
        raise HTTPException(status_code=500, detail="Clé déployée mais test de connexion par clé échoué")
    tester.disconnect()

    # 4. Enregistrement en base (SANS ssh_password)
    db_machine = MachineVirtuelle(
        nom=machine.nom,
        adresse_ip=machine.adresse_ip,
        os=machine.os,
        ssh_username=machine.ssh_username,
        ssh_port=machine.ssh_port or 22,
        statut=machine.statut
        # ssh_password supprimé ici pour corriger le TypeError
    )
    db.add(db_machine)
    db.commit()
    db.refresh(db_machine)

    # 5. Lancer la collecte initiale
    collect_for_machine(db, db_machine)
    
    return db_machine

# ... (garder modifier_machine, supprimer_machine et les tests de connexion à la fin)