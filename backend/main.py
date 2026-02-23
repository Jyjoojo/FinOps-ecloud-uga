"""
FinOps eCloud - Backend API
Application FastAPI pour la gestion et le suivi des couts
des machines virtuelles du eCloud de l'UGA.
"""

from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import engine, Base
from app.routers import (
    machines,
    metriques,
    couts,
    types_ressource,
    utilisateurs,
    paquets,
    collecte,
    exports,
)
from app.services.scheduler import start_scheduler, stop_scheduler


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Gestion du cycle de vie de l'application."""
    # Demarrage
    Base.metadata.create_all(bind=engine)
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


@app.get("/api/v1/health", tags=["Health"])
def health_check():
    """Verification de l'etat de l'API."""
    return {"status": "ok", "version": "1.0.0"}
