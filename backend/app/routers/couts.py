from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime

from app.database import get_db
from app.models.cout import Cout
from app.models.regle_cout import RegleCout
from app.models.machine_virtuelle import MachineVirtuelle
from app.models.type_ressource import TypeRessource
from app.schemas.cout import (
    CoutResponse,
    CoutDetail,
    CoutEstimation,
    CoutEstimationResponse,
    RegleCoutCreate,
    RegleCoutUpdate,
    RegleCoutResponse,
)
from app.services.cost_calculator import CostCalculator
from sqlalchemy import func

router = APIRouter()


# ---------- Regles de cout ----------

@router.get("/regles", response_model=List[RegleCoutResponse])
def lister_regles(db: Session = Depends(get_db)):
    """Lister toutes les regles de calcul de cout."""
    regles = db.query(RegleCout).all()
    return regles


@router.post("/regles", response_model=RegleCoutResponse, status_code=status.HTTP_201_CREATED)
def creer_regle(regle: RegleCoutCreate, db: Session = Depends(get_db)):
    """Creer une nouvelle regle de cout."""
    # Verifier que le type de ressource existe
    type_res = db.query(TypeRessource).filter(
        TypeRessource.id_type == regle.id_type_ressource
    ).first()
    if not type_res:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Type de ressource {regle.id_type_ressource} non trouve",
        )

    db_regle = RegleCout(**regle.model_dump())
    db.add(db_regle)
    db.commit()
    db.refresh(db_regle)
    return db_regle


@router.put("/regles/{id_regle}", response_model=RegleCoutResponse)
def modifier_regle(
    id_regle: int,
    regle_update: RegleCoutUpdate,
    db: Session = Depends(get_db),
):
    """Modifier une regle de cout existante."""
    db_regle = db.query(RegleCout).filter(RegleCout.id_regle == id_regle).first()
    if not db_regle:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Regle de cout {id_regle} non trouvee",
        )

    update_data = regle_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_regle, field, value)

    db.commit()
    db.refresh(db_regle)
    return db_regle


@router.delete("/regles/{id_regle}", status_code=status.HTTP_204_NO_CONTENT)
def supprimer_regle(id_regle: int, db: Session = Depends(get_db)):
    """Supprimer une regle de cout."""
    db_regle = db.query(RegleCout).filter(RegleCout.id_regle == id_regle).first()
    if not db_regle:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Regle de cout {id_regle} non trouvee",
        )
    db.delete(db_regle)
    db.commit()
    return None


# ---------- Couts ----------

@router.get("/", response_model=List[CoutResponse])
def lister_couts(
    id_machine: Optional[int] = None,
    id_paquet: Optional[int] = None, 
    id_user: Optional[int] = None, 
    periode: Optional[str] = None,
    date_debut: Optional[datetime] = None,
    date_fin: Optional[datetime] = None,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
):
    """Lister les couts calcules."""
    query = db.query(Cout)

    if id_machine:
        query = query.filter(Cout.id_machine == id_machine)
    if id_paquet:
        query = query.filter(Cout.id_paquet == id_paquet)
    if id_user:
        query = query.filter(Cout.id_user == id_user)
    if periode:
        query = query.filter(Cout.periode == periode)
    if date_debut:
        query = query.filter(Cout.date_debut >= date_debut)
    if date_fin:
        query = query.filter(Cout.date_fin <= date_fin)

    couts = query.order_by(Cout.date_calcul.desc()).offset(skip).limit(limit).all()
    return couts


