# User Guide

IoT Smart Home Company Website — Customer & User Manual

---

## Getting Started

### 1. Access the Website
Make sure the server is running (double-click `Start Server.bat`), then open your browser:

- **On this computer:** http://127.0.0.1:5000
- **Other devices on Wi-Fi:** http://192.168.25.97:5000
- **mDNS name:** http://iot-smart-home.local:5000

### 2. Create an Account
1. Click **Login** in the top navigation
2. Click **Create one** to go to the registration page
3. Fill in your full name, username, email, and password
4. Click **Create Account**

You will be automatically logged in and redirected to the dashboard.

### 3. Login
1. Click **Login** in the top navigation
2. Enter your username or email and password
3. Click **Sign In**

---

## Dashboard (`/dashboard.html`)

The dashboard is your smart home control center.

### What You'll See
- **Total Devices** — How many devices are registered
- **Online Devices** — Devices currently connected and working
- **Offline Devices** — Devices that need attention
- **Your Role** — Your account role (user, viewer, etc.)

### Quick Controls
Each device shows:
- Device name, category, and location
- Current status badge (Online/Offline)
- **Turn On / Turn Off** button to control the device

### Recent Activity
A table showing the most recent device control actions (who controlled what and when).

---

## Devices (`/devices.html`)

View and manage your smart home devices.

### Viewing Devices
- Device name, category, brand/model, location
- Status badge (green = online, red = offline)
- Owner name

### Adding a New Device
1. Click **+ Add Device**
2. Fill in the device details:
   - Name, Category, Brand, Model
   - Description, Price, Location
   - Status (Online/Offline/Maintenance)
   - Owner User ID (optional — admins only)
3. Click **Save Device**

### Editing a Device
1. Click the edit icon (pencil) next to a device
2. Change any fields
3. Click **Save Device**

### Deleting a Device
1. Click the delete icon (X) next to a device
2. Confirm the deletion

### Controlling a Device
Use the Turn On / Turn Off buttons in the dashboard or devices page to change device status. Each action is logged for audit purposes.

---

## Products (`/products.html`)

Browse the company's IoT device catalog. Shows all available smart home devices with prices and status.

---

## Account & Security

- Your password is securely hashed (bcrypt) and never stored in plain text
- Sessions use JWT tokens stored in your browser's local storage
- Log out by clicking the **Logout** button in the top navigation
- Only admins and managers can create other user accounts

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| Can't access the site | Make sure `Start Server.bat` is running |
| Login fails | Check your username/password. Default admin: `admin` / `admin123` |
| Can't control a device | You may not own this device. Contact your admin |
| Can't see all devices | Regular users only see their own devices. Ask admin to assign devices to you |
| Page not loading | Refresh the page. If still failing, restart the server |

---
