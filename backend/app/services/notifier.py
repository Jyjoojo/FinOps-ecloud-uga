import json
import logging
from typing import List
from fastapi import WebSocket

logger = logging.getLogger(__name__)

class Notifier:
    def __init__(self):
        self.connections: List[WebSocket] = []
        self.loop = None

    def set_loop(self, loop):
        self.loop = loop

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        if websocket in self.connections:
            self.connections.remove(websocket)

    async def _broadcast(self, data: dict):
        dead_connections = []
        for connection in self.connections:
            try:
                await connection.send_text(json.dumps(data))
            except Exception:
                dead_connections.append(connection)
        
        for c in dead_connections:
            self.disconnect(c)

    def broadcast_sync(self, data: dict):
        """Méthode thread-safe pour diffuser depuis des jobs en arrière-plan (ex: APScheduler)"""
        if self.loop and self.loop.is_running():
            logger.info("Diffusion WebSocket vers le frontend: %s", data)
            import asyncio
            asyncio.run_coroutine_threadsafe(self._broadcast(data), self.loop)
        else:
            logger.warning("Impossible de diffuser la notification: Event loop non active.")

notifier = Notifier()