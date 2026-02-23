import csv
import io
import json
from fastapi import APIRouter, Depends, Query
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from typing import Optional
from datetime import datetime

from app.database import get_db
from app.models.metrique import Metrique
from app.models.cout import Cout
from app.models.machine_virtuelle import MachineVirtuelle
from app.models.type_ressource import TypeRessource
from app.models.regle_cout import RegleCout
from app.models.utilisateur_systeme import UtilisateurSysteme
from app.models.paquet import Paquet

router = APIRouter()


@router.get("/metriques")
def exporter_metriques(
    format: str = Query(default="csv", regex="^(csv|json)$"),
    id_machine: Optional[int] = None,
    id_type_ressource: Optional[int] = None,
    date_debut: Optional[datetime] = None,
    date_fin: Optional[datetime] = None,
    db: Session = Depends(get_db),
):
    """Exporter les metriques en CSV ou JSON."""
    query = (
        db.query(
            Metrique.id_metrique,
            Metrique.valeur,
            Metrique.timestamp,
            MachineVirtuelle.nom.label("machine"),
            MachineVirtuelle.adresse_ip,
            TypeRessource.nom.label("type_ressource"),
            TypeRessource.unite,
            UtilisateurSysteme.nom_user.label("utilisateur"),
            Paquet.nom_paquet.label("paquet"),
        )
        .join(MachineVirtuelle, Metrique.id_machine == MachineVirtuelle.id_machine)
        .join(TypeRessource, Metrique.id_type_ressource == TypeRessource.id_type)
        .outerjoin(UtilisateurSysteme, Metrique.id_user == UtilisateurSysteme.id_user)
        .outerjoin(Paquet, Metrique.id_paquet == Paquet.id_paquet)
    )

    if id_machine:
        query = query.filter(Metrique.id_machine == id_machine)
    if id_type_ressource:
        query = query.filter(Metrique.id_type_ressource == id_type_ressource)
    if date_debut:
        query = query.filter(Metrique.timestamp >= date_debut)
    if date_fin:
        query = query.filter(Metrique.timestamp <= date_fin)

    results = query.order_by(Metrique.timestamp.desc()).all()

    if format == "json":
        data = [
            {
                "id_metrique": r[0],
                "valeur": r[1],
                "timestamp": r[2].isoformat() if r[2] else None,
                "machine": r[3],
                "adresse_ip": r[4],
                "type_ressource": r[5],
                "unite": r[6],
                "utilisateur": r[7],
                "paquet": r[8],
            }
            for r in results
        ]
        json_content = json.dumps(data, ensure_ascii=False, indent=2)
        return StreamingResponse(
            io.BytesIO(json_content.encode("utf-8")),
            media_type="application/json",
            headers={"Content-Disposition": "attachment; filename=metriques_export.json"},
        )

    # CSV
    output = io.StringIO()
    writer = csv.writer(output, delimiter=";")
    writer.writerow([
        "ID", "Valeur", "Timestamp", "Machine", "Adresse IP",
        "Type Ressource", "Unite", "Utilisateur", "Paquet",
    ])
    for r in results:
        writer.writerow([
            r[0], r[1],
            r[2].isoformat() if r[2] else "",
            r[3], r[4], r[5], r[6],
            r[7] or "", r[8] or "",
        ])

    output.seek(0)
    return StreamingResponse(
        io.BytesIO(output.getvalue().encode("utf-8")),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=metriques_export.csv"},
    )


