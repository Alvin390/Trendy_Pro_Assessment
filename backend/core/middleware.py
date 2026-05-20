from django.core.cache import cache
from django.http import JsonResponse


class RateLimitMiddleware:
    """
    IP-based rate limiter for write operations on the API.
    Uses Django's cache backend so it works in both SQLite and PostgreSQL setups.
    60 write requests per minute per IP before a 429 is returned.
    """

    WRITE_METHODS = {"POST", "PUT", "PATCH", "DELETE"}
    MAX_REQUESTS = 60
    WINDOW_SECONDS = 60

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        if request.method in self.WRITE_METHODS and request.path.startswith("/api/"):
            ip = self._get_client_ip(request)
            cache_key = f"ratelimit:write:{ip}"
            count = cache.get(cache_key, 0)

            if count >= self.MAX_REQUESTS:
                return JsonResponse(
                    {"detail": "Too many requests. Please slow down and try again."},
                    status=429,
                )

            # Increment counter; start window on first hit
            if count == 0:
                cache.set(cache_key, 1, timeout=self.WINDOW_SECONDS)
            else:
                cache.incr(cache_key)

        return self.get_response(request)

    @staticmethod
    def _get_client_ip(request) -> str:
        # Trust X-Forwarded-For when behind a reverse proxy (nginx in Docker)
        forwarded_for = request.META.get("HTTP_X_FORWARDED_FOR")
        if forwarded_for:
            return forwarded_for.split(",")[0].strip()
        return request.META.get("REMOTE_ADDR", "unknown")
