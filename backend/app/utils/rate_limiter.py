from __future__ import annotations

import time

from app.config import settings


class RateLimiter:
    def __init__(self) -> None:
        self._attempts: dict[str, list[float]] = {}

    def check_rate_limit(self, key: str) -> bool:
        """Check if a request is allowed under the rate limit.

        Key format expected: "login:{store_id}:{identifier}"

        Returns True if allowed, False if rate limited.
        """
        now = time.time()
        window = settings.RATE_LIMIT_WINDOW_SECONDS
        max_attempts = settings.RATE_LIMIT_MAX_ATTEMPTS

        if key in self._attempts:
            # Clean up expired entries
            self._attempts[key] = [
                ts for ts in self._attempts[key] if now - ts < window
            ]
        else:
            self._attempts[key] = []

        if len(self._attempts[key]) >= max_attempts:
            return False

        return True

    def record_attempt(self, key: str) -> None:
        """Record a new attempt timestamp for the given key."""
        now = time.time()
        if key not in self._attempts:
            self._attempts[key] = []
        self._attempts[key].append(now)


rate_limiter = RateLimiter()
