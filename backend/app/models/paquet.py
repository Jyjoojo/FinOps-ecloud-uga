from sqlalchemy import Column, Integer, String
from sqlalchemy.orm import relationship

from app.database import Base


class Paquet(Base):
    __tablename__ = "paquets"

    id_paquet = Column(Integer, primary_key=True, index=True, autoincrement=True)
    nom_paquet = Column(String(255), nullable=False, index=True)
    version = Column(String(100), nullable=True)

    # Relations
    metriques = relationship(
        "Metrique", back_populates="paquet", cascade="all, delete-orphan"
    )

    def __repr__(self):
        return f"<Paquet(id={self.id_paquet}, nom='{self.nom_paquet}', version='{self.version}')>"
