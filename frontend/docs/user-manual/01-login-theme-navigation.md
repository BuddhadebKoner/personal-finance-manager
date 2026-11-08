# Login, Theme, and Navigation

This section explains how to sign in, switch theme, and move through the app.

## Login Screen

Use the login screen to start a secure session.

Steps:

1. Enter your username or email.
2. Enter your password.
3. Select `Sign in`.

If the credentials are correct, the app stores your session token and opens the main app layout.

## Login Errors

Common login errors:

- Incorrect username or password.
- Backend server is not running.
- Backend server is running on a different URL.
- Network connection failed.

When login fails, the app shows a visible error message and a toast notification.

## Logout

Use the logout action from the app layout or Settings page. Logging out removes the local session token and returns you to the login screen.

## Theme Modes

The app supports:

- Light mode.
- Dark mode.
- System mode.

System mode follows your operating system or browser preference.

## Changing Theme

Use the theme control in the app shell or Settings page. The selected theme is saved locally, so the app should remember it the next time you open it.

## Desktop Navigation

On wider screens, the main navigation appears as a left sidebar. Use it to open:

- Home.
- Activity.
- Accounts.
- Categories.
- Budgets.
- Loans.
- Investments.
- Goals.
- Recurring.
- Reports.
- Settings.
- More.

## Mobile Navigation

On smaller screens, the main navigation uses a compact mobile-friendly layout. Some secondary sections may be grouped under `More`.

## Page Headers

Most pages have:

- A title.
- A short description.
- One or more action buttons.
- Stats or summary cards.
- The main list, form, or report content.

