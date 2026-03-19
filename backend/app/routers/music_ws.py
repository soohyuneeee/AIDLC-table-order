from __future__ import annotations

import json
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from app.services.music_queue_service import music_queue

router = APIRouter()


class ConnectionManager:
    def __init__(self):
        self.active_connections: list[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)

    async def broadcast(self, message: dict):
        disconnected = []
        for conn in self.active_connections:
            try:
                await conn.send_json(message)
            except Exception:
                disconnected.append(conn)
        for conn in disconnected:
            self.disconnect(conn)


manager = ConnectionManager()


async def broadcast_state():
    """Broadcast current queue state to all connected clients."""
    state = music_queue.get_state()
    await manager.broadcast({'type': 'state_update', 'data': state})


@router.websocket("/ws/music")
async def music_websocket(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        # Send initial state
        state = music_queue.get_state()
        await websocket.send_json({'type': 'state_update', 'data': state})

        while True:
            raw = await websocket.receive_text()
            msg = json.loads(raw)
            action = msg.get('action')

            if action == 'request_song':
                table_id = msg.get('table_id', 0)
                video_id = msg.get('video_id', '')
                title = msg.get('title', '')
                if video_id and title:
                    item = music_queue.add_request(table_id, video_id, title)
                    await manager.broadcast({'type': 'song_added', 'data': item})
                    await broadcast_state()
                else:
                    await websocket.send_json({'type': 'error', 'data': {'message': 'video_id와 title이 필요합니다.'}})

            elif action == 'remove':
                item_id = msg.get('item_id')
                if music_queue.remove_from_queue(item_id):
                    await broadcast_state()

            elif action == 'reorder':
                item_id = msg.get('item_id')
                new_index = msg.get('new_index', 0)
                if music_queue.reorder_queue(item_id, new_index):
                    await broadcast_state()

            elif action == 'play_next':
                music_queue.play_next()
                await broadcast_state()

            elif action == 'skip':
                music_queue.skip_current()
                await broadcast_state()

            elif action == 'pause':
                music_queue.set_playing(False)
                await broadcast_state()

            elif action == 'resume':
                music_queue.set_playing(True)
                await broadcast_state()

            elif action == 'ended':
                # Current song ended, auto-play next
                music_queue.play_next()
                await broadcast_state()

    except WebSocketDisconnect:
        manager.disconnect(websocket)
    except Exception:
        manager.disconnect(websocket)
