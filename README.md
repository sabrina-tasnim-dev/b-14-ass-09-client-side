# FixMate – On-Demand Repair Service Platform

FixMate is a full-stack, role-based device and home appliance repair service booking platform. It connects customers with technicians, allowing customers to find repair services, request repairs, track job progress, and pay securely after service completion.

## Live Links

- **Live Website:** https://b-14-ass-09-client-side.vercel.app
- **Backend API:** https://b-14-ass-09-server-side.vercel.app
- **Client Repository:** [https://github.com/sabrina-tasnim-dev/b-14-ass-09-client-side]
- **Server Repository:** [https://github.com/sabrina-tasnim-dev/b-14-ass-09-server-side]

## Admin Demo Credentials

- **Email:** [Add Admin Demo Email]
- **Password:** Shared privately with the evaluator.

> For security reasons, the admin password and private environment credentials are not published in this public repository.

## Project Purpose

FixMate aims to make repair services more accessible, transparent, and reliable. Customers can find suitable technicians and monitor their repair requests through a structured workflow. Technicians can manage their services and repair jobs, while administrators oversee platform activities.

## User Roles

### Customer
- Browse and search approved repair services.
- View service details and technician information.
- Submit repair requests.
- Track repair job status.
- Cancel requests that are still pending.
- Pay online after the repair is completed.
- View payment history and update profile information.

### Technician
- Create and manage repair services.
- Upload service images.
- Manage incoming repair requests.
- Accept or reject repair requests.
- Update repair progress.
- Set the final service amount upon completion.

### Admin
- Manage users and their roles.
- Approve or reject technician services.
- Monitor all repair bookings.
- View platform transactions and revenue.

## Key Features

- Role-based authentication and authorization.
- Protected dashboards for Customer, Technician, and Admin.
- Dynamic service browsing and service details.
- Server-side service search, filtering, and sorting.
- Repair booking and request management.
- Controlled job status workflow.
- Stripe Checkout integration for secure online payments.
- Payment verification and transaction history.
- Image upload integration with ImgBB.
- User profile management.
- Responsive design for desktop, tablet, and mobile devices.
- Loading states, error handling, confirmation dialogs, and toast notifications.

## Technology Stack

### Frontend
- Next.js (App Router)
- React
- TypeScript
- Tailwind CSS
- shadcn/ui

### Backend
- Node.js
- Express.js
- MongoDB
- TypeScript

### Authentication & Security
- Better Auth
- MongoDB Adapter
- JWT
- Role-based authorization middleware

### Payment & Image Upload
- Stripe Checkout
- ImgBB API

### Other Tools
- Git and GitHub
- Vercel
- npm

## Database Collections

The project uses four main application collections:

1. **users** – Stores user information, roles, and profile details.
2. **services** – Stores repair services created by technicians.
3. **bookings** – Stores customer repair requests and job statuses.
4. **payments** – Stores verified payment and transaction information.

Better Auth may also create its own authentication-related collections.

## Repair Job Workflow

A repair request follows this workflow:

`Requested → Accepted → In Progress → Completed`

A technician can reject a requested job, while a customer can cancel a request before it is accepted.

Customers can make payments only after a job has been marked as completed.

## Installation & Setup

### Prerequisites
- Node.js
- npm
- MongoDB database
- Stripe account (test mode)
- ImgBB API key

### 1. Clone the repositories

Clone the client and server repositories separately.

### 2. Install dependencies

Run the following command inside each project directory:

```bash
npm install
```

### 3. Configure environment variables

Create the appropriate environment files using the required keys from the project configuration.

**Client environment variables (`.env.local`):**

```env
NEXT_PUBLIC_API_URL=
NEXT_PUBLIC_AUTH_URL=
```

**Server environment variables (`.env`):**

```env
MONGODB_URI=
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=
FRONTEND_URL=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
IMGBB_API_KEY=
```

Never commit real environment values or secret keys to GitHub.

### 4. Run the applications

Start the backend:

```bash
npm run dev
```

Start the frontend in its own terminal:

```bash
npm run dev
```

Open the frontend at:

`http://localhost:3000`

## Payment Testing

The project uses Stripe test mode.

Use the following Stripe test card:

- **Card Number:** 4242 4242 4242 4242
- **Expiry Date:** Any future date
- **CVC:** Any three digits

## Author

**Developer:** [sabrina-tasnim-dev]

**Project:** FixMate

