from sqlalchemy import Column, Integer, String
from sqlalchemy.orm import relationship

from app.database import Base


class TypeRessource(Base):
    __tablename__ = "types_ressource"

    id_type = Column(Integer, primary_key=True, index=True, autoincrement=True)
    nom = Column(String(50), nullable=False, unique=True)  # CPU, RAM, DISQUE
    unite = Column(String(20), nullable=False)  # %, MB, GB

    # Relations
    metriques = relationship(
        "Metrique", back_populates="type_ressource_rel", cascade="all, delete-orphan"
    )
    regles_cout = relationship(
        "RegleCout", back_populates="type_ressource_rel", cascade="all, delete-orphan"
    )

    def __repr__(self):
        return f"<TypeRessource(id={self.id_type}, nom='{self.nom}', unite='{self.unite}')>"
