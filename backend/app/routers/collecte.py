"""Router pour le declenchement manuel de la collecte."""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional

from app.database import get_db
from app.models.machine_virtuelle import MachineVirtuelle
from app.services.collecte_service import collect_for_machine, collect_all_machines

router = APIRouter()


class CollecteRequest(BaseModel):
    id_machine: Optional[int] = None
    password: Optional[str] = None


class CollecteResponse(BaseModel):
    success: bool
    message: str
    details: Optional[dict] = None


@router.post("/lancer", response_model=CollecteResponse)
def lancer_collecte(
    data: CollecteRequest,
    db: Session = Depends(get_db),
):
    """Lance une collecte de metriques manuellement."""
    if data.id_machine:
        # Collecte pour une seule machine
        machine = db.query(MachineVirtuelle).filter(
            MachineVirtuelle.id_machine == data.id_machine
        ).first()
        if not machine:
            raise HTTPException(status_code=404, detail="Machine non trouvee")

        success = collect_for_machine(db, machine, password=data.password)
        return CollecteResponse(
            success=success,
            message=(
                f"Collecte reussie pour {machine.nom}"
                if success
                else f"Echec de la collecte pour {machine.nom}"
            ),
        )
    else:
        # Collecte pour toutes les machines
        results = collect_all_machines()
        success_count = sum(1 for v in results.values() if v)
        total = len(results)
        return CollecteResponse(
            success=success_count > 0,
            message=f"Collecte terminee: {success_count}/{total} machines",
            details=results,
        )


@router.get("/statut")
def statut_collecte():
    """Retourne le statut du scheduler de collecte."""
    from app.services.scheduler import scheduler

    jobs = scheduler.get_jobs()
    return {
        "scheduler_actif": scheduler.running,
        "jobs": [
            {
                "id": job.id,
                "prochain_lancement": job.next_run_time.isoformat() if job.next_run_time else None,
                "trigger": str(job.trigger),
            }
            for job in jobs
        ],
    }
