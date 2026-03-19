from __future__ import annotations

import asyncio
import json
from typing import AsyncGenerator

class SSEService:
    def __init__(self):
        self._order_subscribers: dict[int, list[asyncio.Queue]] = {}  # store_id -> queues
        self._table_subscribers: dict[int, list[asyncio.Queue]] = {}  # table_id -> queues

    async def subscribe_orders(self, store_id: int) -> AsyncGenerator[str, None]:
        queue: asyncio.Queue = asyncio.Queue()
        if store_id not in self._order_subscribers:
            self._order_subscribers[store_id] = []
        self._order_subscribers[store_id].append(queue)
        try:
            while True:
                data = await queue.get()
                yield data
        finally:
            self._order_subscribers[store_id].remove(queue)
            if not self._order_subscribers[store_id]:
                del self._order_subscribers[store_id]

    async def subscribe_table(self, table_id: int) -> AsyncGenerator[str, None]:
        queue: asyncio.Queue = asyncio.Queue()
        if table_id not in self._table_subscribers:
            self._table_subscribers[table_id] = []
        self._table_subscribers[table_id].append(queue)
        try:
            while True:
                data = await queue.get()
                yield data
        finally:
            self._table_subscribers[table_id].remove(queue)
            if not self._table_subscribers[table_id]:
                del self._table_subscribers[table_id]

    async def broadcast_order_event(self, event_type: str, data: dict, store_id: int | None = None) -> None:
        message = f"event: {event_type}\ndata: {json.dumps(data)}\n\n"
        if store_id and store_id in self._order_subscribers:
            for queue in self._order_subscribers[store_id]:
                await queue.put(message)

    async def broadcast_table_event(self, table_id: int, event_type: str, data: dict) -> None:
        message = f"event: {event_type}\ndata: {json.dumps(data)}\n\n"
        if table_id in self._table_subscribers:
            for queue in self._table_subscribers[table_id]:
                await queue.put(message)

sse_service = SSEService()
