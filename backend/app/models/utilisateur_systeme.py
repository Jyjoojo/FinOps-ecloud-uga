from sqlalchemy import Column, Integer, String, ForeignKey
from sqlalchemy.orm import relationship

from app.database import Base


class UtilisateurSysteme(Base):
    __tablename__ = "utilisateurs_systeme"

    id_user = Column(Integer, primary_key=True, index=True, autoincrement=True)
    nom_user = Column(String(255), nullable=False)
    id_machine = Column(
        Integer,
        ForeignKey("machines_virtuelles.id_machine", ondelete="CASCADE"),
        nullable=False,
    )

    # Relations
    machine = relationship("MachineVirtuelle", back_populates="utilisateurs")
    metriques = relationship(
        "Metrique", back_populates="utilisateur", cascade="all, delete-orphan"
    )

    def __repr__(self):
        return f"<UtilisateurSysteme(id={self.id_user}, nom='{self.nom_user}')>"
