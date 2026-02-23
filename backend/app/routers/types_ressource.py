from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.models.type_ressource import TypeRessource
from app.schemas.type_ressource import (
    TypeRessourceCreate,
    TypeRessourceUpdate,
    TypeRessourceResponse,
)

router = APIRouter()


@router.get("/", response_model=List[TypeRessourceResponse])
def lister_types(db: Session = Depends(get_db)):
    """Lister tous les types de ressource."""
    types = db.query(TypeRessource).all()
    return types


@router.get("/{id_type}", response_model=TypeRessourceResponse)
def obtenir_type(id_type: int, db: Session = Depends(get_db)):
    """Obtenir un type de ressource par son ID."""
    type_res = db.query(TypeRessource).filter(TypeRessource.id_type == id_type).first()
    if not type_res:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Type de ressource {id_type} non trouve",
        )
    return type_res


@router.post("/", response_model=TypeRessourceResponse, status_code=status.HTTP_201_CREATED)
def creer_type(type_res: TypeRessourceCreate, db: Session = Depends(get_db)):
    """Creer un nouveau type de ressource."""
    # Verifier l'unicite du nom
    existing = db.query(TypeRessource).filter(TypeRessource.nom == type_res.nom).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Le type de ressource '{type_res.nom}' existe deja",
        )

    db_type = TypeRessource(**type_res.model_dump())
    db.add(db_type)
    db.commit()
    db.refresh(db_type)
    return db_type


@router.put("/{id_type}", response_model=TypeRessourceResponse)
def modifier_type(
    id_type: int,
    type_update: TypeRessourceUpdate,
    db: Session = Depends(get_db),
):
    """Modifier un type de ressource."""
    db_type = db.query(TypeRessource).filter(TypeRessource.id_type == id_type).first()
    if not db_type:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Type de ressource {id_type} non trouve",
        )

    update_data = type_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_type, field, value)

    db.commit()
    db.refresh(db_type)
    return db_type


@router.delete("/{id_type}", status_code=status.HTTP_204_NO_CONTENT)
def supprimer_type(id_type: int, db: Session = Depends(get_db)):
    """Supprimer un type de ressource."""
    db_type = db.query(TypeRessource).filter(TypeRessource.id_type == id_type).first()
    if not db_type:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Type de ressource {id_type} non trouve",
        )
    db.delete(db_type)
    db.commit()
    return None
