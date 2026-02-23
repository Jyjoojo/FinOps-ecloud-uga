from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional


class MetriqueBase(BaseModel):
    valeur: float = Field(..., description="Valeur de la metrique")
    id_machine: int = Field(..., description="ID de la machine virtuelle")
    id_type_ressource: int = Field(..., description="ID du type de ressource")
    id_user: Optional[int] = Field(None, description="ID de l'utilisateur systeme")
    id_paquet: Optional[int] = Field(None, description="ID du paquet")


class MetriqueCreate(MetriqueBase):
    timestamp: Optional[datetime] = None


class MetriqueResponse(MetriqueBase):
    id_metrique: int
    timestamp: datetime

    model_config = {"from_attributes": True}


class MetriqueDetail(MetriqueResponse):
    """Response avec les informations de la machine et du type de ressource."""
    nom_machine: Optional[str] = None
    type_ressource_nom: Optional[str] = None
    type_ressource_unite: Optional[str] = None
    nom_utilisateur: Optional[str] = None
    nom_paquet: Optional[str] = None


class MetriqueFiltre(BaseModel):
    """Filtre pour la recherche de metriques."""
    id_machine: Optional[int] = None
    id_type_ressource: Optional[int] = None
    id_user: Optional[int] = None
    id_paquet: Optional[int] = None
    date_debut: Optional[datetime] = None
    date_fin: Optional[datetime] = None
