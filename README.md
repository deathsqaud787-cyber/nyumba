# Nyumba - Modern Rental Management System

Nyumba is a comprehensive, modern, and intuitive rental management system designed to streamline property, tenant, and payment tracking for property managers. It provides a clear dashboard overview for administrators and a self-service portal for tenants, all wrapped in a sleek, responsive user interface.

This project is built as a frontend-only application using React and TypeScript, with data persistence handled by the browser's Local Storage. This README documents its features and the hypothetical backend API it is designed to consume.

## ✨ Features

### Administrator Portal
- **Centralized Dashboard**: At-a-glance overview of key metrics like total properties, active tenants, total monthly rent, and a list of recent payments.
- **Property Management**: Add new properties, view existing ones, and manage individual rooms within a property (add, edit, delete), complete with visual occupancy rates.
- **Tenant Management**: Add new tenants and assign them to specific rooms. View detailed tenant information, manage verification status, and remove tenants (which automatically frees up their room).
- **Payment Tracking**: Record new payments, view a filterable list of all transactions (Paid, Partially Paid, Overdue), edit payment records, and view detailed payment histories for each tenant.
- **Communication**: Send broadcast messages (announcements) to all tenants or tenants of specific properties.
- **Issue Tracking**:
    - **Maintenance**: View and update the status of maintenance requests submitted by tenants. Status changes trigger simulated email notifications.
    - **Complaints**: Review and update the status of complaints filed by tenants.
- **Reporting & Analytics**: A dedicated reports page with financial summaries (income this month vs. last), occupancy rates, and charts visualizing income per property and maintenance request statuses.
- **Tax Calculator**: A utility to estimate annual rental income tax based on Ugandan URA regulations for individual landlords.

### Tenant Portal
- **Personalized Dashboard**: A dedicated view showing the tenant's property details, current rent balance, open requests, and important announcements from management.
- **Self-Service**: Tenants can view their complete payment history, submit new maintenance requests, and file complaints directly through the portal.

## 🛠️ Technology Stack

- **Frontend**: React, TypeScript, Tailwind CSS
- **Charts**: `Chart.js` with `react-chartjs-2`
- **State Management**: React Hooks (`useState`, `useMemo`, `useEffect`)
- **Data Persistence**: A custom `useLocalStorage` hook is used to simulate a database, allowing data to persist across browser sessions.
- **Dependencies**: Loaded via an `importmap` from a CDN, requiring no local installation or build step.

## 📂 Project Structure

The project is organized logically to separate concerns and maintain readability.

```
/
├── components/         # Reusable React components
│   ├── broadcasts/
│   ├── complaints/
│   ├── maintenance/
│   ├── reports/
│   ├── tenant/
│   └── ...             # Other shared components (Modal, StatCard, etc.)
├── hooks/              # Custom React hooks (useLocalStorage.tsx)
├── services/           # Mocked external services (emailService.ts)
├── App.tsx             # Main application component, handles state and routing
├── constants.ts        # Initial mock data for properties, tenants, etc.
├── types.ts            # TypeScript type definitions for all data structures
├── index.html          # Main HTML entry point with Tailwind CSS setup
├── index.tsx           # React application root
└── README.md           # This file
```

## 🚀 Getting Started

The application runs directly in the browser without a build step.

1.  Ensure you have a local web server to serve the files. If you have Node.js, you can use `serve`.
    ```bash
    npm install -g serve
    ```
2.  Navigate to the project's root directory and start the server.
    ```bash
    serve .
    ```
3.  Open your browser and navigate to the provided local URL (e.g., `http://localhost:3000`).

### Login Credentials
Use the following credentials to access the different portals:
-   **Admin**: `admin@nyumba.com` / `admin123`
-   **Tenant**: `alice@example.com` / `tenant123`

---

## 🔌 Backend API Specification (Hypothetical)

The application is architected to work with a RESTful API. The following is a specification for the minimal, optimized JSON endpoints the frontend expects.

### General Notes
-   The base URL is assumed to be `/api`.
-   Successful `POST` requests should return `201 Created` with the newly created resource.
-   Successful `GET`, `PUT` requests should return `200 OK`.
-   Successful `DELETE` requests should return `204 No Content`.
-   Authentication should be handled via JWTs sent in the `Authorization` header.

---

###  Authentication

#### `POST /auth/login`
Logs in a user and returns a JWT.
-   **Request Body**:
    ```json
    { "email": "admin@nyumba.com", "password": "admin123" }
    ```
-   **Success Response (200)**:
    ```json
    {
      "id": "admin01",
      "name": "Admin User",
      "email": "admin@nyumba.com",
      "role": "admin",
      "token": "jwt.token.here"
    }
    ```

---

### Properties

