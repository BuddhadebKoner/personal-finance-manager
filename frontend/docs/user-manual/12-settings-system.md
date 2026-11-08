# Settings and System

Settings contains user preferences, session actions, and system-level controls.

## What Settings Are For

Use Settings to:

- Review profile or session information.
- Change theme preference.
- Clear local cache if available.
- Check system status.
- Log out.

## Theme Settings

Available theme choices:

- Light.
- Dark.
- System.

System mode follows your device preference.

## Cache And Local Data

The app stores some frontend state locally, such as:

- Theme preference.
- Session token.
- Cached query data while the app is open.

If data looks stale, use refresh or cache-clear actions if available.

## System Status

System status can help identify whether:

- The frontend is loaded.
- The backend connection is available.
- Your session is valid.

If status indicates a backend problem, confirm the server is running at `http://localhost:5000`.

## Logout

Use logout when:

- You are finished using the app.
- You are on a shared computer.
- You need to switch user.

Logging out removes the local session token and returns you to the login screen.

## Security Tips

- Do not share login credentials.
- Log out on shared devices.
- Do not leave exported financial files in public folders.
- Keep backend access restricted to trusted users.

