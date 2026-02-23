from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional
from enum import Enum


class StatutVM(str, Enum):
    ACTIVE = "active"
    INACTIVE = "inactive"
    MAINTENANCE = "maintenance"


# ---------- Machine Virtuelle ----------

class MachineVirtuelleBase(BaseModel):
    nom: str = Field(..., max_length=255, description="Nom de la machine virtuelle")
    adresse_ip: str = Field(..., max_length=45, description="Adresse IP de la VM")
    os: str = Field(..., max_length=100, description="Systeme d'exploitation")
    statut: StatutVM = StatutVM.ACTIVE


class MachineVirtuelleCreate(MachineVirtuelleBase):
    pass


class MachineVirtuelleUpdate(BaseModel):
    nom: Optional[str] = Field(None, max_length=255)
    adresse_ip: Optional[str] = Field(None, max_length=45)
    os: Optional[str] = Field(None, max_length=100)
    statut: Optional[StatutVM] = None


class MachineVirtuelleResponse(MachineVirtuelleBase):
    id_machine: int
    date_creation: datetime

    model_config = {"from_attributes": True}


class MachineVirtuelleDetail(MachineVirtuelleResponse):
    """Response avec les relations incluses."""
    nombre_utilisateurs: int = 0
    nombre_metriques: int = 0

    model_config = {"from_attributes": True}
