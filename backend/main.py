"""
FinOps eCloud - Backend API
Application FastAPI pour la gestion et le suivi des couts
des machines virtuelles du eCloud de l'UGA.
"""

import logging
import asyncio
from contextlib import asynccontextmanager
from app.core.ssh_utils import ensure_ssh_keys
from fastapi import FastAPI
from fastapi import WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import engine, Base

# IMPORTANT: Importer tous les modeles AVANT create_all
# pour que SQLAlchemy enregistre toutes les tables
from app.models.machine_virtuelle import MachineVirtuelle  # noqa: F401
from app.models.utilisateur_systeme import UtilisateurSysteme  # noqa: F401
from app.models.paquet import Paquet  # noqa: F401
from app.models.type_ressource import TypeRessource  # noqa: F401
from app.models.metrique import Metrique  # noqa: F401
from app.models.regle_cout import RegleCout  # noqa: F401
from app.models.cout import Cout  # noqa: F401

# Importer les routers
from app.routers import machines, metriques, couts, types_ressource
from app.routers import utilisateurs, paquets, collecte, exports
from app.services.notifier import notifier

# Logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger(__name__)


def auto_seed():
    """
    Insere automatiquement les donnees de base au demarrage :
    - Les 3 types de ressource (CPU, RAM, DISQUE)
    - Les regles de cout par defaut
    
    NOTE: Les machines ne sont plus ajoutees automatiquement.
    L'utilisateur doit les ajouter via l'API POST /api/v1/machines
    avec ses propres credentials SSH.
    """
    from app.database import SessionLocal

    db = SessionLocal()
    try:
        # 1) Types de ressource
        for nom, unite in [("CPU", "%"), ("RAM", "MB"), ("DISQUE", "GB")]:
            existing = db.query(TypeRessource).filter(TypeRessource.nom == nom).first()
            if not existing:
                db.add(TypeRessource(nom=nom, unite=unite))
                logger.info("Type de ressource cree: %s (%s)", nom, unite)
        db.commit()

        # 2) Regles de cout par defaut
        types = db.query(TypeRessource).all()
        regles = {
            "CPU": {"cout_unitaire": 0.005, "unite": "EUR/%CPU/heure"},
            "RAM": {"cout_unitaire": 0.001, "unite": "EUR/MB/heure"},
            "DISQUE": {"cout_unitaire": 0.0001, "unite": "EUR/GB/heure"},
        }
        for tr in types:
            if tr.nom in regles:
                existing_regle = db.query(RegleCout).filter(
                    RegleCout.id_type_ressource == tr.id_type
                ).first()
                if not existing_regle:
                    db.add(RegleCout(
                        cout_unitaire=regles[tr.nom]["cout_unitaire"],
                        unite=regles[tr.nom]["unite"],
                        id_type_ressource=tr.id_type,
                    ))
                    logger.info("Regle de cout creee: %s", tr.nom)
        db.commit()
        
        logger.info("Auto-seed termine. Ajoutez vos machines via POST /api/v1/machines")

    except Exception as e:
        db.rollback()
        logger.error("Erreur auto_seed: %s", str(e))
    finally:
        db.close()


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Gestion du cycle de vie de l'application."""
    # Demarrage : creer les tables
    logger.info("Creation des tables dans la base de donnees...")
    Base.metadata.create_all(bind=engine)
    logger.info("Tables creees avec succes.")

    # Inserer les donnees de base (machine, types, regles)
    auto_seed()

    ensure_ssh_keys()

    # Enregistrer la boucle d'événements principale pour les WebSockets (requis pour le thread-safe)
    notifier.set_loop(asyncio.get_running_loop())

    # Demarrer le scheduler si active
    from app.services.scheduler import start_scheduler, stop_scheduler
    start_scheduler()

    yield

    # Arret
    stop_scheduler()


app = FastAPI(
    title="FinOps eCloud UGA",
    description=(
        "API de suivi et d'optimisation des couts des machines virtuelles "
        "hebergees sur le eCloud de l'Universite Grenoble Alpes."
    ),
    version="1.0.0",
    lifespan=lifespan,
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(machines.router, prefix="/api/v1/machines", tags=["Machines Virtuelles"])
app.include_router(metriques.router, prefix="/api/v1/metriques", tags=["Metriques"])
app.include_router(couts.router, prefix="/api/v1/couts", tags=["Couts"])
app.include_router(types_ressource.router, prefix="/api/v1/types-ressource", tags=["Types de Ressource"])
app.include_router(utilisateurs.router, prefix="/api/v1/utilisateurs", tags=["Utilisateurs Systeme"])
app.include_router(paquets.router, prefix="/api/v1/paquets", tags=["Paquets"])
app.include_router(collecte.router, prefix="/api/v1/collecte", tags=["Collecte"])
app.include_router(exports.router, prefix="/api/v1/exports", tags=["Exports"])


@app.websocket("/ws/notifications")
async def websocket_notifications(websocket: WebSocket):
    """Endpoint WebSocket pour les notifications de l'application en temps réel."""
    await notifier.connect(websocket)
    try:
        while True:
            # Maintenir la connexion ouverte
            await websocket.receive_text()
    except WebSocketDisconnect:
        notifier.disconnect(websocket)

@app.get("/", tags=["Root"])
def root():
    """Page d'accueil de l'API."""
    return {
        "message": "FinOps eCloud UGA - API v1.0.0",
        "docs": "/docs",
        "health": "/api/v1/health",
    }


@app.get("/api/v1/health", tags=["Health"])
def health_check():
    """Verification de l'etat de l'API."""
    return {"status": "ok", "version": "1.0.0"}
