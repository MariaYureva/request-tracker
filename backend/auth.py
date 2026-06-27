import base64
from typing import Optional, Tuple
from fastapi import Header, HTTPException, status

ADMIN_USERNAME = "admin"
ADMIN_PASSWORD = "admin"


def decode_basic_auth(authorization: Optional[str]) -> Optional[Tuple[str, str]]:
    """Decode Basic Auth header and return (username, password) or None."""
    if not authorization:
        return None
    scheme, _, credentials = authorization.partition(" ")
    if scheme.lower() != "basic":
        return None
    try:
        decoded = base64.b64decode(credentials).decode("utf-8")
        username, _, password = decoded.partition(":")
        return username, password
    except Exception:
        return None


def get_current_user(authorization: Optional[str] = Header(None, alias="authorization")) -> Optional[str]:
    """Return username if valid credentials provided, else None (anonymous)."""
    creds = decode_basic_auth(authorization)
    if creds is None:
        return None
    username, password = creds
    if username == ADMIN_USERNAME and password == ADMIN_PASSWORD:
        return username
    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid credentials",
        headers={"WWW-Authenticate": "Basic"},
    )


def require_admin(authorization: Optional[str] = Header(None, alias="authorization")) -> str:
    """Require admin credentials; raise 401/403 otherwise."""
    creds = decode_basic_auth(authorization)
    if creds is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required",
            headers={"WWW-Authenticate": "Basic"},
        )
    username, password = creds
    if username == ADMIN_USERNAME and password == ADMIN_PASSWORD:
        return username
    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail="Admin access required",
    )
