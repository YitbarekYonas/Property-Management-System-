// User Database
const USERS = [
    {
        username: 'agent001',
        password: 'pass123',
        type: 'agent',
        name: 'John Smith',
        email: 'john@pms.com'
    },
    {
        username: 'landlord001',
        password: 'pass123',
        type: 'landlord',
        name: 'Sarah Johnson',
        email: 'sarah@properties.com'
    },
    {
        username: 'tenant001',
        password: 'pass123',
        type: 'tenant',
        name: 'Michael Brown',
        email: 'michael@email.com'
    }
];

// Initialize Database
function initializeDatabase() {
    // Properties
    if (!localStorage.getItem('properties')) {
        const properties = [
            {
                id: 'PROP001',
                name: 'Sunset Apartments 101',
                type: 'apartment',
                address: '123 Main Street, New York, NY 10001',
                bedrooms: 2,
                bathrooms: 2,
                size: 1200,
                rent: 2500,
                deposit: 5000,
                status: 'occupied',
                image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800',
                description: 'Beautiful 2-bedroom apartment with city views',
                amenities: ['Pool', 'Gym', 'Parking', 'Balcony'],
                tenant: 'Michael Brown'
            },
            {
                id: 'PROP002',
                name: 'Green Valley House',
                type: 'house',
                address: '456 Oak Avenue, Los Angeles, CA 90001',
                bedrooms: 4,
                bathrooms: 3,
                size: 2500,
                rent: 4500,
                deposit: 9000,
                status: 'available',
                image: 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800',
                description: 'Spacious family home with large backyard',
                amenities: ['Garden', 'Garage', 'Fireplace'],
                tenant: null
            },
            {
                id: 'PROP003',
                name: 'Downtown Condo',
                type: 'condo',
                address: '789 City Plaza, Chicago, IL 60601',
                bedrooms: 1,
                bathrooms: 1,
                size: 800,
                rent: 1800,
                deposit: 3600,
                status: 'available',
                image: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800',
                description: 'Modern condo in the heart of downtown',
                amenities: ['Concierge', 'Gym', 'Rooftop'],
                tenant: null
            },
            {
                id: 'PROP004',
                name: 'Riverside Apartments 205',
                type: 'apartment',
                address: '321 River Road, Seattle, WA 98101',
                bedrooms: 3,
                bathrooms: 2.5,
                size: 1500,
                rent: 3200,
                deposit: 6400,
                status: 'maintenance',
                image: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800',
                description: 'Luxury apartment with waterfront views',
                amenities: ['Pool', 'Gym', 'Parking', 'Pet Friendly'],
                tenant: null
            }
        ];
        localStorage.setItem('properties', JSON.stringify(properties));
    }
    
    // Tenant Applications
    if (!localStorage.getItem('applications')) {
        const applications = [
            {
                id: 'APP001',
                firstName: 'Emily',
                lastName: 'Davis',
                email: 'emily.davis@email.com',
                phone: '555-0101',
                employer: 'Tech Corp',
                income: 85000,
                propertyId: 'PROP002',
                propertyName: 'Green Valley House',
                moveInDate: '2026-03-01',
                occupants: 3,
                status: 'pending',
                date: '2026-02-10',
                creditScore: 720,
                backgroundCheck: 'pass'
            },
            {
                id: 'APP002',
                firstName: 'James',
                lastName: 'Wilson',
                email: 'james.wilson@email.com',
                phone: '555-0102',
                employer: 'Finance Inc',
                income: 95000,
                propertyId: 'PROP003',
                propertyName: 'Downtown Condo',
                moveInDate: '2026-03-15',
                occupants: 1,
                status: 'pending',
                date: '2026-02-12',
                creditScore: 680,
                backgroundCheck: 'pass'
            }
        ];
        localStorage.setItem('applications', JSON.stringify(applications));
    }
    
    // Current Tenants
    if (!localStorage.getItem('tenants')) {
        const tenants = [
            {
                id: 'TEN001',
                firstName: 'Michael',
                lastName: 'Brown',
                email: 'michael@email.com',
                phone: '555-0100',
                propertyId: 'PROP001',
                propertyName: 'Sunset Apartments 101',
                leaseStart: '2025-06-01',
                leaseEnd: '2026-06-01',
                rentAmount: 2500,
                depositAmount: 5000,
                status: 'active'
            }
        ];
        localStorage.setItem('tenants', JSON.stringify(tenants));
    }
    
    // Maintenance Requests
    if (!localStorage.getItem('maintenance')) {
        const maintenance = [
            {
                id: 'MAINT001',
                propertyId: 'PROP001',
                propertyName: 'Sunset Apartments 101',
                category: 'plumbing',
                priority: 'high',
                title: 'Leaking Kitchen Faucet',
                description: 'The kitchen faucet has been leaking for 2 days. Water dripping constantly.',
                contact: '555-0100',
                status: 'pending',
                date: '2026-02-15',
                tenant: 'Michael Brown'
            },
            {
                id: 'MAINT002',
                propertyId: 'PROP004',
                propertyName: 'Riverside Apartments 205',
                category: 'hvac',
                priority: 'urgent',
                title: 'AC Not Working',
                description: 'Air conditioning system not turning on. Complete system failure.',
                contact: '555-0103',
                status: 'in-progress',
                date: '2026-02-14',
                tenant: 'Property Manager'
            },
            {
                id: 'MAINT003',
                propertyId: 'PROP001',
                propertyName: 'Sunset Apartments 101',
                category: 'electrical',
                priority: 'medium',
                title: 'Light Switch Not Working',
                description: 'Bedroom light switch is not responding.',
                contact: '555-0100',
                status: 'completed',
                date: '2026-02-10',
                tenant: 'Michael Brown',
                completedDate: '2026-02-13'
            }
        ];
        localStorage.setItem('maintenance', JSON.stringify(maintenance));
    }
    
    // Financial Records
    if (!localStorage.getItem('rentPayments')) {
        const rentPayments = [
            {
                id: 'RENT001',
                tenantId: 'TEN001',
                tenantName: 'Michael Brown',
                propertyId: 'PROP001',
                propertyName: 'Sunset Apartments 101',
                amount: 2500,
                dueDate: '2026-02-01',
                paidDate: '2026-02-01',
                status: 'paid',
                method: 'bank_transfer',
                lateFee: 0
            },
            {
                id: 'RENT002',
                tenantId: 'TEN001',
                tenantName: 'Michael Brown',
                propertyId: 'PROP001',
                propertyName: 'Sunset Apartments 101',
                amount: 2500,
                dueDate: '2026-03-01',
                paidDate: null,
                status: 'pending',
                method: null,
                lateFee: 0
            }
        ];
        localStorage.setItem('rentPayments', JSON.stringify(rentPayments));
    }
    
    // Security Deposits
    if (!localStorage.getItem('deposits')) {
        const deposits = [
            {
                id: 'DEP001',
                tenantId: 'TEN001',
                tenantName: 'Michael Brown',
                propertyId: 'PROP001',
                propertyName: 'Sunset Apartments 101',
                amount: 5000,
                dateReceived: '2025-06-01',
                status: 'held',
                notes: 'Received in full via bank transfer'
            }
        ];
        localStorage.setItem('deposits', JSON.stringify(deposits));
    }
    
    // Utility Bills
    if (!localStorage.getItem('utilities')) {
        const utilities = [];
        localStorage.setItem('utilities', JSON.stringify(utilities));
    }
    
    // Documents
    if (!localStorage.getItem('documents')) {
        const documents = [
            {
                id: 'DOC001',
                type: 'lease',
                name: 'Lease Agreement - Sunset Apt 101',
                propertyId: 'PROP001',
                propertyName: 'Sunset Apartments 101',
                fileName: 'lease_sunset_101.pdf',
                uploadDate: '2025-06-01',
                notes: 'Original lease agreement'
            },
            {
                id: 'DOC002',
                type: 'id',
                name: 'Michael Brown - Driver License',
                propertyId: 'PROP001',
                propertyName: 'Sunset Apartments 101',
                fileName: 'michael_brown_dl.pdf',
                uploadDate: '2025-06-01',
                notes: 'Copy of driver license'
            }
        ];
        localStorage.setItem('documents', JSON.stringify(documents));
    }
}

// Initialize on load
initializeDatabase();
