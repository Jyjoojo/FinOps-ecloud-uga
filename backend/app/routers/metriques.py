from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List, Optional
from datetime import datetime

from app.database import get_db
from app.models.metrique import Metrique
from app.models.machine_virtuelle import MachineVirtuelle
from app.models.type_ressource import TypeRessource
from app.models.utilisateur_systeme import UtilisateurSysteme
from app.models.paquet import Paquet
from app.schemas.metrique import MetriqueCreate, MetriqueResponse, MetriqueDetail

router = APIRouter()


@router.get("/", response_model=List[MetriqueResponse])
def lister_metriques(
    id_machine: Optional[int] = None,
    id_type_ressource: Optional[int] = None,
    id_user: Optional[int] = None,
    id_paquet: Optional[int] = None,
    date_debut: Optional[datetime] = None,
    date_fin: Optional[datetime] = None,
    skip: int = 0,
    limit: int = Query(default=100, le=1000),
    db: Session = Depends(get_db),
):
    """Lister les metriques avec filtres optionnels."""
    query = db.query(Metrique)

    if id_machine:
        query = query.filter(Metrique.id_machine == id_machine)
    if id_type_ressource:
        query = query.filter(Metrique.id_type_ressource == id_type_ressource)
    if id_user:
        query = query.filter(Metrique.id_user == id_user)
    if id_paquet:
        query = query.filter(Metrique.id_paquet == id_paquet)
    if date_debut:
        query = query.filter(Metrique.timestamp >= date_debut)
    if date_fin:
        query = query.filter(Metrique.timestamp <= date_fin)

    metriques = query.order_by(Metrique.timestamp.desc()).offset(skip).limit(limit).all()
    return metriques


@router.get("/details", response_model=List[MetriqueDetail])
def lister_metriques_detaillees(
    id_machine: Optional[int] = None,
    id_type_ressource: Optional[int] = None,
    date_debut: Optional[datetime] = None,
    date_fin: Optional[datetime] = None,
    skip: int = 0,
    limit: int = Query(default=100, le=1000),
    db: Session = Depends(get_db),
):
    """Lister les metriques avec details enrichis (noms des machines, types, etc.)."""
    query = (
        db.query(
            Metrique,
            MachineVirtuelle.nom.label("nom_machine"),
            TypeRessource.nom.label("type_ressource_nom"),
            TypeRessource.unite.label("type_ressource_unite"),
            UtilisateurSysteme.nom_user.label("nom_utilisateur"),
            Paquet.nom_paquet.label("nom_paquet"),
        )
        .join(MachineVirtuelle, Metrique.id_machine == MachineVirtuelle.id_machine)
        .join(TypeRessource, Metrique.id_type_ressource == TypeRessource.id_type)
        .outerjoin(UtilisateurSysteme, Metrique.id_user == UtilisateurSysteme.id_user)
        .outerjoin(Paquet, Metrique.id_paquet == Paquet.id_paquet)
    )

    if id_machine:
        query = query.filter(Metrique.id_machine == id_machine)
    if id_type_ressource:
        query = query.filter(Metrique.id_type_ressource == id_type_ressource)
    if date_debut:
        query = query.filter(Metrique.timestamp >= date_debut)
    if date_fin:
        query = query.filter(Metrique.timestamp <= date_fin)

    results = query.order_by(Metrique.timestamp.desc()).offset(skip).limit(limit).all()

    metriques_detail = []
    for row in results:
        metrique = row[0]
        metriques_detail.append(
            MetriqueDetail(
                id_metrique=metrique.id_metrique,
                valeur=metrique.valeur,
                timestamp=metrique.timestamp,
                id_machine=metrique.id_machine,
                id_type_ressource=metrique.id_type_ressource,
                id_user=metrique.id_user,
                id_paquet=metrique.id_paquet,
                nom_machine=row[1],
                type_ressource_nom=row[2],
                type_ressource_unite=row[3],
                nom_utilisateur=row[4],
                nom_paquet=row[5],
            )
        )
    return metriques_detail


@router.get("/statistiques/{id_machine}")
def obtenir_statistiques(
    id_machine: int,
    date_debut: Optional[datetime] = None,
    date_fin: Optional[datetime] = None,
    db: Session = Depends(get_db),
):
    """Obtenir les statistiques de consommation d'une machine."""
    # Verifier que la machine existe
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
            TypeRessource.nom,
            TypeRessource.unite,
            func.avg(Metrique.valeur).label("moyenne"),
            func.min(Metrique.valeur).label("minimum"),
            func.max(Metrique.valeur).label("maximum"),
            func.count(Metrique.id_metrique).label("nombre_mesures"),
        )
        .join(TypeRessource, Metrique.id_type_ressource == TypeRessource.id_type)
        .filter(Metrique.id_machine == id_machine)
    )

    if date_debut:
        query = query.filter(Metrique.timestamp >= date_debut)
    if date_fin:
        query = query.filter(Metrique.timestamp <= date_fin)

    results = query.group_by(TypeRessource.nom, TypeRessource.unite).all()

    statistiques = []
    for row in results:
        statistiques.append({
            "type_ressource": row[0],
            "unite": row[1],
            "moyenne": round(row[2], 2) if row[2] else 0,
            "minimum": round(row[3], 2) if row[3] else 0,
            "maximum": round(row[4], 2) if row[4] else 0,
            "nombre_mesures": row[5],
        })

    return {
        "id_machine": id_machine,
        "nom_machine": machine.nom,
        "statistiques": statistiques,
    }


@router.post("/", response_model=MetriqueResponse, status_code=status.HTTP_201_CREATED)
def creer_metrique(metrique: MetriqueCreate, db: Session = Depends(get_db)):
    """Enregistrer une nouvelle metrique."""
    # Verifier que la machine existe
    machine = db.query(MachineVirtuelle).filter(
        MachineVirtuelle.id_machine == metrique.id_machine
    ).first()
    if not machine:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Machine virtuelle {metrique.id_machine} non trouvee",
        )

    db_metrique = Metrique(**metrique.model_dump(exclude_none=True))
    db.add(db_metrique)
    db.commit()
    db.refresh(db_metrique)
    return db_metrique


@router.post("/batch", response_model=List[MetriqueResponse], status_code=status.HTTP_201_CREATED)
def creer_metriques_batch(metriques: List[MetriqueCreate], db: Session = Depends(get_db)):
    """Enregistrer plusieurs metriques en une seule requete."""
    db_metriques = []
    for metrique in metriques:
        db_metrique = Metrique(**metrique.model_dump(exclude_none=True))
        db.add(db_metrique)
        db_metriques.append(db_metrique)

    db.commit()
    for m in db_metriques:
        db.refresh(m)
    return db_metriques


@router.delete("/{id_metrique}", status_code=status.HTTP_204_NO_CONTENT)
def supprimer_metrique(id_metrique: int, db: Session = Depends(get_db)):
    """Supprimer une metrique."""
    db_metrique = db.query(Metrique).filter(
        Metrique.id_metrique == id_metrique
    ).first()
    if not db_metrique:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Metrique {id_metrique} non trouvee",
        )
    db.delete(db_metrique)
    db.commit()
    return None
