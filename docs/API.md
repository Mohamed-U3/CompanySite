# API Reference

IoT Smart Home Company Website — REST API Documentation

**Base URL:** `http://localhost:5000/api`  
**Auth:** Bearer JWT token in `Authorization: Bearer <token>` header  
**Content-Type:** `application/json`

---

## Authentication

### POST /auth/login
Authenticate a user and receive a JWT access token.

**Request Body:**
```json
{
  "username": "admin",
  "password": "admin123"
}
```

**Response (200):**
```json
{
  "message": "Login successful",
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "username": "admin",
    "email": "admin@iotsmarthome.com",
    "full_name": "System Administrator",
    "role": "admin"
  }
}
```

**Errors:**
- `400` — Username and password are required
- `401` — Invalid credentials or account disabled

---

### POST /auth/register
Register a new customer account. Default role is `user`.

**Request Body:**
```json
{
  "full_name": "John Doe",
  "username": "johndoe",
  "email": "john@example.com",
  "password": "securepassword"
}
```

**Response (201):**
```json
{
  "message": "User registered successfully",
  "user_id": 5
}
```

**Errors:**
- `400` — Missing required fields
- `409` — Username or email already taken

---

### GET /auth/me
Get the currently authenticated user's profile.

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "user": {
    "id": 1,
    "username": "admin",
    "email": "admin@iotsmarthome.com",
    "full_name": "System Administrator",
    "role_id": 1,
    "is_active": 1,
    "role_name": "admin"
  }
}
```

**Errors:**
- `401` — Authentication required

---

## Users (Admin / Manager)

### GET /users
List all users with their role and status.

**Permission:** `users:read`

**Response (200):**
```json
{
  "users": [
    {
      "id": 1,
      "username": "admin",
      "email": "admin@iotsmarthome.com",
      "full_name": "System Administrator",
      "role_id": 1,
      "is_active": 1,
      "created_at": "2026-12-06 10:00:00",
      "updated_at": "2026-12-06 10:00:00",
      "role_name": "admin"
    }
  ]
}
```

---

### POST /users
Create a new user (admin only typically).

**Permission:** `users:create`

**Request Body:**
```json
{
  "username": "alice",
  "email": "alice@example.com",
  "password": "pass123",
  "full_name": "Alice Smith",
  "role_id": 2
}
```

**Response (201):**
```json
{
  "message": "User created",
  "user_id": 2
}
```

---

### PUT /users/<id>
Update user details. Can update username, email, full_name, role_id, is_active, and password.

**Permission:** `users:update`

**Request Body (partial):**
```json
{
  "full_name": "Alice Updated",
  "role_id": 3,
  "is_active": 1
}
```

**Response (200):**
```json
{
  "message": "User updated"
}
```

---

### DELETE /users/<id>
Delete a user. Admins cannot be deleted through this endpoint in the frontend.

**Permission:** `users:delete`

**Response (200):**
```json
{
  "message": "User deleted"
}
```

---

## Roles & Permissions

### GET /roles
List all available roles.

**Permission:** `users:read`

**Response (200):**
```json
{
  "roles": [
    {"id": 1, "name": "admin", "description": "Full system access...", "created_at": "..."},
    {"id": 2, "name": "manager", "description": "Can manage users and devices...", "created_at": "..."},
    {"id": 3, "name": "user", "description": "Can view and control their own devices...", "created_at": "..."},
    {"id": 4, "name": "viewer", "description": "Read-only access...", "created_at": "..."}
  ]
}
```

---

### GET /permissions
List all system permissions grouped by module.

**Permission:** `users:read`

**Response (200):**
```json
{
  "permissions": [
    {"id": 1, "name": "users:create", "description": "Create new users", "module": "users", "action": "create"},
    {"id": 2, "name": "users:read", "description": "View user list", "module": "users", "action": "read"},
    ...
  ]
}
```

---

### PUT /roles/<id>/permissions
Replace all permissions assigned to a role.

**Permission:** `users:manage_roles`

**Request Body:**
```json
{
  "permissions": ["devices:read", "devices:control", "dashboard:read"]
}
```

**Response (200):**
```json
{
  "message": "Role permissions updated"
}
```

---

## Devices

### GET /devices
List devices. Admins and managers see all devices; regular users see only their own.

**Permission:** `devices:read`

**Response (200):**
```json
{
  "devices": [
    {
      "id": 1,
      "name": "Smart Bulb Living Room",
      "category": "lighting",
      "brand": "Philips",
      "model": "Hue White",
      "description": "Energy-efficient smart LED bulb...",
      "price": 29.99,
      "status": "online",
      "location": "Living Room",
      "owner_id": null,
      "is_smart_home": 1,
      "image_url": "/static/images/smart-bulb.jpg",
      "created_at": "...",
      "updated_at": "...",
      "owner_name": null
    }
  ]
}
```

---

### POST /devices
Create a new IoT device.

**Permission:** `devices:create`

**Request Body:**
```json
{
  "name": "Smart Thermostat",
  "category": "climate",
  "brand": "Nest",
  "model": "Learning Thermostat",
  "description": "Auto-schedules temperature...",
  "price": 149.99,
  "status": "online",
  "location": "Hallway",
  "owner_id": null,
  "is_smart_home": 1,
  "image_url": null
}
```

**Response (201):**
```json
{
  "message": "Device created",
  "device_id": 7
}
```

---

### GET /devices/<id>
Get a single device by ID.

**Permission:** `devices:read`

**Response (200):**
```json
{
  "id": 1,
  "name": "Smart Bulb Living Room",
  "status": "online",
  ...
}
```

**Errors:**
- `404` — Device not found

---

### PUT /devices/<id>
Update device fields.

**Permission:** `devices:update`

**Request Body (partial):**
```json
{
  "status": "offline",
  "location": "Kitchen"
}
```

**Response (200):**
```json
{
  "message": "Device updated"
}
```

---

### DELETE /devices/<id>
Delete a device.

**Permission:** `devices:delete`

**Response (200):**
```json
{
  "message": "Device deleted"
}
```

---

### POST /devices/<id>/control
Control a device (turn on, off, or toggle). Logs the action to the audit trail.

**Permission:** `devices:control`

**Request Body:**
```json
{
  "action": "on",
  "details": "Turned on via dashboard"
}
```

**Valid actions:** `on`, `off`, `toggle`, `status`

**Response (200):**
```json
{
  "message": "Device on",
  "device_id": 1,
  "status": "online"
}
```

**Errors:**
- `400` — Action is required or invalid action
- `403` — You do not own this device
- `404` — Device not found

---

## Dashboard & Logs

### GET /dashboard/stats
Get dashboard statistics (total/online/offline devices, total users, recent logs).

**Permission:** `dashboard:read`

**Response (200):**
```json
{
  "total_devices": 6,
  "online_devices": 5,
  "offline_devices": 1,
  "total_users": 2,
  "recent_logs": [
    {
      "id": 1,
      "action": "on",
      "created_at": "2026-12-06 11:05:00",
      "device_name": "Smart Bulb Living Room",
      "user_name": "admin"
    }
  ]
}
```

---

### GET /logs
View device control audit log (last 100 entries).

**Permission:** `logs:read`

**Response (200):**
```json
{
  "logs": [
    {
      "id": 1,
      "action": "on",
      "details": "Toggled via dashboard",
      "created_at": "2026-12-06 11:05:00",
      "device_name": "Smart Bulb Living Room",
      "user_name": "admin"
    }
  ]
}
```

---

## Settings

### GET /settings
Get system settings.

**Permission:** `settings:read`

**Response (200):**
```json
{
  "site_name": "IoT Smart Home Co.",
  "company_tagline": "Smart Living, Simplified.",
  "maintenance_mode": false
}
```

### PUT /settings
Update system settings.

**Permission:** `settings:update`

**Response (200):**
```json
{
  "message": "Settings updated"
}
```

---

## Error Response Format

All errors return JSON:
```json
{
  "error": "Human readable error message"
}
```

Common HTTP status codes:
- `400` — Bad request (missing/invalid parameters)
- `401` — Unauthorized (missing or invalid token)
- `403` — Forbidden (insufficient permissions)
- `404` — Not found
- `409` — Conflict (duplicate username/email)
- `500` — Internal server error

---

## mDNS / Local Network

The server registers itself via mDNS as:
```
iot-smart-home.local:5000
```

This allows any mDNS-capable device on the same Wi-Fi to access the site without knowing the IP address.

---
