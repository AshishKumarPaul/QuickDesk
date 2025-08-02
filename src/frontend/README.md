# QuickDesk Frontend

This is the frontend application for QuickDesk, a help desk and ticket management system built with React, Material-UI, and Vite.

## Features

- User authentication (login, register, profile management)
- Dashboard with ticket statistics
- Ticket management (create, view, update, delete)
- Comment system with file attachments
- Role-based access control (admin, support agent, end user)
- Responsive design for all devices

## Project Structure

```
src/
├── assets/         # Static assets like images
├── components/     # Reusable UI components
│   ├── auth/       # Authentication related components
│   ├── common/     # Common UI components
│   ├── layout/     # Layout components
│   └── tickets/    # Ticket related components
├── context/        # React context providers
├── pages/          # Page components
│   ├── admin/      # Admin pages
│   ├── auth/       # Authentication pages
│   ├── dashboard/  # Dashboard pages
│   └── tickets/    # Ticket pages
├── services/       # API service functions
└── utils/          # Utility functions
```

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Clone the repository
2. Navigate to the frontend directory:
   ```
   cd QuickDesk/src/frontend
   ```
3. Install dependencies:
   ```
   npm install
   ```
   or
   ```
   yarn
   ```

### Configuration

Create a `.env` file in the frontend directory with the following variables:

```
VITE_API_URL=http://localhost:5000/api
```

Adjust the URL as needed to match your backend API endpoint.

### Development

Start the development server:

```
npm run dev
```

or

```
yarn dev
```

The application will be available at `http://localhost:5173`.

### Building for Production

Build the application for production:

```
npm run build
```

or

```
yarn build
```

The built files will be in the `dist` directory.

## Technologies Used

- React - Frontend library
- React Router - Navigation
- Material-UI - UI component library
- Axios - HTTP client
- React Hook Form - Form handling
- JWT Decode - Token handling
- Vite - Build tool
