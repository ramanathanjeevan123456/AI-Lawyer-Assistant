import asyncio
import hashlib
import hmac
import time

import httpx
import pytest

from app.core.config import settings
from app.main import app
from app.providers.llm import (
    AnthropicProvider,
    GeminiProvider,
    MockLLMProvider,
    OpenAIProvider,
    get_llm_provider,
)


async def _request(method: str, path: str, **kwargs) -> httpx.Response:
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        return await client.request(method, path, **kwargs)


def test_health_endpoint():
    resp = asyncio.run(_request("GET", "/health"))
    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] == "ok"
    assert data["service"] == "veritax-ai-service"
    assert "default=openai" in data["dependencies"]["llm_provider"]["detail"]


def test_internal_endpoint_rejects_missing_hmac():
    resp = asyncio.run(_request("POST", "/internal/v1/ping", json={"ok": True}))
    assert resp.status_code == 401


def test_internal_endpoint_accepts_valid_hmac():
    ts = str(int(time.time()))
    body = '{"ok":true}'
    payload = f"{ts}.POST./internal/v1/ping.{body}"
    sig = hmac.new(
        settings.internal_service_hmac_secret.encode("utf-8"),
        payload.encode("utf-8"),
        hashlib.sha256,
    ).hexdigest()

    resp = asyncio.run(
        _request(
            "POST",
            "/internal/v1/ping",
            content=body,
            headers={
                "content-type": "application/json",
                "x-veritax-timestamp": ts,
                "x-veritax-signature": sig,
                "x-veritax-user-id": "user_1",
                "x-veritax-tenant-id": "ten_1",
                "x-veritax-role": "lawyer",
            },
        )
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["ok"] is True
    assert data["caller"]["tenantId"] == "ten_1"
    assert data["llmAdapter"]["configuredDefault"] == "openai"


def test_llm_provider_factory():
    assert isinstance(get_llm_provider("openai"), OpenAIProvider)
    assert isinstance(get_llm_provider("gemini"), GeminiProvider)
    assert isinstance(get_llm_provider("anthropic"), AnthropicProvider)
    assert isinstance(get_llm_provider("mock"), MockLLMProvider)

    with pytest.raises(ValueError, match="Unsupported LLM provider"):
        get_llm_provider("unknown-provider")


def test_internal_endpoint_rejects_invalid_hmac():
    resp = asyncio.run(
        _request(
            "POST",
            "/internal/v1/ping",
            content='{"ok":true}',
            headers={
                "content-type": "application/json",
                "x-veritax-timestamp": str(int(time.time())),
                "x-veritax-signature": "0" * 64,
                "x-veritax-user-id": "user_1",
                "x-veritax-tenant-id": "ten_1",
                "x-veritax-role": "lawyer",
            },
        )
    )
    assert resp.status_code == 401
