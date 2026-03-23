"""
Service de calcul des couts.
Applique les regles de tarification aux metriques collectees
pour estimer et sauvegarder les couts par machine.
"""

import logging
from datetime import datetime, timezone, timedelta
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.models.metrique import Metrique
from app.models.machine_virtuelle import MachineVirtuelle
from app.models.type_ressource import TypeRessource
from app.models.regle_cout import RegleCout
from app.models.cout import Cout
from app.schemas.cout import CoutEstimationResponse, CoutDetailEstimation

logger = logging.getLogger(__name__)

# Durees en heures pour chaque periode
PERIODES_HEURES = {
    "heure": 1,
    "jour": 24,
    "mois": 730,      # ~30.4 jours
    "annee": 8760,    # 365 jours
}


class CostCalculator:
    """Calculateur de couts base sur les metriques et les regles de tarification."""

    def __init__(self, db: Session):
        self.db = db

    def _get_machine(self, id_machine: int) -> MachineVirtuelle:
        """Recupere une machine ou leve une erreur."""
        machine = self.db.query(MachineVirtuelle).filter(
            MachineVirtuelle.id_machine == id_machine
        ).first()
        if not machine:
            raise ValueError(f"Machine virtuelle {id_machine} non trouvee")
        return machine

    def _get_periode_dates(
        self,
        periode: str,
        date_debut: datetime = None,
        date_fin: datetime = None,
    ) -> tuple[datetime, datetime]:
        """Calcule les dates de debut et fin pour une periode."""
        now = datetime.now(timezone.utc)
        fin = date_fin or now

        if date_debut:
            debut = date_debut
        else:
            heures = PERIODES_HEURES.get(periode, 730)
            debut = now - timedelta(hours=heures)

        return debut, fin

    def estimer_cout(
        self,
        id_machine: int,
        periode: str = "mois",
        date_debut: datetime = None,
        date_fin: datetime = None,
        id_paquet: int = None,
        id_user: int = None,
    ) -> CoutEstimationResponse:
        """Estime le cout d'une machine, potentiellement filtre par paquet ou utilisateur."""
        machine = self._get_machine(id_machine)
        debut, fin = self._get_periode_dates(periode, date_debut, date_fin)

        regles = (
            self.db.query(RegleCout, TypeRessource)
            .join(TypeRessource, RegleCout.id_type_ressource == TypeRessource.id_type)
            .all()
        )

        if not regles:
            raise ValueError("Aucune regle de cout definie.")

        details = []
        total = 0.0

        for regle, type_res in regles:
            # Construction dynamique de la requête
            query = self.db.query(func.avg(Metrique.valeur)).filter(
                Metrique.id_machine == id_machine,
                Metrique.id_type_ressource == type_res.id_type,
                Metrique.timestamp >= debut,
                Metrique.timestamp <= fin,
            )

            # Application des filtres optionnels
            if id_paquet is not None:
                query = query.filter(Metrique.id_paquet == id_paquet)
            if id_user is not None:
                query = query.filter(Metrique.id_user == id_user)

            avg_val = query.scalar()

            if avg_val is None:
                continue

            valeur_moyenne = round(float(avg_val), 2)
            duree_heures = (fin - debut).total_seconds() / 3600
            montant = round(valeur_moyenne * regle.cout_unitaire * duree_heures, 2)
            total += montant

            details.append(CoutDetailEstimation(
                type_ressource=type_res.nom,
                valeur_moyenne=valeur_moyenne,
                unite=type_res.unite,
                cout_unitaire=regle.cout_unitaire,
                montant=montant,
            ))

        return CoutEstimationResponse(
            id_machine=id_machine,
            nom_machine=machine.nom,
            periode=periode,
            date_debut=debut,
            date_fin=fin,
            details=details,
            total=round(total, 2),
        )

    def calculer_et_sauvegarder(
        self,
        id_machine: int,
        periode: str = "mois",
        date_debut: datetime = None,
        date_fin: datetime = None,
        id_paquet: int = None,
        id_user: int = None,
    ) -> list[Cout]:
        """Calcule les couts et les sauvegarde en BDD, avec support de granularite."""
        machine = self._get_machine(id_machine)
        debut, fin = self._get_periode_dates(periode, date_debut, date_fin)

        regles = (
            self.db.query(RegleCout, TypeRessource)
            .join(TypeRessource, RegleCout.id_type_ressource == TypeRessource.id_type)
            .all()
        )

        if not regles:
            raise ValueError("Aucune regle de cout definie")

        couts_crees = []

        for regle, type_res in regles:
            query = self.db.query(func.avg(Metrique.valeur)).filter(
                Metrique.id_machine == id_machine,
                Metrique.id_type_ressource == type_res.id_type,
                Metrique.timestamp >= debut,
                Metrique.timestamp <= fin,
            )

            if id_paquet is not None:
                query = query.filter(Metrique.id_paquet == id_paquet)
            if id_user is not None:
                query = query.filter(Metrique.id_user == id_user)

            avg_val = query.scalar()

            if avg_val is None:
                continue

            duree_heures = (fin - debut).total_seconds() / 3600
            montant = round(float(avg_val) * regle.cout_unitaire * duree_heures, 2)

            # Instanciation avec les nouvelles colonnes optionnelles
            cout = Cout(
                montant=montant,
                periode=periode,
                date_debut=debut,
                date_fin=fin,
                id_machine=id_machine,
                id_regle=regle.id_regle,
                id_paquet=id_paquet,  # Sera None si coût global
                id_user=id_user       # Sera None si coût global
            )
            self.db.add(cout)
            couts_crees.append(cout)

        self.db.commit()
        for c in couts_crees:
            self.db.refresh(c)

        logger.info(
            "Calcul des couts pour %s (paquet=%s, user=%s): %d regles appliquees, total=%.2f EUR",
            machine.nom, id_paquet, id_user, len(couts_crees), sum(c.montant for c in couts_crees),
        )

        return couts_crees