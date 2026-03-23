from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional, Literal


class CoutBase(BaseModel):
    montant: float = Field(..., description="Montant du cout en EUR")
    periode: Literal["heure", "jour", "mois", "annee"] = Field(
        ..., description="Periode du calcul"
    )
    date_debut: datetime
    date_fin: datetime
    id_machine: int
    id_regle: int


class CoutCreate(CoutBase):
    pass


class CoutResponse(CoutBase):
    id_cout: int
    date_calcul: datetime

    model_config = {"from_attributes": True}


class CoutDetail(CoutResponse):
    """Response avec les informations enrichies."""
    nom_machine: Optional[str] = None
    type_ressource: Optional[str] = None
    cout_unitaire: Optional[float] = None


class CoutEstimation(BaseModel):
    """Schema pour une demande d'estimation de cout."""
    id_machine: int
    periode: Literal["heure", "jour", "mois", "annee"] = "mois"
    date_debut: Optional[datetime] = None
    date_fin: Optional[datetime] = None
    id_paquet: Optional[int] = None
    id_user: Optional[int] = None


class CoutEstimationResponse(BaseModel):
    """Response pour une estimation de cout."""
    id_machine: int
    nom_machine: str
    periode: str
    date_debut: datetime
    date_fin: datetime
    details: list["CoutDetailEstimation"]
    total: float


class CoutDetailEstimation(BaseModel):
    type_ressource: str
    valeur_moyenne: float
    unite: str
    cout_unitaire: float
    montant: float


class RegleCoutBase(BaseModel):
    cout_unitaire: float = Field(..., description="Cout unitaire (ex: EUR/CPU/heure)")
    unite: str = Field(..., max_length=50, description="Unite du cout")
    id_type_ressource: int


class RegleCoutCreate(RegleCoutBase):
    pass


class RegleCoutUpdate(BaseModel):
    cout_unitaire: Optional[float] = None
    unite: Optional[str] = Field(None, max_length=50)
    id_type_ressource: Optional[int] = None


class RegleCoutResponse(RegleCoutBase):
    id_regle: int

    model_config = {"from_attributes": True}
