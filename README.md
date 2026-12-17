# Rural Area Complaint Box

A local complaint-management portal built with Node.js, Express, MySQL, HTML, Tailwind CSS CDN and vanilla JavaScript. Residents can submit complaints with an optional photo and track them by ID. Administrators can filter complaints, review contact information and photos, and change complaint status.

## Requirements

- Node.js 20 or newer. Install the current LTS release from [nodejs.org](https://nodejs.org/).
- MySQL Server 8 or newer. Install MySQL Community Server and Workbench from [mysql.com](https://dev.mysql.com/downloads/installer/) on Windows, or use your operating system's MySQL package.
- A browser with internet access for the Tailwind CSS and Google Fonts CDNs. The site styles still have local CSS if the font CDN is unavailable.

## Setup on Windows

1. Open a terminal in this project folder and confirm Node.js and npm are available:

   ```powershell
   node --version
   npm --version
   ```

2. Install and start MySQL Server. During installation, note the MySQL port, username and password. Start the MySQL80 service from Windows Services if it is not already running. MySQL Workbench is optional.

3. Create the database and complaints table. If the `mysql` command is on your PATH, run:

   ```powershell
   Get-Content .\schema.sql | mysql -u root -p
   ```

   Enter your MySQL password when prompted. Alternatively, open `schema.sql` in MySQL Workbench and execute the full script.

4. Create the environment file:

   ```powershell
   Copy-Item .env.example .env
   ```

   Edit `.env` and set `DB_PORT`, `DB_USER`, and `DB_PASSWORD` to match your local MySQL installation. Set a private administrator email. Generate an administrator password hash and a session secret with these commands, then place the outputs in `.env`:

   ```powershell
   node -e "require('bcryptjs').hash('ReplaceWithYourOwnPassword', 12).then(console.log)"
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

   Put the first output in `ADMIN_PASSWORD_HASH` and the second in `SESSION_SECRET`. Replace the example password with your own before running the first command. Keep `.env` private; it is excluded from Git.

5. Install the project packages:

   ```powershell
   npm install
   ```

6. Start the web server:

   ```powershell
   node server.js
   ```

   You can also use `npm start`.

7. Open the public portal in Chrome at [http://localhost:5000](http://localhost:5000). Keep the terminal running while you use the app.

8. Open [http://localhost:5000/admin](http://localhost:5000/admin) and sign in with `ADMIN_EMAIL` and the password used to create `ADMIN_PASSWORD_HASH`.

## Test the complaint workflow

1. In the public portal, choose **Submit Complaint**, enter a name, phone number, village, category and description, then submit. The page displays the auto-increment complaint ID and a copy button.
2. Open **Track Complaint**, enter that ID and submit. The page displays the saved complaint details and current status.
3. Sign in to the Admin dashboard. Find the complaint, change its status, then check it again on the tracking page. The tracking page reads the current database value each time it is searched.
4. The backend health endpoint is available at [http://localhost:5000/api/health](http://localhost:5000/api/health). It reports whether the MySQL connection is available.

## API

- `POST /api/complaints` creates a validated complaint.
- `GET /api/complaints/:id` retrieves public tracking details for one complaint; phone numbers are not returned publicly.
- `GET /api/complaints` lists complaints for authenticated administrators. Optional filters: `search`, `village`, `category`, and `status`.
- `PUT /api/complaints/:id/status` updates a complaint; administrator authentication is required.
- `POST /api/admin/login` and `POST /api/admin/logout` create and clear the HTTP-only administrator session cookie.
- `GET /api/admin/dashboard` returns complaint totals by status; administrator authentication is required.
- `GET /api/health` checks the database connection.

Complaint photos are limited to one JPG, PNG or WebP image up to 5 MB. Files are stored outside the public web directory and only administrators can view them.

## Notes

- The database ID is the complaint tracking ID. Do not lose it after submission.
- Administrator credentials and signing secrets belong only in the local `.env` file.
- Before public deployment, use HTTPS, a dedicated least-privilege MySQL account, backups, rate limiting, and an administrator credential rotation process.
- The older `frontend/` and `backend/` folders in this workspace are preserved. The root `server.js` and `public/` folder are the runnable application described here.