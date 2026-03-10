from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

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

router = APIRouter()


@router.get("/", response_model=List[MachineVirtuelleResponse])
def lister_machines(
    statut: str | None = None,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
):
    """Lister toutes les machines virtuelles avec leur statut SSH."""
    query = db.query(MachineVirtuelle)
    if statut:
        query = query.filter(MachineVirtuelle.statut == statut)
    machines = query.offset(skip).limit(limit).all()
    
    # Retourner avec le statut SSH (sans exposer le password)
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
            ssh_configured=bool(m.ssh_password),
        )
        for m in machines
    ]


@router.get("/{id_machine}", response_model=MachineVirtuelleDetail)
def obtenir_machine(id_machine: int, db: Session = Depends(get_db)):
    """Obtenir les details d'une machine virtuelle."""
    machine = db.query(MachineVirtuelle).filter(
        MachineVirtuelle.id_machine == id_machine
    ).first()
    if not machine:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Machine virtuelle {id_machine} non trouvee",
        )
    
    # Derniere metrique pour la date de collecte
    derniere_metrique = db.query(Metrique).filter(
        Metrique.id_machine == id_machine
    ).order_by(Metrique.horodatage.desc()).first()
    
    return MachineVirtuelleDetail(
        id_machine=machine.id_machine,
        nom=machine.nom,
        adresse_ip=machine.adresse_ip,
        os=machine.os,
        statut=machine.statut,
        date_creation=machine.date_creation,
        ssh_username=machine.ssh_username,
        ssh_port=machine.ssh_port,
        ssh_configured=bool(machine.ssh_password),
        nombre_utilisateurs=len(machine.utilisateurs),
        nombre_metriques=len(machine.metriques),
        derniere_collecte=derniere_metrique.horodatage if derniere_metrique else None,
    )


@router.post("/", response_model=MachineVirtuelleResponse, status_code=status.HTTP_201_CREATED)
def creer_machine(machine: MachineVirtuelleCreate, db: Session = Depends(get_db)):
    """
    Creer une nouvelle machine virtuelle.
    
    Les credentials SSH (username, password, port) sont optionnels.
    Si fournis, ils seront utilises pour les collectes automatiques.
    
    Exemple de requete :
    {
        "nom": "mon-serveur",
        "adresse_ip": "192.168.1.100",
        "os": "Debian 13",
        "ssh_username": "admin",
        "ssh_password": "monmotdepasse",
        "ssh_port": 22
    }
    """
    try:
        # Verifier l'unicite de l'adresse IP
        existing = db.query(MachineVirtuelle).filter(
            MachineVirtuelle.adresse_ip == machine.adresse_ip
        ).first()
        if existing:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=f"Une machine avec l'IP {machine.adresse_ip} existe deja (id={existing.id_machine}). Utilisez PUT /machines/{existing.id_machine} pour la modifier.",
            )

        db_machine = MachineVirtuelle(
            nom=machine.nom,
            adresse_ip=machine.adresse_ip,
            os=machine.os,
            statut=machine.statut,
            ssh_username=machine.ssh_username or "ecloud",
            ssh_password=machine.ssh_password,
            ssh_port=machine.ssh_port or 22,
        )
        db.add(db_machine)
        db.commit()
        db.refresh(db_machine)
        
        return MachineVirtuelleResponse(
            id_machine=db_machine.id_machine,
            nom=db_machine.nom,
            adresse_ip=db_machine.adresse_ip,
            os=db_machine.os,
            statut=db_machine.statut,
            date_creation=db_machine.date_creation,
            ssh_username=db_machine.ssh_username,
            ssh_port=db_machine.ssh_port,
            ssh_configured=bool(db_machine.ssh_password),
        )
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erreur lors de la creation de la machine: {str(e)}. Verifiez que la base de donnees est a jour (supprimez finops_ecloud.db et relancez le serveur).",
        )


