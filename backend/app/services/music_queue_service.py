from __future__ import annotations

import json
import os
import uuid
from datetime import datetime
from typing import Optional


QUEUE_FILE = os.path.join(os.path.dirname(__file__), '..', '..', 'music_queue.json')


class MusicQueueService:
    def __init__(self):
        self.queue: list[dict] = []
        self.current: Optional[dict] = None
        self.is_playing: bool = False
        self._load_queue()

    def _load_queue(self):
        try:
            if os.path.exists(QUEUE_FILE):
                with open(QUEUE_FILE, 'r') as f:
                    data = json.load(f)
                    self.queue = data.get('queue', [])
                    self.current = data.get('current')
                    self.is_playing = data.get('is_playing', False)
        except (json.JSONDecodeError, IOError):
            self.queue = []

    def _save_queue(self):
        try:
            with open(QUEUE_FILE, 'w') as f:
                json.dump({
                    'queue': self.queue,
                    'current': self.current,
                    'is_playing': self.is_playing,
                }, f, ensure_ascii=False)
        except IOError:
            pass

    def add_request(self, table_id: int, video_id: str, title: str) -> dict:
        item = {
            'id': str(uuid.uuid4()),
            'table_id': table_id,
            'video_id': video_id,
            'title': title,
            'status': 'queued',
            'created_at': datetime.utcnow().isoformat(),
        }
        self.queue.append(item)
        self._save_queue()
        return item

    def get_queue(self) -> list[dict]:
        return self.queue

    def get_state(self) -> dict:
        return {
            'queue': self.queue,
            'current': self.current,
            'is_playing': self.is_playing,
        }

    def remove_from_queue(self, item_id: str) -> bool:
        before = len(self.queue)
        self.queue = [q for q in self.queue if q['id'] != item_id]
        if len(self.queue) < before:
            self._save_queue()
            return True
        return False

    def reorder_queue(self, item_id: str, new_index: int) -> bool:
        item = next((q for q in self.queue if q['id'] == item_id), None)
        if not item:
            return False
        self.queue.remove(item)
        new_index = max(0, min(new_index, len(self.queue)))
        self.queue.insert(new_index, item)
        self._save_queue()
        return True

    def play_next(self) -> Optional[dict]:
        if self.queue:
            self.current = self.queue.pop(0)
            self.current['status'] = 'playing'
            self.is_playing = True
            self._save_queue()
            return self.current
        self.current = None
        self.is_playing = False
        self._save_queue()
        return None

    def skip_current(self) -> Optional[dict]:
        return self.play_next()

    def set_playing(self, playing: bool):
        self.is_playing = playing
        self._save_queue()


music_queue = MusicQueueService()
