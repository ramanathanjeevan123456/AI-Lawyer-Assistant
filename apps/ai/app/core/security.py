import hashlib
import hmac
import time
from dataclasses import dataclass

from fastapi import Header, HTTPException, Request, status

from app.core.config import settings


@dataclass
class InternalCallerContext:
    user_id: str
    tenant_id: str
    role_key: str


async def verify_internal_hmac(
    request: Request,
    x_veritax_timestamp: str | None = Header(default=None),
    x_veritax_signature: str | None = Header(default=None),
    x_veritax_user_id: str | None = Header(default=None),
    x_veritax_tenant_id: str | None = Header(default=None),
    x_veritax_role: str | None = Header(default=None),
) -> InternalCallerContext:
    if not all([x_veritax_timestamp, x_veritax_signature, x_veritax_user_id, x_veritax_tenant_id, x_veritax_role]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing internal service authentication headers.",
        )

    try:
        ts = int(x_veritax_timestamp)  # type: ignore[arg-type]
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid timestamp.") from exc

    if abs(int(time.time()) - ts) > 300:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Expired signature window.")

    body_bytes = await request.body()
    body_str = body_bytes.decode("utf-8") if body_bytes else ""
    payload = f"{x_veritax_timestamp}.{request.method.upper()}.{request.url.path}.{body_str}"
    expected_sig = hmac.new(
        settings.internal_service_hmac_secret.encode("utf-8"),
        payload.encode("utf-8"),
        hashlib.sha256,
    ).hexdigest()

    if not hmac.compare_digest(expected_sig, x_veritax_signature or ""):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid internal HMAC signature.",
        )

    return InternalCallerContext(
        user_id=x_veritax_user_id or "",
        tenant_id=x_veritax_tenant_id or "",
        role_key=x_veritax_role or "",
    )