@router.put("/{id_machine}", response_model=MachineVirtuelleResponse)
def modifier_machine(
    id_machine: int,
    machine_update: MachineVirtuelleUpdate,
    db: Session = Depends(get_db),
):
    """
    Modifier une machine virtuelle existante.
    
    Vous pouvez mettre a jour les credentials SSH ici.
    """
    db_machine = db.query(MachineVirtuelle).filter(
        MachineVirtuelle.id_machine == id_machine
    ).first()
    if not db_machine:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Machine virtuelle {id_machine} non trouvee",
        )

    update_data = machine_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_machine, field, value)

    db.commit()
    db.refresh(db_machine)
    
    return MachineVirtuelleResponse(
        id_machine=db_machine.id_machine,
        nom=db_machine.nom,
        adresse_ip=db_machine.adresse_ip,
        os=db_machine.os,
        statut=db_machine.statut,
        date_creation=db_machine.date_creation,
        ssh_username=db_machine.ssh_username,
        ssh_port=db_machine.ssh_port,
        ssh_configured=bool(db_machine.ssh_password),
    )


@router.delete("/{id_machine}", status_code=status.HTTP_204_NO_CONTENT)
def supprimer_machine(id_machine: int, db: Session = Depends(get_db)):
    """Supprimer une machine virtuelle."""
    db_machine = db.query(MachineVirtuelle).filter(
        MachineVirtuelle.id_machine == id_machine
    ).first()
    if not db_machine:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Machine virtuelle {id_machine} non trouvee",
        )

    db.delete(db_machine)
    db.commit()
    return None


@router.post("/test-connexion", response_model=TestConnexionResponse)
def tester_connexion(data: TestConnexionRequest):
    """
    Tester la connexion SSH a une machine AVANT de l'ajouter.
    
    Permet de verifier que les credentials sont corrects.
    """
    collector = SSHCollector(
        host=data.adresse_ip,
        port=data.ssh_port,
        username=data.ssh_username,
        password=data.ssh_password,
    )
    
    try:
        collector.connect()
        
        # Collecter quelques infos basiques pour confirmer
        hostname = collector.execute_command("hostname").strip()
        os_info = collector.execute_command("cat /etc/os-release | grep PRETTY_NAME | cut -d'=' -f2").strip().replace('"', '')
        
        collector.disconnect()
        
        return TestConnexionResponse(
            success=True,
            message=f"Connexion reussie a {hostname}",
            details={
                "hostname": hostname,
                "os": os_info,
                "ip": data.adresse_ip,
                "username": data.ssh_username,
                "port": data.ssh_port,
            }
        )
    except Exception as e:
        return TestConnexionResponse(
            success=False,
            message=f"Echec de connexion: {str(e)}",
            details={
                "error": str(e),
                "ip": data.adresse_ip,
                "username": data.ssh_username,
                "port": data.ssh_port,
            }
        )


@router.post("/{id_machine}/test-connexion", response_model=TestConnexionResponse)
def tester_connexion_machine_existante(
    id_machine: int,
    db: Session = Depends(get_db),
):
    """
    Tester la connexion SSH a une machine existante en utilisant ses credentials stockes.
    """
    machine = db.query(MachineVirtuelle).filter(
        MachineVirtuelle.id_machine == id_machine
    ).first()
    if not machine:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Machine virtuelle {id_machine} non trouvee",
        )
    
    if not machine.ssh_password:
        return TestConnexionResponse(
            success=False,
            message="Aucun mot de passe SSH configure pour cette machine",
            details={
                "ip": machine.adresse_ip,
                "username": machine.ssh_username,
                "ssh_configured": False,
            }
        )
    
    collector = SSHCollector(
        host=machine.adresse_ip,
        port=machine.ssh_port or 22,
        username=machine.ssh_username or "ecloud",
        password=machine.ssh_password,
    )
    
    try:
        collector.connect()
        hostname = collector.execute_command("hostname").strip()
        collector.disconnect()
        
        return TestConnexionResponse(
            success=True,
            message=f"Connexion reussie a {hostname}",
            details={
                "hostname": hostname,
                "ip": machine.adresse_ip,
                "machine_nom": machine.nom,
            }
        )
    except Exception as e:
        return TestConnexionResponse(
            success=False,
            message=f"Echec de connexion: {str(e)}",
            details={
                "error": str(e),
                "ip": machine.adresse_ip,
                "machine_nom": machine.nom,
            }
        )
