from pydantic import BaseModel, Field
from typing import Optional


class TypeRessourceBase(BaseModel):
    nom: str = Field(..., max_length=50, description="Nom de la ressource (CPU, RAM, DISQUE)")
    unite: str = Field(..., max_length=20, description="Unite de mesure (%, MB, GB)")


class TypeRessourceCreate(TypeRessourceBase):
    pass


class TypeRessourceUpdate(BaseModel):
    nom: Optional[str] = Field(None, max_length=50)
    unite: Optional[str] = Field(None, max_length=20)


class TypeRessourceResponse(TypeRessourceBase):
    id_type: int

    model_config = {"from_attributes": True}
