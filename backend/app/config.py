import os
from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    # Database configuration
    DATABASE_URL: str = "postgresql://finops_user:finops@localhost:5432/finops_ecloud"

    # SSH
    SSH_DEFAULT_PORT: int = 22
    SSH_DEFAULT_USERNAME: str = "ecloud"
    SSH_PRIVATE_KEY_PATH: str = "~/.ssh/id_rsa"
    SSH_DEFAULT_PASSWORD: str = ""

    # Scheduler
    COLLECT_INTERVAL_MINUTES: int = 1
    SCHEDULER_ENABLED: bool = False  # Desactive par defaut, activer en prod

    # CORS
    CORS_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://localhost:5173",
        "http://localhost:8000",
        "*",
    ]

    model_config = {
        "env_file": ".env",
        "env_file_encoding": "utf-8",
        "extra": "ignore",
    }


settings = Settings()