#### `GET /properties`
Fetches all properties.
-   **Success Response (200)**:
    ```json
    [
      {
        "id": "p1",
        "address": "123 Maple St, Springfield",
        "type": "Apartment",
        "imageUrl": "...",
        "rooms": [
          { "id": "p1r1", "roomNumber": "A101", "rent": 4500000, "isOccupied": true }
        ]
      }
    ]
    ```

#### `POST /properties`
Creates a new property.
-   **Request Body**:
    ```json
    { "address": "101 New Ave", "type": "House" }
    ```
-   **Success Response (201)**: The full new property object.

#### `PUT /properties/{propertyId}`
Updates a property, primarily for managing its rooms.
-   **Request Body**:
    ```json
    {
      "rooms": [
        { "id": "p1r1", "roomNumber": "A101", "rent": 4600000, "isOccupied": true },
        { "id": "r_new", "roomNumber": "A104", "rent": 5000000, "isOccupied": false }
      ]
    }
    ```
-   **Success Response (200)**: The full updated property object.

---

### Tenants

#### `GET /tenants`
Fetches all tenants. Passwords are never returned.
-   **Success Response (200)**:
    ```json
    [
      {
        "id": "t1",
        "name": "Alice Johnson",
        "email": "alice@example.com",
        "phone": "555-0101",
        "propertyId": "p1",
        "roomId": "p1r1",
        "verificationStatus": "Verified"
      }
    ]
    ```

#### `POST /tenants`
Adds a new tenant to a room. The backend should handle marking the associated room as occupied.
-   **Request Body**:
    ```json
    {
      "name": "New Tenant",
      "email": "new@tenant.com",
      "password": "strongpassword123",
      "phone": "555-0104",
      "propertyId": "p1",
      "roomId": "p1r3"
    }
    ```
-   **Success Response (201)**: The new tenant object (without the password).

#### `PUT /tenants/{tenantId}/verify`
Updates a tenant's verification status.
-   **Request Body**:
    ```json
    { "status": "Verified" }
    ```
-   **Success Response (200)**: The updated tenant object.

#### `DELETE /tenants/{tenantId}`
Deletes a tenant. The backend should handle marking the associated room as vacant.
-   **Success Response (204)**: No Content.

---

### Payments

#### `GET /payments`
Fetches all payment records.
-   **Success Response (200)**:
    ```json
    [
      {
        "id": "pay1",
        "tenantId": "t1",
        "amountPaid": 4500000,
        "amountDue": 4500000,
        "date": "2023-10-01T10:00:00Z",
        "status": "Paid",
        "method": "Bank Transfer"
      }
    ]
    ```

#### `POST /payments`
Records a new payment. The backend calculates `amountDue` based on the tenant's room and determines the `status`.
-   **Request Body**:
    ```json
    {
      "tenantId": "t1",
      "amountPaid": 4500000,
      "method": "Mobile Money"
    }
    ```
-   **Success Response (201)**: The full new payment object.

#### `PUT /payments/{paymentId}`
Edits an existing payment.
-   **Request Body**:
    ```json
    { "amountPaid": 4600000, "method": "Bank Transfer" }
    ```
-   **Success Response (200)**: The full updated payment object.

---

### Maintenance & Complaints

The endpoints for Maintenance and Complaints follow the same structure.

#### `GET /maintenance` or `GET /complaints`
-   **Success Response (200)**:
    ```json
    [
      {
        "id": "mr1",
        "tenantId": "t1",
        "title": "Leaky Faucet",
        "description": "...",
        "urgency": "Medium", // (Only for maintenance)
        "status": "In Progress",
        "dateSubmitted": "2023-10-15T09:00:00Z"
      }
    ]
    ```

#### `POST /maintenance` or `POST /complaints` (Tenant)
-   **Request Body (`/maintenance`)**:
    ```json
    { "title": "...", "description": "...", "urgency": "Low" }
    ```
-   **Request Body (`/complaints`)**:
    ```json
    { "title": "...", "description": "..." }
    ```
-   **Success Response (201)**: The full new request/complaint object.

#### `PUT /maintenance/{requestId}` or `PUT /complaints/{complaintId}` (Admin)
-   **Request Body**:
    ```json
    { "status": "Completed" }
    ```
-   **Success Response (200)**: The full updated object.

---

### Broadcasts

#### `GET /broadcasts`
Fetches all broadcast messages.
-   **Success Response (200)**:
    ```json
    [
      {
        "id": "bc1",
        "message": "Water will be shut off for maintenance...",
        "dateSent": "2023-11-10T12:00:00Z",
        "targetPropertyIds": ["p1", "p3"]
      }
    ]
    ```

#### `POST /broadcasts`
Sends a new broadcast.
-   **Request Body**:
    ```json
    {
      "message": "...",
      "targetPropertyIds": ["all"]
    }
    ```
-   **Success Response (201)**: The full new broadcast object.
```