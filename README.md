# File Spoilers for Nextcloud

Hide file previews in the Nextcloud **web Files UI** based on labels, with
click-to-reveal functionality.

## Scope and threat model (read this first)

This is a Web UI feature. It rewrites the DOM in the browser when you load
the Files app. As a result:

- **Mobile and desktop sync clients show real thumbnails.** Those clients do
  not run this code. If you sign in to your account from a phone or sync
  client, expect to see real previews. Coverage there is a separate concern
  and out of scope for this app.
- **Direct preview URLs (`/core/preview?fileId=…`) are intentionally
  allowed.** If you (or a tool acting on your behalf) request a preview by
  ID, you've explicitly asked for it, so it is served. This is the right
  behavior for third-party tooling and search.
- The threat model is **passive shoulder-surfing of a logged-in browser
  session** — somebody glancing at your screen as you scroll the Files app.
  An attacker actively driving your browser is a different threat ("attacker
  has the keyboard"); this app does not address that.

For passive shoulder-surfing protection, set **Default state for
unknown-label files** to **Hide until checked** (see below).

## Requirements

**This app requires the [File Labels](https://github.com/jeffWelling/nextcloud-files-labels) app to be installed and enabled.** File Spoilers uses the labels system to determine which files should have their previews hidden.

## Features

- **Label-based triggers**: Configure which label values trigger preview hiding (e.g., `sensitive=true`, `nsfw=yes`)
- **Click to reveal**: Users can click (or press Enter/Space) on hidden previews to reveal them for the session
- **Configurable cold-cache behavior**: pick "Reveal until checked" (best UX) or "Hide until checked" (strongest privacy)
- **Persistent label cache**: warm cache eliminates the preview flash on subsequent visits
- **Custom placeholders**: Optionally use a custom image instead of the default icon
- **Per-user settings**: Each user configures their own trigger labels
- **Live updates**: Previews update immediately when labels change

## How It Works

1. Install and enable the `files_labels` app
2. Install and enable this app (`files_spoilers`)
3. Go to **Settings > Personal > File Spoilers** to configure trigger labels
4. Add labels to files using the Labels sidebar tab in the Files app
5. Files matching your triggers will show a placeholder instead of preview
6. Click the placeholder to reveal the actual preview (session only)

## Configuration

### Trigger Labels

By default, files with `sensitive=true` are spoilered. You can add additional triggers like:
- `nsfw=true`
- `spoiler=yes`
- `content-warning=violence`

### Custom Placeholder

You can set a custom image to display instead of the default eye icon. Enter the file ID of any image in your files.

## API

### OCS REST API

```bash
# Get user settings
curl -u user:pass "http://localhost:8080/ocs/v2.php/apps/files_spoilers/api/v1/settings" \
  -H "OCS-APIREQUEST: true"

# Update trigger labels
curl -u user:pass -X PUT "http://localhost:8080/ocs/v2.php/apps/files_spoilers/api/v1/settings/trigger-labels" \
  -H "OCS-APIREQUEST: true" \
  -H "Content-Type: application/json" \
  -d '{"labels": ["sensitive=true", "nsfw=yes"]}'

# Set custom placeholder
curl -u user:pass -X PUT "http://localhost:8080/ocs/v2.php/apps/files_spoilers/api/v1/settings/placeholder" \
  -H "OCS-APIREQUEST: true" \
  -d "fileId=12345"
```

## Installation

### Development

```bash
# Install dependencies
npm install

# Build the frontend
npm run build

# Enable the app (after files_labels is enabled)
occ app:enable files_spoilers
```

### Production

1. Ensure `files_labels` app is installed and enabled
2. Download from Nextcloud App Store (once published)
3. Or clone to `custom_apps/files_spoilers` and enable via admin UI

## License

AGPL-3.0-or-later
