from sqlalchemy import Column, Integer, Float, String, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime, timezone

from app.database import Base


class Cout(Base):
    __tablename__ = "couts"

    id_cout = Column(Integer, primary_key=True, index=True, autoincrement=True)
    montant = Column(Float, nullable=False)
    periode = Column(String(20), nullable=False)  # heure, jour, mois, annee
    date_debut = Column(DateTime(timezone=True), nullable=False)
    date_fin = Column(DateTime(timezone=True), nullable=False)
    date_calcul = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    # Foreign keys
    id_machine = Column(
        Integer,
        ForeignKey("machines_virtuelles.id_machine", ondelete="CASCADE"),
        nullable=False,
    )
    id_regle = Column(
        Integer,
        ForeignKey("regles_cout.id_regle", ondelete="CASCADE"),
        nullable=False,
    )

    # Clés étrangères pour Paquet et Utilisateur
    id_paquet = Column(
        Integer,
        ForeignKey("paquets.id_paquet", ondelete="CASCADE"),
        nullable=True,
    )
    id_user = Column(
        Integer,
        ForeignKey("utilisateurs_systeme.id_user", ondelete="CASCADE"),
        nullable=True,
    )

    # Relations
    machine = relationship("MachineVirtuelle", back_populates="couts")
    regle_cout = relationship("RegleCout", back_populates="couts")
    
    paquet = relationship("Paquet", foreign_keys=[id_paquet], backref="couts_associes")
    utilisateur = relationship("UtilisateurSysteme", foreign_keys=[id_user], backref="couts_associes")

    def __repr__(self):
        return (
            f"<Cout(id={self.id_cout}, montant={self.montant}, "
            f"periode='{self.periode}')>"
        )
