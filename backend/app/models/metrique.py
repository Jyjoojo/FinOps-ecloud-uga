from sqlalchemy import Column, Integer, Float, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime, timezone

from app.database import Base


class Metrique(Base):
    __tablename__ = "metriques"

    id_metrique = Column(Integer, primary_key=True, index=True, autoincrement=True)
    valeur = Column(Float, nullable=False)
    timestamp = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
        index=True,
    )

    # Foreign keys
    id_machine = Column(
        Integer,
        ForeignKey("machines_virtuelles.id_machine", ondelete="CASCADE"),
        nullable=False,
    )
    id_type_ressource = Column(
        Integer,
        ForeignKey("types_ressource.id_type", ondelete="CASCADE"),
        nullable=False,
    )
    id_user = Column(
        Integer,
        ForeignKey("utilisateurs_systeme.id_user", ondelete="SET NULL"),
        nullable=True,
    )
    id_paquet = Column(
        Integer,
        ForeignKey("paquets.id_paquet", ondelete="SET NULL"),
        nullable=True,
    )

    # Relations
    machine = relationship("MachineVirtuelle", back_populates="metriques")
    type_ressource_rel = relationship("TypeRessource", back_populates="metriques")
    utilisateur = relationship("UtilisateurSysteme", back_populates="metriques")
    paquet = relationship("Paquet", back_populates="metriques")

    def __repr__(self):
        return (
            f"<Metrique(id={self.id_metrique}, type={self.id_type_ressource}, "
            f"valeur={self.valeur}, timestamp={self.timestamp})>"
        )
