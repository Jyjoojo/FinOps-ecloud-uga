from sqlalchemy import Column, Integer, String, ForeignKey, Table
from sqlalchemy.orm import relationship

from app.database import Base

# Table d'association entre Machines et Paquets
machine_paquet_association = Table(
    "machine_paquet_association",
    Base.metadata,
    Column("id_machine", Integer, ForeignKey("machines_virtuelles.id_machine", ondelete="CASCADE")),
    Column("id_paquet", Integer, ForeignKey("paquets.id_paquet", ondelete="CASCADE"))
)

class Paquet(Base):
    __tablename__ = "paquets"

    id_paquet = Column(Integer, primary_key=True, index=True, autoincrement=True)
    nom_paquet = Column(String(255), nullable=False, index=True)
    version = Column(String(100), nullable=True)

    # Relation Many-to-Many vers MachineVirtuelle
    machines = relationship(
        "MachineVirtuelle", 
        secondary=machine_paquet_association, 
        back_populates="paquets"
    )

    # Relations
    metriques = relationship(
        "Metrique", back_populates="paquet", cascade="all, delete-orphan"
    )

    def __repr__(self):
        return f"<Paquet(id={self.id_paquet}, nom='{self.nom_paquet}', version='{self.version}')>"
