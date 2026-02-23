"""
Script d'initialisation des donnees de base.
Cree les types de ressource, une machine de test et les regles de cout.

Usage:
    cd backend
    source venv/bin/activate
    python scripts/seed_data.py
"""

import sys
import os

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.database import SessionLocal, engine, Base
from app.models.type_ressource import TypeRessource
from app.models.machine_virtuelle import MachineVirtuelle, StatutVM
from app.models.regle_cout import RegleCout


def seed():
    """Initialise les donnees de base."""
    # Creer les tables
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()
    try:
        # Types de ressource
        types_data = [
            {"nom": "CPU", "unite": "%"},
            {"nom": "RAM", "unite": "MB"},
            {"nom": "DISQUE", "unite": "GB"},
        ]

        for td in types_data:
            existing = db.query(TypeRessource).filter(TypeRessource.nom == td["nom"]).first()
            if not existing:
                db.add(TypeRessource(**td))
                print(f"  Type de ressource cree: {td['nom']} ({td['unite']})")
            else:
                print(f"  Type de ressource existant: {td['nom']}")

        db.commit()

        # Machine de test (votre VM eCloud)
        machine_data = {
            "nom": "Debian-leyem-707",
            "adresse_ip": "129.88.212.71",
            "os": "Debian GNU/Linux (6.12.48+deb13-amd64)",
            "statut": StatutVM.ACTIVE,
        }

        existing_machine = db.query(MachineVirtuelle).filter(
            MachineVirtuelle.adresse_ip == machine_data["adresse_ip"]
        ).first()
        if not existing_machine:
            machine = MachineVirtuelle(**machine_data)
            db.add(machine)
            db.commit()
            print(f"  Machine creee: {machine_data['nom']} ({machine_data['adresse_ip']})")
        else:
            print(f"  Machine existante: {existing_machine.nom}")

        # Regles de cout (tarifs exemples)
        types = db.query(TypeRessource).all()
        regles_data = {
            "CPU": {"cout_unitaire": 0.005, "unite": "EUR/%CPU/heure"},
            "RAM": {"cout_unitaire": 0.001, "unite": "EUR/MB/heure"},
            "DISQUE": {"cout_unitaire": 0.0001, "unite": "EUR/GB/heure"},
        }

        for tr in types:
            if tr.nom in regles_data:
                existing_regle = db.query(RegleCout).filter(
                    RegleCout.id_type_ressource == tr.id_type
                ).first()
                if not existing_regle:
                    regle = RegleCout(
                        cout_unitaire=regles_data[tr.nom]["cout_unitaire"],
                        unite=regles_data[tr.nom]["unite"],
                        id_type_ressource=tr.id_type,
                    )
                    db.add(regle)
                    print(f"  Regle de cout creee: {tr.nom} = {regles_data[tr.nom]['cout_unitaire']} {regles_data[tr.nom]['unite']}")
                else:
                    print(f"  Regle de cout existante pour: {tr.nom}")

        db.commit()
        print("\nInitialisation terminee avec succes !")

    except Exception as e:
        db.rollback()
        print(f"\nErreur: {e}")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    print("=== Initialisation des donnees FinOps eCloud ===\n")
    seed()
