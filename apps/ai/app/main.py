from datetime import UTC, datetime
from typing import Annotated

from fastapi import Depends, FastAPI

from app.core.config import settings
from app.core.security import InternalCallerContext, verify_internal_hmac
from app.providers.llm import get_llm_provider

app = FastAPI(
    title="VERITAX AI Service",
    version="0.1.0",
    docs_url="/internal/docs",
    openapi_url="/internal/openapi.json",
)


@app.get("/health")
async def health() -> dict:
    return {
        "status": "ok",
        "service": "veritax-ai-service",
        "version": "0.1.0",
        "timestamp": datetime.now(UTC).isoformat(),
        "dependencies": {
            "llm_provider": {
                "status": "up" if settings.openai_api_key else "not_configured",
                "detail": f"default={settings.llm_provider} model={settings.llm_model}",
            },
            "vector_store": {
                "status": "not_configured",
                "detail": f"provider={settings.vector_provider}",
            },
        },
    }


@app.post("/internal/v1/ping")
async def internal_ping(
    caller: Annotated[InternalCallerContext, Depends(verify_internal_hmac)],
) -> dict:
    adapter = get_llm_provider("mock")
    sample = await adapter.generate("system", "ping")
    return {
        "ok": True,
        "caller": {
            "userId": caller.user_id,
            "tenantId": caller.tenant_id,
            "roleKey": caller.role_key,
        },
        "llmAdapter": {
            "configuredDefault": settings.llm_provider,
            "activeTestProvider": sample.provider,
        },
    }