@router.get("/couts")
def exporter_couts(
    format: str = Query(default="csv", regex="^(csv|json)$"),
    id_machine: Optional[int] = None,
    periode: Optional[str] = None,
    date_debut: Optional[datetime] = None,
    date_fin: Optional[datetime] = None,
    db: Session = Depends(get_db),
):
    """Exporter les couts en CSV ou JSON."""
    query = (
        db.query(
            Cout.id_cout,
            Cout.montant,
            Cout.periode,
            Cout.date_debut,
            Cout.date_fin,
            Cout.date_calcul,
            MachineVirtuelle.nom.label("machine"),
            MachineVirtuelle.adresse_ip,
            TypeRessource.nom.label("type_ressource"),
            RegleCout.cout_unitaire,
            RegleCout.unite.label("unite_cout"),
        )
        .join(MachineVirtuelle, Cout.id_machine == MachineVirtuelle.id_machine)
        .join(RegleCout, Cout.id_regle == RegleCout.id_regle)
        .join(TypeRessource, RegleCout.id_type_ressource == TypeRessource.id_type)
    )

    if id_machine:
        query = query.filter(Cout.id_machine == id_machine)
    if periode:
        query = query.filter(Cout.periode == periode)
    if date_debut:
        query = query.filter(Cout.date_debut >= date_debut)
    if date_fin:
        query = query.filter(Cout.date_fin <= date_fin)

    results = query.order_by(Cout.date_calcul.desc()).all()

    if format == "json":
        data = [
            {
                "id_cout": r[0],
                "montant": r[1],
                "periode": r[2],
                "date_debut": r[3].isoformat() if r[3] else None,
                "date_fin": r[4].isoformat() if r[4] else None,
                "date_calcul": r[5].isoformat() if r[5] else None,
                "machine": r[6],
                "adresse_ip": r[7],
                "type_ressource": r[8],
                "cout_unitaire": r[9],
                "unite_cout": r[10],
            }
            for r in results
        ]
        json_content = json.dumps(data, ensure_ascii=False, indent=2)
        return StreamingResponse(
            io.BytesIO(json_content.encode("utf-8")),
            media_type="application/json",
            headers={"Content-Disposition": "attachment; filename=couts_export.json"},
        )

    # CSV
    output = io.StringIO()
    writer = csv.writer(output, delimiter=";")
    writer.writerow([
        "ID", "Montant (EUR)", "Periode", "Date Debut", "Date Fin",
        "Date Calcul", "Machine", "Adresse IP", "Type Ressource",
        "Cout Unitaire", "Unite Cout",
    ])
    for r in results:
        writer.writerow([
            r[0], r[1], r[2],
            r[3].isoformat() if r[3] else "",
            r[4].isoformat() if r[4] else "",
            r[5].isoformat() if r[5] else "",
            r[6], r[7], r[8], r[9], r[10],
        ])

    output.seek(0)
    return StreamingResponse(
        io.BytesIO(output.getvalue().encode("utf-8")),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=couts_export.csv"},
    )


@router.get("/machines")
def exporter_machines(
    format: str = Query(default="csv", regex="^(csv|json)$"),
    db: Session = Depends(get_db),
):
    """Exporter la liste des machines virtuelles."""
    machines = db.query(MachineVirtuelle).all()

    if format == "json":
        data = [
            {
                "id_machine": m.id_machine,
                "nom": m.nom,
                "adresse_ip": m.adresse_ip,
                "os": m.os,
                "statut": m.statut.value if m.statut else None,
                "date_creation": m.date_creation.isoformat() if m.date_creation else None,
            }
            for m in machines
        ]
        json_content = json.dumps(data, ensure_ascii=False, indent=2)
        return StreamingResponse(
            io.BytesIO(json_content.encode("utf-8")),
            media_type="application/json",
            headers={"Content-Disposition": "attachment; filename=machines_export.json"},
        )

    # CSV
    output = io.StringIO()
    writer = csv.writer(output, delimiter=";")
    writer.writerow(["ID", "Nom", "Adresse IP", "OS", "Statut", "Date Creation"])
    for m in machines:
        writer.writerow([
            m.id_machine, m.nom, m.adresse_ip, m.os,
            m.statut.value if m.statut else "",
            m.date_creation.isoformat() if m.date_creation else "",
        ])

    output.seek(0)
    return StreamingResponse(
        io.BytesIO(output.getvalue().encode("utf-8")),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=machines_export.csv"},
    )
