# CRM Roles & Permission Management System

A multi-tenant CRM where each organisation's owner decides what their employees can see and do, using reusable permission templates.

**Live demo:** https://crm-rbac-assignment-pawan-kasaudhan.vercel.app

> The backend is on Render's free plan, so the first request may take about a minute while it wakes up.

## Demo Logins

Password for all accounts: `password123`

| Role | ABC Realty | XYZ Corp | Initial access |
|---|---|---|---|
| Owner | owner@abc.com | owner@xyz.com | Everything, plus templates and team |
| Manager | manager@abc.com | manager@xyz.com | All leads, all lead actions |
| Senior | senior@abc.com | senior@xyz.com | Assigned leads: view, create, edit |
| Junior | junior@abc.com | junior@xyz.com | Assigned leads: view, edit |

This is a shared demo, so access may differ if someone has edited the templates.

## Features

- Multiple organisations with isolated data
- Email and password login
- Owners can create, edit and assign permission templates
- Permissions to view, create, edit, delete, export and assign leads
- Visibility: assigned leads only, or all leads in the organisation
- Lead search and CSV export
- Permissions enforced on the backend

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS, Axios (deployed on Vercel)
- **Backend:** Node.js, Express (deployed on Render)
- **Database:** MongoDB Atlas, Mongoose
- **Auth:** JWT in an httpOnly cookie, bcrypt

I chose JavaScript and MongoDB because it's the stack I know best, which let me focus on the permission system. The trade-off is no foreign keys, so references are validated in the backend. PostgreSQL would also be a strong choice for this relational data.

## How Access Control Works

1. **Authentication:** verify the JWT and load the user and their template from the database
2. **Action:** check that the template allows the action (lead actions also require view access)
3. **Scope:** restrict the query to the user's organisation, and to their own leads if visibility is "assigned"
4. **Execute:** perform the operation

Because the template is loaded on every request, changes apply on the user's next request.

## Database Schema

| Collection | Fields |
|---|---|
| Organisation | name |
| User | orgId, name, email, password (hashed), isOwner, templateId |
| Template | orgId, name, permissions, visibility |
| Lead | orgId, name, email, phone, status, assignedTo |

## Running Locally

Requires Node.js 22.12+ and a MongoDB database.

```bash
git clone https://github.com/itskasaudhan/crm-rbac-assignment-pawan-kasaudhan.git
cd crm-rbac-assignment-pawan-kasaudhan/server
npm install
```

Copy `server/.env.example` to `server/.env` and fill it in:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=a_long_random_string
CLIENT_URL=http://localhost:5173
```

Seed the database and start the backend:

```bash
node seed.js
npm run dev
```

In a second terminal, from the project root:

```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173

## Research

I looked at how Zoho CRM handles permissions. It separates what a user can **do** (profiles) from which records a user can **see** (roles and sharing rules). I followed the same idea: each template has action permissions and a separate visibility setting. I kept visibility to the two levels required instead of building role hierarchies or sharing rules.

## AI Usage and Iteration

I used Claude for planning, much of the code, debugging and research, and tested the main flows manually. One issue found on review was that a user with export permission but no view permission could still download leads. It was fixed by requiring view permission for lead actions in the backend middleware.

## Future Improvements

- Automated tests
- Field-level permissions
- Team-level visibility
- Email invitations
- Rate limiting on login
- Production cookie hardening and CSRF protection
