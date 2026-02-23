from pydantic import BaseModel, Field
from typing import Optional


class UtilisateurSystemeBase(BaseModel):
    nom_user: str = Field(..., max_length=255, description="Nom de l'utilisateur systeme")
    id_machine: int = Field(..., description="ID de la machine virtuelle")


class UtilisateurSystemeCreate(UtilisateurSystemeBase):
    pass


class UtilisateurSystemeUpdate(BaseModel):
    nom_user: Optional[str] = Field(None, max_length=255)
    id_machine: Optional[int] = None


class UtilisateurSystemeResponse(UtilisateurSystemeBase):
    id_user: int

    model_config = {"from_attributes": True}
