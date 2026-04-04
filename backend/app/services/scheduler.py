"""
Planificateur de taches pour la collecte periodique des metriques.
Utilise APScheduler pour executer la collecte toutes les N minutes.
"""

import logging
from apscheduler.schedulers.background import BackgroundScheduler
from app.services.notifier import notifier

from app.config import settings

logger = logging.getLogger(__name__)

scheduler = BackgroundScheduler()


def _job_collecte():
    """Job de collecte periodique."""
    from app.services.collecte_service import collect_all_machines

    logger.info("Demarrage de la collecte periodique...")
    try:
        results = collect_all_machines()
        success = sum(1 for v in results.values() if v)
        total = len(results)
        logger.info("Collecte terminee: %d/%d machines OK", success, total)
        
        # Notifier le frontend (call-back temps réel)
        notifier.broadcast_sync({
            "type": "COLLECTE_AUTO",
            "success": success,
            "total": total,
            "message": f"Collecte en arrière-plan terminée ({success}/{total} machines OK)."
        })
    except Exception as e:
        logger.error("Erreur lors de la collecte periodique: %s", str(e))


def start_scheduler():
    """Demarre le planificateur de collecte."""
    interval = settings.COLLECT_INTERVAL_MINUTES
    scheduler.add_job(
        _job_collecte,
        "interval",
        minutes=interval,
        id="collecte_metriques",
        replace_existing=True,
    )
    scheduler.start()
    logger.info(
        "Scheduler demarre: collecte toutes les %d minutes", interval
    )


def stop_scheduler():
    """Arrete le planificateur."""
    if scheduler.running:
        scheduler.shutdown(wait=False)
        logger.info("Scheduler arrete")
