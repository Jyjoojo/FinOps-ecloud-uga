from sqlalchemy import Column, Integer, Float, String, ForeignKey
from sqlalchemy.orm import relationship

from app.database import Base


class RegleCout(Base):
    __tablename__ = "regles_cout"

    id_regle = Column(Integer, primary_key=True, index=True, autoincrement=True)
    cout_unitaire = Column(Float, nullable=False)  # ex: EUR/CPU/heure
    unite = Column(String(50), nullable=False)  # ex: EUR/heure, EUR/GB/mois

    # Foreign key
    id_type_ressource = Column(
        Integer,
        ForeignKey("types_ressource.id_type", ondelete="CASCADE"),
        nullable=False,
    )

    # Relations
    type_ressource_rel = relationship("TypeRessource", back_populates="regles_cout")
    couts = relationship(
        "Cout", back_populates="regle_cout", cascade="all, delete-orphan"
    )

    def __repr__(self):
        return (
            f"<RegleCout(id={self.id_regle}, cout_unitaire={self.cout_unitaire}, "
            f"unite='{self.unite}')>"
        )
