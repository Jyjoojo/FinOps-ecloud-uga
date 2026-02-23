from pydantic import BaseModel
from datetime import datetime
from typing import Optional, Literal


class ExportRequest(BaseModel):
    """Schema pour une demande d'export."""
    format: Literal["csv", "json"] = "csv"
    type_donnee: Literal["metriques", "couts", "machines"] = "metriques"
    id_machine: Optional[int] = None
    date_debut: Optional[datetime] = None
    date_fin: Optional[datetime] = None
