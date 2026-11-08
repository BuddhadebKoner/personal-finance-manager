# Common States and Errors

The app uses consistent states so you can understand what is happening.

## Loading State

Loading means the app is waiting for data from the backend.

What to do:

- Wait a moment.
- Avoid submitting the same form repeatedly.
- Refresh only if loading takes unusually long.

## Empty State

Empty means the request worked, but there is no data yet.

Examples:

- No accounts created.
- No transactions for the selected date range.
- No budget for the selected month.
- No loans or investments added.

What to do:

- Create the missing record.
- Change filters if you expected existing data.

## Success Toast

A success toast confirms that an action worked.

Examples:

- Account created.
- Transaction added.
- Budget saved.
- Export started.

After success, related lists and stats are refreshed automatically where supported.

## Error Toast

An error toast appears when something fails.

Common causes:

- Backend is not running.
- Session expired.
- Required form field is missing.
- Invalid amount or date.
- Network request failed.
- Backend validation rejected the request.

## Form Validation Errors

When a form fails, check:

- Required fields.
- Amount values.
- Date format.
- Selected account.
- Selected category.
- Correct transaction type.

Submit again after fixing the field.

## Session Expired

If your session expires, the backend may reject requests.

What to do:

1. Log out if the app has not already redirected you.
2. Sign in again.
3. Retry the action.

## Backend Not Running

If the backend is unavailable, many pages will show errors.

Check:

```text
http://localhost:5000
```

Start the backend, then refresh the frontend.

## Stale Data

If data looks old:

- Refresh the page.
- Use retry if visible.
- Clear local cache from Settings if available.
- Confirm another browser tab did not make changes.

## Safe Use With Financial Data

This app stores and displays sensitive financial information.

Recommended habits:

- Use strong credentials.
- Log out after use.
- Keep exports private.
- Avoid entering test data into a real personal finance setup unless you can delete it safely.

