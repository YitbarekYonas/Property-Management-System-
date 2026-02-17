# Property Management System (PMS)

A comprehensive web-based Property Management System for real estate agents, landlords, and tenants. Built with pure HTML, CSS, and JavaScript.

## Features

### 1. **User Authentication**
- Multi-role login system (Agent, Landlord, Tenant)
- Demo accounts for testing

### 2. **Property Listings**
- Add, view, edit, and delete properties
- Property details with images and amenities
- Filter by status, type, and search
- Virtual tour support (image-based)

### 3. **Tenant Management**
- Tenant application system
- Background and credit check screening
- Application approval/rejection workflow
- Current tenant management

### 4. **Maintenance Request Tracking**
- Create and track maintenance requests
- Priority-based system (Urgent, High, Medium, Low)
- Status tracking (Pending, In Progress, Completed)
- Category-based organization

### 5. **Financial Management**
- Rent collection with payment tracking
- Automatic late fee calculation
- Security deposit management
- Utility bill tracking with split billing
- Monthly invoice generation
- Transaction history

### 6. **Document Management**
- Lease agreement generation
- Tenant ID storage
- Notice generation (Eviction, Renewal, etc.)
- Document upload and organization
- Print and download capabilities

### 7. **Dashboard**
- Real-time statistics
- Recent maintenance requests
- Upcoming rent payments
- Pending applications
- Expiring lease alerts

## Demo Accounts

**Agent:**
- Username: `agent001`
- Password: `pass123`

**Landlord:**
- Username: `landlord001`
- Password: `pass123`

**Tenant:**
- Username: `tenant001`
- Password: `pass123`

## File Structure

```
├── index.html (Login page)
├── dashboard.html
├── properties.html
├── tenants.html
├── maintenance.html
├── finances.html
├── documents.html
├── styles/
│   ├── login.css
│   ├── common.css
│   ├── dashboard.css
│   ├── properties.css
│   ├── tenants.css
│   ├── maintenance.css
│   ├── finances.css
│   └── documents.css
└── scripts/
    ├── data.js (Database initialization)
    ├── common.js (Shared functions)
    ├── login.js
    ├── dashboard.js
    ├── properties.js
    ├── tenants.js
    ├── maintenance.js
    ├── finances.js
    └── documents.js
```

## Data Storage

All data is stored in the browser's localStorage, making this a fully functional client-side application. Data persists across sessions.

## Key Features Explained

### Rent Collection
- Automatic monthly invoice generation
- Late fee calculation (5% + $50 base fee)
- Multiple payment method support
- Payment history tracking

### Tenant Screening
- Credit score verification (simulated)
- Background check system
- Income verification
- Application review workflow

### Lease Generation
- Automated lease agreement creation
- Customizable terms and conditions
- Digital signature placeholders
- Print-ready format

### Eviction Notice Workflow
- Multiple notice types
- Legal document templates
- Tenant communication tracking

### Maintenance Tracking
- Priority-based request system
- Status updates
- Property-specific tracking
- Completion tracking

## How to Use

1. Open `index.html` in a web browser
2. Select user type and login with demo credentials
3. Navigate through different sections using the navigation bar
4. All changes are automatically saved to localStorage

## Technical Details

- **Frontend:** Pure HTML5, CSS3, JavaScript (ES6+)
- **Storage:** LocalStorage API
- **Styling:** Custom CSS with responsive design
- **No Dependencies:** No frameworks or libraries required
- **Compatible:** Modern browsers (Chrome, Firefox, Safari, Edge)

## Production Considerations

For a production environment, you would need:
- Backend server (Node.js, Python, PHP, etc.)
- Real database (PostgreSQL, MySQL, MongoDB)
- File upload system for documents
- Email notification system
- PDF generation library
- Payment gateway integration
- User authentication system
- API for mobile apps
- SSL certificate for security

## License

This is a demonstration project for educational purposes.
