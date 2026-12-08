# BEMRWA Company Limited website

Run with Node.js 22 or later. No package installation is required.

```powershell
$env:BEMRWA_STAFF_KEY = '<replace with a unique random secret of at least 24 characters>'
node server.mjs
```

Open http://127.0.0.1:8080. Use the Staff Portal and the configured key to review enquiries, download supporting documents, and edit services and fleet records. Changes become visible when you select **Save Content**. The six proposed services start unpublished. Add a vehicle before uploading its photograph, then save the vehicle record to show it publicly.

Quotation enquiries and general job applications receive a reference and are saved to the private data directory. Staff can review both in the portal and download applicants’ CVs. The official email address appears on the site for direct contact. The server does not send email notifications.

For hosting, run the server behind HTTPS, set `BEMRWA_SECURE_COOKIE=1`, and point `BEMRWA_DATA_DIR` at a persistent private volume. Back up that directory and restrict its filesystem permissions. The default host and port are `127.0.0.1:8080`. Override them with `BEMRWA_HOST` and `PORT` as required by the host. Use a deployment appropriate for a single server process. Staff share one key. The portal is independent of BEMRWA Link.

Before public release, approve the mission and vision copy, confirm the logo reused from BEMRWA Link, publish verified services, and add genuine fleet photographs and specifications. The hero photograph is illustrative. The draft contains no fleet counts, client names or claims of certification, insurance or licences.
