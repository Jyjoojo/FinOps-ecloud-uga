from pydantic import BaseModel, Field
from typing import Optional


class PaquetBase(BaseModel):
    nom_paquet: str = Field(..., max_length=255, description="Nom du paquet")
    version: Optional[str] = Field(None, max_length=100, description="Version du paquet")


class PaquetCreate(PaquetBase):
    pass


class PaquetUpdate(BaseModel):
    nom_paquet: Optional[str] = Field(None, max_length=255)
    version: Optional[str] = Field(None, max_length=100)


class PaquetResponse(PaquetBase):
    id_paquet: int

    model_config = {"from_attributes": True}
