from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.models.paquet import Paquet
from app.schemas.paquet import PaquetCreate, PaquetUpdate, PaquetResponse

router = APIRouter()


@router.get("/", response_model=List[PaquetResponse])
def lister_paquets(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """Lister tous les paquets."""
    paquets = db.query(Paquet).offset(skip).limit(limit).all()
    return paquets


@router.get("/{id_paquet}", response_model=PaquetResponse)
def obtenir_paquet(id_paquet: int, db: Session = Depends(get_db)):
    """Obtenir un paquet par son ID."""
    paquet = db.query(Paquet).filter(Paquet.id_paquet == id_paquet).first()
    if not paquet:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Paquet {id_paquet} non trouve",
        )
    return paquet


@router.post("/", response_model=PaquetResponse, status_code=status.HTTP_201_CREATED)
def creer_paquet(paquet: PaquetCreate, db: Session = Depends(get_db)):
    """Creer un nouveau paquet."""
    db_paquet = Paquet(**paquet.model_dump())
    db.add(db_paquet)
    db.commit()
    db.refresh(db_paquet)
    return db_paquet


@router.put("/{id_paquet}", response_model=PaquetResponse)
def modifier_paquet(
    id_paquet: int,
    paquet_update: PaquetUpdate,
    db: Session = Depends(get_db),
):
    """Modifier un paquet existant."""
    db_paquet = db.query(Paquet).filter(Paquet.id_paquet == id_paquet).first()
    if not db_paquet:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Paquet {id_paquet} non trouve",
        )

    update_data = paquet_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_paquet, field, value)

    db.commit()
    db.refresh(db_paquet)
    return db_paquet


@router.delete("/{id_paquet}", status_code=status.HTTP_204_NO_CONTENT)
def supprimer_paquet(id_paquet: int, db: Session = Depends(get_db)):
    """Supprimer un paquet."""
    db_paquet = db.query(Paquet).filter(Paquet.id_paquet == id_paquet).first()
    if not db_paquet:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Paquet {id_paquet} non trouve",
        )
    db.delete(db_paquet)
    db.commit()
    return None
