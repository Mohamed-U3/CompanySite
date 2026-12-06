"""
Authentication and authorization module.
Handles JWT token creation/verification and role-based access control (RBAC).
"""
import jwt
import os
from datetime import datetime, timedelta, timezone
from functools import wraps
from flask import request, jsonify, current_app

SECRET_KEY = os.environ.get("JWT_SECRET_KEY", "iot-smarthome-secret-key-change-in-production")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7  # 7 days


def create_access_token(user_id, username, role_name, expires_delta=None):
    """Create a JWT access token containing user identity and role."""
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)

    payload = {
        "user_id": user_id,
        "username": username,
        "role": role_name,
        "exp": expire,
        "iat": datetime.now(timezone.utc),
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


def decode_token(token):
    """Decode and validate a JWT token. Returns payload dict or None."""
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload
    except jwt.ExpiredSignatureError:
        return None
    except jwt.InvalidTokenError:
        return None


def get_token_from_request():
    """Extract Bearer token from Authorization header."""
    auth_header = request.headers.get("Authorization", "")
    if auth_header.startswith("Bearer "):
        return auth_header.split(" ", 1)[1]
    return None


def get_current_user(conn):
    """Get the authenticated user dict from the request token, or None."""
    token = get_token_from_request()
    if not token:
        return None
    payload = decode_token(token)
    if not payload:
        return None
    cur = conn.cursor()
    cur.execute("""
        SELECT u.id, u.username, u.email, u.full_name, u.role_id, u.is_active,
               r.name AS role_name, r.name AS role
        FROM users u
        LEFT JOIN roles r ON u.role_id = r.id
        WHERE u.id = ?
    """, (payload["user_id"],))
    row = cur.fetchone()
    if not row or not row["is_active"]:
        return None
    user = dict(row)
    user["role_name"] = user["role_name"] or "user"
    user["role"] = user["role"] or "user"
    return user


def user_has_permission(conn, user, permission_name):
    """Check if a user has a specific permission via their role."""
    if not user:
        return False
    cur = conn.cursor()
    cur.execute("""
        SELECT p.name
        FROM permissions p
        JOIN role_permissions rp ON p.id = rp.permission_id
        WHERE rp.role_id = ? AND p.name = ?
    """, (user["role_id"], permission_name))
    return cur.fetchone() is not None


def require_auth(f):
    """Decorator: endpoint requires a valid authenticated user."""
    @wraps(f)
    def decorated(*args, **kwargs):
        conn = current_app.config["DB_CONN"]()
        try:
            user = get_current_user(conn)
        finally:
            conn.close()
        if not user:
            return jsonify({"error": "Authentication required"}), 401
        # attach user to request for use in route
        request.current_user = user
        return f(*args, **kwargs)
    return decorated


def require_permission(permission_name):
    """Decorator: endpoint requires a specific permission."""
    def decorator(f):
        @wraps(f)
        def decorated(*args, **kwargs):
            conn = current_app.config["DB_CONN"]()
            try:
                user = get_current_user(conn)
                if not user:
                    return jsonify({"error": "Authentication required"}), 401
                if not user_has_permission(conn, user, permission_name):
                    return jsonify({"error": "Insufficient permissions"}), 403
                request.current_user = user
            finally:
                conn.close()
            return f(*args, **kwargs)
        return decorated
    return decorator
