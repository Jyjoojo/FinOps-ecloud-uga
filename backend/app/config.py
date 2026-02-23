from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    # Database
    DATABASE_URL: str = "postgresql://postgres:postgres123@localhost:5432/finops"

    # SSH
    SSH_DEFAULT_PORT: int = 22
    SSH_DEFAULT_USERNAME: str = "ecloud"
    SSH_PRIVATE_KEY_PATH: str = "~/.ssh/id_rsa"

    # Scheduler
    COLLECT_INTERVAL_MINUTES: int = 5

    # CORS
    CORS_ORIGINS: List[str] = ["http://localhost:3000"]

    model_config = {
        "env_file": ".env",
        "env_file_encoding": "utf-8",
    }


settings = Settings()
