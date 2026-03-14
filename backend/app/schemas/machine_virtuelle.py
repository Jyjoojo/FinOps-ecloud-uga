from pydantic import BaseModel, Field
from datetime import datetime
from typing import List, Optional
from app.models.machine_virtuelle import StatutVM
from app.schemas.paquet import PaquetResponse

# ---------- Machine Virtuelle ----------

class MachineVirtuelleBase(BaseModel):
    nom: str = Field(..., max_length=255, description="Nom de la machine virtuelle")
    adresse_ip: str = Field(..., max_length=45, description="Adresse IP de la VM")
    os: str = Field(..., max_length=100, description="Systeme d'exploitation")
    statut: StatutVM = Field(default=StatutVM.ACTIVE, description="Statut: active, inactive, maintenance")


class MachineVirtuelleCreate(MachineVirtuelleBase):
    ssh_username: Optional[str] = Field(default="ecloud", max_length=50, description="Utilisateur SSH")
    ssh_password: Optional[str] = Field(default=None, max_length=255, description="Mot de passe SSH")
    ssh_port: Optional[int] = Field(default=22, description="Port SSH")


class MachineVirtuelleUpdate(BaseModel):
    nom: Optional[str] = Field(None, max_length=255)
    adresse_ip: Optional[str] = Field(None, max_length=45)
    os: Optional[str] = Field(None, max_length=100)
    statut: Optional[str] = None
    ssh_username: Optional[str] = Field(None, max_length=50)
    ssh_password: Optional[str] = Field(None, max_length=255)
    ssh_port: Optional[int] = None


class MachineVirtuelleResponse(MachineVirtuelleBase):
    id_machine: int
    date_creation: datetime
    ssh_username: Optional[str] = None
    ssh_port: Optional[int] = 22
    ssh_configured: bool = True  # True si un password ou cle SSH est configure

    model_config = {"from_attributes": True}

    @classmethod
    def from_orm_with_ssh_status(cls, machine):
        """Cree une response avec le statut SSH (sans exposer le password)."""
        return cls(
            id_machine=machine.id_machine,
            nom=machine.nom,
            adresse_ip=machine.adresse_ip,
            os=machine.os,
            statut=machine.statut,
            date_creation=machine.date_creation,
            ssh_username=machine.ssh_username,
            ssh_port=machine.ssh_port,
            ssh_configured=True,
        )


class MachineVirtuelleDetail(MachineVirtuelleResponse):
    """Response avec les relations incluses."""
    nombre_utilisateurs: int = 0
    nombre_metriques: int = 0
    derniere_collecte: Optional[datetime] = None
    paquets: List[PaquetResponse] = []

    model_config = {"from_attributes": True}


class TestConnexionRequest(BaseModel):
    """Pour tester la connexion SSH a une machine."""
    adresse_ip: str
    ssh_username: str = "ecloud"
    ssh_password: str
    ssh_port: int = 22


class TestConnexionResponse(BaseModel):
    success: bool
    message: str
    details: Optional[dict] = None
