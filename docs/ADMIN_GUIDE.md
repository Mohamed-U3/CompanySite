# Admin Guide

IoT Smart Home Company Website — Administrator Manual

---

## Accessing the Admin Panel

1. Log in as a user with the **admin** or **manager** role
2. Navigate to `http://iot-smart-home.local:5000/admin.html`
   - Or click **Admin** in the top navigation (visible to admin/manager)
3. Default admin credentials:
   - **Username:** `admin`
   - **Password:** `admin123`

---

## Tabs

The admin panel has three tabs:

| Tab | Purpose | Required Permission |
|-----|---------|---------------------|
| **Users** | Create, edit, disable, delete users | `users:read` |
| **Roles & Permissions** | View roles, assign permissions to roles | `users:read` + `users:manage_roles` |
| **Activity Logs** | View device control audit trail | `logs:read` |

---

## User Management

### Creating a New User
1. Go to the **Users** tab
2. Click **+ Add User**
3. Fill in:
   - **Username** — unique login name
   - **Email** — unique email address
   - **Full Name** — display name
   - **Password** — required for new users
   - **Role** — select from dropdown (admin, manager, user, viewer)
   - **Status** — Active or Disabled
4. Click **Save User**

### Editing a User
1. Click the edit icon (pencil) next to a user
2. Modify fields as needed
3. To change password, enter a new one in the Password field
4. Click **Save User**

### Disabling / Enabling a User
- Set **Status** to **Disabled** to prevent login without deleting the account
- Set back to **Active** to restore access

### Deleting a User
1. Click the delete icon (X) next to a user
2. Confirm the deletion
- **Note:** The default admin account cannot be deleted from the frontend

---

## Roles & Permissions

### Understanding Roles
| Role | Typical Use |
|------|-------------|
| **admin** | Full system access — manages everything |
| **manager** | Operational staff — manages users and devices |
| **user** | Regular customer — controls own devices |
| **viewer** | Read-only — can see dashboards but not change anything |

### Editing Role Permissions
1. Go to the **Roles & Permissions** tab
2. Click **Edit** next to the role you want to modify
3. Check/uncheck permissions to grant or revoke access:
   - `users:create` — Can create new users
   - `users:read` — Can view user list
   - `users:update` — Can edit users
   - `users:delete` — Can delete users
   - `users:manage_roles` — Can change role permissions
   - `devices:read` — Can view devices
   - `devices:control` — Can turn devices on/off
   - `devices:create` — Can add devices
   - `devices:update` — Can edit devices
   - `devices:delete` — Can delete devices
   - `dashboard:read` — Can view dashboard stats
   - `settings:read` — Can view settings
   - `settings:update` — Can change settings
   - `logs:read` — Can view activity logs
4. Click **Save Permissions**

**Example:** To make a "Support" role that can only view devices and logs:
- Check: `devices:read`, `dashboard:read`, `logs:read`
- Uncheck everything else
5. Click **Save Permissions**

---

## Activity Logs

The **Activity Logs** tab shows every device control action performed on the system:

| Column | Description |
|--------|-------------|
| Time | When the action occurred |
| Device | Which device was controlled |
| Action | on / off / toggle / status |
| Details | Notes about the action |
| User | Which user performed the action (or "system") |

Logs are automatically recorded whenever a device is controlled via the API. They cannot be deleted through the admin panel.

---

## Security Best Practices

1. **Change the default admin password** after first login
2. **Use strong passwords** for all user accounts
3. **Assign least privilege** — give users only the permissions they need
4. **Disable inactive accounts** instead of deleting them (preserves audit history)
5. **Review Activity Logs** regularly to monitor device access
6. **Keep the server computer secure** — it holds the database and admin access

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| Admin tab not visible | Your account doesn't have admin/manager role |
| Can't edit a user | You may not have `users:update` permission |
| Can't save role permissions | You need `users:manage_roles` permission |
| Can't see logs | You need `logs:read` permission |
| Forgot admin password | Reset it directly in the SQLite database or contact support |

---
