from sqlalchemy import Column, Integer, String, DateTime, Enum as SQLEnum
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from app.models.paquet import machine_paquet_association
import enum

from app.database import Base


class StatutVM(str, enum.Enum):
    ACTIVE = "active"
    INACTIVE = "inactive"
    MAINTENANCE = "maintenance"


class MachineVirtuelle(Base):
    __tablename__ = "machines_virtuelles"

    id_machine = Column(Integer, primary_key=True, index=True, autoincrement=True)
    nom = Column(String(255), nullable=False, index=True)
    adresse_ip = Column(String(45), nullable=False, unique=True)
    os = Column(String(100), nullable=False)
    date_creation = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
    statut = Column(
        SQLEnum(StatutVM), 
        default=StatutVM.ACTIVE, 
        nullable=False
    )
    
    # Credentials SSH
    ssh_username = Column(String(50), default="ecloud", nullable=True)
    ssh_port = Column(Integer, default=22, nullable=True)

    # Relations
    utilisateurs = relationship(
        "UtilisateurSysteme", back_populates="machine", cascade="all, delete-orphan"
    )
    metriques = relationship(
        "Metrique", back_populates="machine", cascade="all, delete-orphan"
    )
    couts = relationship(
        "Cout", back_populates="machine", cascade="all, delete-orphan"
    )
    paquets = relationship(
        "Paquet", 
        secondary=machine_paquet_association, 
        back_populates="machines"
    )

    def __repr__(self):
        return f"<MachineVirtuelle(id={self.id_machine}, nom='{self.nom}', ip='{self.adresse_ip}')>"
