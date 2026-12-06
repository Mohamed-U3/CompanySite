"""
mDNS (multicast DNS) advertiser for the IoT Smart Home Company website.
Registers the Flask server on the local network so it can be reached at:
    http://iot-smart-home.local:5000
"""
import socket
from zeroconf import Zeroconf, ServiceInfo


def get_local_ip():
    """Return the machine's LAN IP address."""
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        # Doesn't actually send data; just forces the OS to pick an interface
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
    except Exception:
        ip = "127.0.0.1"
    finally:
        s.close()
    return ip


def start_mdns():
    """Register an mDNS service so the site is discoverable as iot-smart-home.local."""
    try:
        zeroconf = Zeroconf()
        ip = get_local_ip()

        info = ServiceInfo(
            "_http._tcp.local.",
            "IoT-Smart-Home._http._tcp.local.",
            addresses=[socket.inet_aton(ip)],
            port=5000,
            properties={"path": "/"},
            server="iot-smart-home.local.",
        )

        zeroconf.register_service(info)
        print(f"mDNS registered: iot-smart-home.local -> {ip}:5000")
        return zeroconf
    except Exception as exc:
        print(f"mDNS could not be started: {exc}")
        print("Tip: Install Bonjour (Windows) or Avahi (Linux) for mDNS support.")
        return None


def stop_mdns(zeroconf):
    """Unregister the mDNS service."""
    if zeroconf:
        try:
            zeroconf.close()
            print("mDNS unregistered.")
        except Exception:
            pass
