from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.models.machine_virtuelle import MachineVirtuelle
from app.schemas.machine_virtuelle import (
    MachineVirtuelleCreate,
    MachineVirtuelleUpdate,
    MachineVirtuelleResponse,
    MachineVirtuelleDetail,
)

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
    return machines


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
    return MachineVirtuelleDetail(
        id_machine=machine.id_machine,
        nom=machine.nom,
        adresse_ip=machine.adresse_ip,
        os=machine.os,
        statut=machine.statut,
        date_creation=machine.date_creation,
        nombre_utilisateurs=len(machine.utilisateurs),
        nombre_metriques=len(machine.metriques),
    )


@router.post("/", response_model=MachineVirtuelleResponse, status_code=status.HTTP_201_CREATED)
def creer_machine(machine: MachineVirtuelleCreate, db: Session = Depends(get_db)):
    """Creer une nouvelle machine virtuelle."""
    # Verifier l'unicite de l'adresse IP
    existing = db.query(MachineVirtuelle).filter(
        MachineVirtuelle.adresse_ip == machine.adresse_ip
    ).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Une machine avec l'IP {machine.adresse_ip} existe deja",
        )

    db_machine = MachineVirtuelle(**machine.model_dump())
    db.add(db_machine)
    db.commit()
    db.refresh(db_machine)
    return db_machine


@router.put("/{id_machine}", response_model=MachineVirtuelleResponse)
def modifier_machine(
    id_machine: int,
    machine_update: MachineVirtuelleUpdate,
    db: Session = Depends(get_db),
):
    """Modifier une machine virtuelle existante."""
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
    return db_machine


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
