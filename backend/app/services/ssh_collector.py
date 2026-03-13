"""
Service de collecte de metriques via SSH.
Se connecte aux VMs du eCloud UGA et collecte CPU, RAM, Disque,
utilisateurs systeme et paquets installes.
"""
import  os
import logging
from typing import Optional
import paramiko
from dataclasses import dataclass, field

from app.config import settings

logger = logging.getLogger(__name__)


@dataclass
class MetriquesBrutes:
    """Donnees brutes collectees depuis une VM."""
    cpu_percent: float = 0.0
    ram_total_mb: float = 0.0
    ram_used_mb: float = 0.0
    ram_percent: float = 0.0
    disk_total_gb: float = 0.0
    disk_used_gb: float = 0.0
    disk_percent: float = 0.0
    utilisateurs: list[str] = field(default_factory=list)
    paquets: list[dict] = field(default_factory=list)


class SSHCollector:
    """Collecteur de metriques via SSH pour les VMs eCloud."""

    def __init__(
        self,
        host: str,
        port: int = None,
        username: str = None,
        password: str = None,
        key_path: str = None,
    ):
        self.host = host
        self.port = port or settings.SSH_DEFAULT_PORT
        self.username = username or settings.SSH_DEFAULT_USERNAME
        self.password = password
        self.key_path = os.path.expanduser(key_path or settings.SSH_PRIVATE_KEY_PATH)
        self.client: Optional[paramiko.SSHClient] = None

    def connect(self) -> bool:
        """Etablit la connexion SSH."""
        try:
            self.client = paramiko.SSHClient()
            self.client.set_missing_host_key_policy(paramiko.AutoAddPolicy())

            connect_kwargs = {
                "hostname": self.host,
                "port": self.port,
                "username": self.username,
                "timeout": 10,
            }

            if self.password:
                connect_kwargs["password"] = self.password
            else:
                try:
                    key = paramiko.RSAKey.from_private_key_file(self.key_path)
                    connect_kwargs["pkey"] = key
                except Exception:
                    logger.warning(
                        "Impossible de charger la cle SSH %s, tentative sans cle",
                        self.key_path,
                    )

            self.client.connect(**connect_kwargs)
            logger.info("Connexion SSH etablie vers %s:%s", self.host, self.port)
            return True
        except Exception as e:
            logger.error("Echec connexion SSH vers %s: %s", self.host, str(e))
            return False

    def disconnect(self):
        """Ferme la connexion SSH."""
        if self.client:
            self.client.close()
            self.client = None

    def _exec(self, command: str) -> str:
        """Execute une commande SSH et retourne la sortie stdout."""
        if not self.client:
            raise RuntimeError("Non connecte")
        _, stdout, stderr = self.client.exec_command(command, timeout=15)
        output = stdout.read().decode("utf-8", errors="replace").strip()
        err = stderr.read().decode("utf-8", errors="replace").strip()
        if err:
            logger.debug("stderr pour '%s': %s", command, err)
        return output

    def collect_cpu(self) -> float:
        """Collecte le pourcentage d'utilisation CPU."""
        try:
            output = self._exec(
                "top -bn1 | grep 'Cpu(s)' | awk '{print $2}' | sed 's/,/./' "
            )
            if output:
                return float(output)
            # Fallback avec /proc/stat
            output = self._exec(
                "cat /proc/stat | head -1 | awk '{usage=($2+$4)*100/($2+$4+$5)} END {print usage}'"
            )
            return float(output) if output else 0.0
        except (ValueError, TypeError) as e:
            logger.error("Erreur collecte CPU: %s", e)
            return 0.0

    def collect_ram(self) -> tuple[float, float, float]:
        """Collecte la RAM: (total_mb, used_mb, percent)."""
        try:
            output = self._exec("free -m | grep Mem")
            if not output:
                return 0.0, 0.0, 0.0
            parts = output.split()
            total = float(parts[1])
            used = float(parts[2])
            percent = (used / total * 100) if total > 0 else 0.0
            return total, used, round(percent, 2)
        except (ValueError, IndexError) as e:
            logger.error("Erreur collecte RAM: %s", e)
            return 0.0, 0.0, 0.0

    def collect_disk(self) -> tuple[float, float, float]:
        """Collecte le disque: (total_gb, used_gb, percent)."""
        try:
            output = self._exec("df -BG --total | grep total")
            if not output:
                return 0.0, 0.0, 0.0
            parts = output.split()
            total = float(parts[1].replace("G", ""))
            used = float(parts[2].replace("G", ""))
            percent_str = parts[4].replace("%", "")
            return total, used, float(percent_str)
        except (ValueError, IndexError) as e:
            logger.error("Erreur collecte disque: %s", e)
            return 0.0, 0.0, 0.0

    def collect_users(self) -> list[str]:
        """Collecte la liste des utilisateurs systeme."""
        try:
            output = self._exec(
                "awk -F: '$3 >= 1000 && $3 < 65534 {print $1}' /etc/passwd"
            )
            if not output:
                return []
            return [u.strip() for u in output.split("\n") if u.strip()]
        except Exception as e:
            logger.error("Erreur collecte utilisateurs: %s", e)
            return []

    def collect_packages(self) -> list[dict]:
        """Collecte les paquets installes (Debian/Ubuntu)."""
        try:
            output = self._exec(
                "dpkg-query -W -f='${Package}\\t${Version}\\n' 2>/dev/null | head -500"
            )
            if not output:
                return []
            packages = []
            for line in output.split("\n"):
                parts = line.split("\t")
                if len(parts) >= 2:
                    packages.append({"nom": parts[0], "version": parts[1]})
                elif len(parts) == 1 and parts[0]:
                    packages.append({"nom": parts[0], "version": None})
            return packages
        except Exception as e:
            logger.error("Erreur collecte paquets: %s", e)
            return []

    def collect_all(self) -> Optional[MetriquesBrutes]:
        """Collecte toutes les metriques d'une VM."""
        if not self.connect():
            return None
        try:
            metriques = MetriquesBrutes()
            metriques.cpu_percent = self.collect_cpu()

            ram = self.collect_ram()
            metriques.ram_total_mb = ram[0]
            metriques.ram_used_mb = ram[1]
            metriques.ram_percent = ram[2]

            disk = self.collect_disk()
            metriques.disk_total_gb = disk[0]
            metriques.disk_used_gb = disk[1]
            metriques.disk_percent = disk[2]

            metriques.utilisateurs = self.collect_users()
            metriques.paquets = self.collect_packages()

            logger.info(
                "Collecte terminee pour %s: CPU=%.1f%%, RAM=%.1f%%, Disk=%.1f%%",
                self.host,
                metriques.cpu_percent,
                metriques.ram_percent,
                metriques.disk_percent,
            )
            return metriques
        finally:
            self.disconnect()
    
    def deploy_public_key(self, public_key_content: str) -> bool:
        """Déploie la clé publique du serveur sur la VM cible."""
        try:
            # Commande pour injecter la clé dans authorized_keys
            cmd = (
                f"mkdir -p ~/.ssh && "
                f"chmod 700 ~/.ssh && "
                f"echo '{public_key_content}' >> ~/.ssh/authorized_keys && "
                f"chmod 600 ~/.ssh/authorized_keys"
            )
            self._exec(cmd)
            return True
        except Exception as e:
            logger.error(f"Erreur déploiement clé sur {self.host}: {e}")
            return False