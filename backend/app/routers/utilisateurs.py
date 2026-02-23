from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.models.utilisateur_systeme import UtilisateurSysteme
from app.models.machine_virtuelle import MachineVirtuelle
from app.schemas.utilisateur_systeme import (
    UtilisateurSystemeCreate,
    UtilisateurSystemeUpdate,
    UtilisateurSystemeResponse,
)

router = APIRouter()


@router.get("/", response_model=List[UtilisateurSystemeResponse])
def lister_utilisateurs(
    id_machine: int | None = None,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
):
    """Lister les utilisateurs systeme."""
    query = db.query(UtilisateurSysteme)
    if id_machine:
        query = query.filter(UtilisateurSysteme.id_machine == id_machine)
    utilisateurs = query.offset(skip).limit(limit).all()
    return utilisateurs


@router.get("/{id_user}", response_model=UtilisateurSystemeResponse)
def obtenir_utilisateur(id_user: int, db: Session = Depends(get_db)):
    """Obtenir un utilisateur par son ID."""
    utilisateur = db.query(UtilisateurSysteme).filter(
        UtilisateurSysteme.id_user == id_user
    ).first()
    if not utilisateur:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Utilisateur {id_user} non trouve",
        )
    return utilisateur


@router.post("/", response_model=UtilisateurSystemeResponse, status_code=status.HTTP_201_CREATED)
def creer_utilisateur(utilisateur: UtilisateurSystemeCreate, db: Session = Depends(get_db)):
    """Creer un nouvel utilisateur systeme."""
    # Verifier que la machine existe
    machine = db.query(MachineVirtuelle).filter(
        MachineVirtuelle.id_machine == utilisateur.id_machine
    ).first()
    if not machine:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Machine virtuelle {utilisateur.id_machine} non trouvee",
        )

    db_utilisateur = UtilisateurSysteme(**utilisateur.model_dump())
    db.add(db_utilisateur)
    db.commit()
    db.refresh(db_utilisateur)
    return db_utilisateur


@router.put("/{id_user}", response_model=UtilisateurSystemeResponse)
def modifier_utilisateur(
    id_user: int,
    utilisateur_update: UtilisateurSystemeUpdate,
    db: Session = Depends(get_db),
):
    """Modifier un utilisateur systeme."""
    db_utilisateur = db.query(UtilisateurSysteme).filter(
        UtilisateurSysteme.id_user == id_user
    ).first()
    if not db_utilisateur:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Utilisateur {id_user} non trouve",
        )

    update_data = utilisateur_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_utilisateur, field, value)

    db.commit()
    db.refresh(db_utilisateur)
    return db_utilisateur


@router.delete("/{id_user}", status_code=status.HTTP_204_NO_CONTENT)
def supprimer_utilisateur(id_user: int, db: Session = Depends(get_db)):
    """Supprimer un utilisateur systeme."""
    db_utilisateur = db.query(UtilisateurSysteme).filter(
        UtilisateurSysteme.id_user == id_user
    ).first()
    if not db_utilisateur:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Utilisateur {id_user} non trouve",
        )
    db.delete(db_utilisateur)
    db.commit()
    return None