@router.get("/details/{id_machine}", response_model=List[CoutDetail])
def obtenir_couts_detailles(
    id_machine: int,
    periode: Optional[str] = None,
    db: Session = Depends(get_db),
):
    """Obtenir les couts detailles d'une machine avec informations enrichies."""
    machine = db.query(MachineVirtuelle).filter(
        MachineVirtuelle.id_machine == id_machine
    ).first()
    if not machine:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Machine virtuelle {id_machine} non trouvee",
        )

    query = (
        db.query(
            Cout,
            MachineVirtuelle.nom.label("nom_machine"),
            TypeRessource.nom.label("type_ressource"),
            RegleCout.cout_unitaire,
        )
        .join(MachineVirtuelle, Cout.id_machine == MachineVirtuelle.id_machine)
        .join(RegleCout, Cout.id_regle == RegleCout.id_regle)
        .join(TypeRessource, RegleCout.id_type_ressource == TypeRessource.id_type)
        .filter(Cout.id_machine == id_machine)
    )

    if periode:
        query = query.filter(Cout.periode == periode)

    results = query.order_by(Cout.date_calcul.desc()).all()

    couts_detail = []
    for row in results:
        cout = row[0]
        couts_detail.append(
            CoutDetail(
                id_cout=cout.id_cout,
                montant=cout.montant,
                periode=cout.periode,
                date_debut=cout.date_debut,
                date_fin=cout.date_fin,
                date_calcul=cout.date_calcul,
                id_machine=cout.id_machine,
                id_regle=cout.id_regle,
                nom_machine=row[1],
                type_ressource=row[2],
                cout_unitaire=row[3],
            )
        )
    return couts_detail


@router.post("/estimer", response_model=CoutEstimationResponse)
def estimer_cout(estimation: CoutEstimation, db: Session = Depends(get_db)):
    """Estimer le cout d'une machine virtuelle (ou sous-entité) sur une periode donnee."""
    calculator = CostCalculator(db)
    try:
        result = calculator.estimer_cout(
            id_machine=estimation.id_machine,
            periode=estimation.periode,
            date_debut=estimation.date_debut,
            date_fin=estimation.date_fin,
            id_paquet=getattr(estimation, 'id_paquet', None),
            id_user=getattr(estimation, 'id_user', None)
        )
        return result
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e),
        )


@router.post("/calculer/{id_machine}")
def calculer_et_sauvegarder_cout(
    id_machine: int,
    periode: str = "mois",
    date_debut: Optional[datetime] = None,
    date_fin: Optional[datetime] = None,
    id_paquet: Optional[int] = None,  # Nouveau paramètre optionnel
    id_user: Optional[int] = None,    # Nouveau paramètre optionnel
    db: Session = Depends(get_db),
):
    """Calculer et sauvegarder les couts d'une machine (globale, paquet ou user)."""
    calculator = CostCalculator(db)
    try:
        couts_sauvegardes = calculator.calculer_et_sauvegarder(
            id_machine=id_machine,
            periode=periode,
            date_debut=date_debut,
            date_fin=date_fin,
            id_paquet=id_paquet,
            id_user=id_user
        )
        return {
            "message": f"{len(couts_sauvegardes)} couts calcules et sauvegardes",
            "couts": [
                {
                    "id_cout": c.id_cout, 
                    "montant": c.montant, 
                    "periode": c.periode,
                    "id_paquet": c.id_paquet,
                    "id_user": c.id_user
                }
                for c in couts_sauvegardes
            ],
        }
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e),
        )


@router.get("/total/{id_machine}")
def obtenir_cout_total(
    id_machine: int,
    periode: Optional[str] = None,
    date_debut: Optional[datetime] = None,
    date_fin: Optional[datetime] = None,
    db: Session = Depends(get_db),
):
    """Obtenir le cout total d'une machine sur une periode."""
    machine = db.query(MachineVirtuelle).filter(
        MachineVirtuelle.id_machine == id_machine
    ).first()
    if not machine:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Machine virtuelle {id_machine} non trouvee",
        )



    query = db.query(func.sum(Cout.montant)).filter(Cout.id_machine == id_machine)

    if periode:
        query = query.filter(Cout.periode == periode)
    if date_debut:
        query = query.filter(Cout.date_debut >= date_debut)
    if date_fin:
        query = query.filter(Cout.date_fin <= date_fin)

    total = query.scalar() or 0.0

    return {
        "id_machine": id_machine,
        "nom_machine": machine.nom,
        "total": round(total, 2),
        "periode": periode,
    }