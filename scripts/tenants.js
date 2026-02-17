// Check authentication
const currentUser = checkAuth();

let currentTab = 'applications';

// Switch tabs
function switchTab(tabName) {
    currentTab = tabName;
    
    // Update tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    // Update tab content
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    document.getElementById(`${tabName}Tab`).classList.add('active');
    
    // Load appropriate data
    if (tabName === 'applications') {
        loadApplications();
    } else if (tabName === 'current') {
        loadCurrentTenants();
    } else if (tabName === 'screening') {
        loadScreeningQueue();
    }
}

// Load applications
function loadApplications() {
    const applications = getData('applications');
    const container = document.getElementById('applicationsTable');
    
    if (applications.length === 0) {
        container.innerHTML = '<p class="no-data">No applications found</p>';
        return;
    }
    
    container.innerHTML = `
        <div class="app-row header">
            <div class="app-cell">Applicant</div>
            <div class="app-cell">Property</div>
            <div class="app-cell">Move-in Date</div>
            <div class="app-cell">Status</div>
            <div class="app-cell">Actions</div>
        </div>
        ${applications.map(app => `
            <div class="app-row" onclick="viewApplication('${app.id}')">
                <div class="app-cell">
                    <div class="app-name">${app.firstName} ${app.lastName}</div>
                    <div class="app-email">${app.email}</div>
                </div>
                <div class="app-cell">${app.propertyName}</div>
                <div class="app-cell">${formatDate(app.moveInDate)}</div>
                <div class="app-cell">
                    <span class="status-badge status-${app.status}">${app.status}</span>
                </div>
                <div class="app-cell">
                    <div class="app-actions" onclick="event.stopPropagation()">
                        ${app.status === 'pending' ? `
                            <button class="btn-approve" onclick="approveApplication('${app.id}')">Approve</button>
                            <button class="btn-reject" onclick="rejectApplication('${app.id}')">Reject</button>
                        ` : ''}
                    </div>
                </div>
            </div>
        `).join('')}
    `;
}

// View application details
function viewApplication(appId) {
    const applications = getData('applications');
    const app = applications.find(a => a.id === appId);
    if (!app) return;
    
    const content = document.getElementById('applicationDetailContent');
    content.innerHTML = `
        <div class="detail-section">
            <h3>Personal Information</h3>
            <div class="detail-row">
                <span class="detail-label">Name</span>
                <span class="detail-value">${app.firstName} ${app.lastName}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">Email</span>
                <span class="detail-value">${app.email}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">Phone</span>
                <span class="detail-value">${app.phone}</span>
            </div>
        </div>
        
        <div class="detail-section">
            <h3>Employment Information</h3>
            <div class="detail-row">
                <span class="detail-label">Employer</span>
                <span class="detail-value">${app.employer}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">Annual Income</span>
                <span class="detail-value">${formatCurrency(app.income)}</span>
            </div>
        </div>
        
        <div class="detail-section">
            <h3>Property Details</h3>
            <div class="detail-row">
                <span class="detail-label">Property</span>
                <span class="detail-value">${app.propertyName}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">Move-in Date</span>
                <span class="detail-value">${formatDate(app.moveInDate)}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">Number of Occupants</span>
                <span class="detail-value">${app.occupants}</span>
            </div>
        </div>
        
        <div class="detail-section">
            <h3>Screening Results</h3>
            <div class="detail-row">
                <span class="detail-label">Credit Score</span>
                <span class="detail-value">${app.creditScore || 'Pending'}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">Background Check</span>
                <span class="detail-value">
                    <span class="status-badge status-${app.backgroundCheck === 'pass' ? 'approved' : 'pending'}">
                        ${app.backgroundCheck || 'Pending'}
                    </span>
                </span>
            </div>
        </div>
        
        <div class="detail-section">
            <h3>Application Status</h3>
            <div class="detail-row">
                <span class="detail-label">Status</span>
                <span class="detail-value">
                    <span class="status-badge status-${app.status}">${app.status}</span>
                </span>
            </div>
            <div class="detail-row">
                <span class="detail-label">Applied On</span>
                <span class="detail-value">${formatDate(app.date)}</span>
            </div>
        </div>
        
        ${app.status === 'pending' ? `
            <div class="detail-section">
                <div style="display: flex; gap: 10px;">
                    <button class="btn-approve" onclick="approveApplication('${app.id}'); closeApplicationDetailModal();">Approve Application</button>
                    <button class="btn-reject" onclick="rejectApplication('${app.id}'); closeApplicationDetailModal();">Reject Application</button>
                    <button class="btn-secondary" onclick="closeApplicationDetailModal()">Close</button>
                </div>
            </div>
        ` : `
            <div class="detail-section">
                <button class="btn-secondary" onclick="closeApplicationDetailModal()">Close</button>
            </div>
        `}
    `;
    
    showModal('applicationDetailModal');
}

function closeApplicationDetailModal() {
    hideModal('applicationDetailModal');
}

// Approve application
function approveApplication(appId) {
    const applications = getData('applications');
    const app = applications.find(a => a.id === appId);
    
    if (app) {
        app.status = 'approved';
        saveData('applications', applications);
        
        // Create tenant record
        const tenants = getData('tenants');
        const properties = getData('properties');
        const property = properties.find(p => p.id === app.propertyId);
        
        const newTenant = {
            id: generateId('TEN'),
            firstName: app.firstName,
            lastName: app.lastName,
            email: app.email,
            phone: app.phone,
            propertyId: app.propertyId,
            propertyName: app.propertyName,
            leaseStart: app.moveInDate,
            leaseEnd: new Date(new Date(app.moveInDate).setFullYear(new Date(app.moveInDate).getFullYear() + 1)).toISOString().split('T')[0],
            rentAmount: property ? property.rent : 0,
            depositAmount: property ? property.deposit : 0,
            status: 'active'
        };
        
        tenants.push(newTenant);
        saveData('tenants', tenants);
        
        // Update property status
        if (property) {
            property.status = 'occupied';
            property.tenant = `${app.firstName} ${app.lastName}`;
            saveData('properties', properties);
        }
        
        showToast('Application approved successfully');
        loadApplications();
    }
}

// Reject application
function rejectApplication(appId) {
    if (confirm('Are you sure you want to reject this application?')) {
        const applications = getData('applications');
        const app = applications.find(a => a.id === appId);
        
        if (app) {
            app.status = 'rejected';
            saveData('applications', applications);
            showToast('Application rejected');
            loadApplications();
        }
    }
}

// Load current tenants
function loadCurrentTenants() {
    const tenants = getData('tenants').filter(t => t.status === 'active');
    const container = document.getElementById('tenantsGrid');
    
    if (tenants.length === 0) {
        container.innerHTML = '<p class="no-data">No current tenants</p>';
        return;
    }
    
    container.innerHTML = tenants.map(tenant => `
        <div class="tenant-card">
            <div class="tenant-header">
                <div class="tenant-avatar">${tenant.firstName.charAt(0)}${tenant.lastName.charAt(0)}</div>
                <div class="tenant-info">
                    <h3>${tenant.firstName} ${tenant.lastName}</h3>
                    <p>${tenant.email}</p>
                </div>
            </div>
            <div class="tenant-details">
                <div class="tenant-detail-row">
                    <span class="tenant-detail-label">Property</span>
                    <span class="tenant-detail-value">${tenant.propertyName}</span>
                </div>
                <div class="tenant-detail-row">
                    <span class="tenant-detail-label">Monthly Rent</span>
                    <span class="tenant-detail-value">${formatCurrency(tenant.rentAmount)}</span>
                </div>
                <div class="tenant-detail-row">
                    <span class="tenant-detail-label">Lease Start</span>
                    <span class="tenant-detail-value">${formatDate(tenant.leaseStart)}</span>
                </div>
                <div class="tenant-detail-row">
                    <span class="tenant-detail-label">Lease End</span>
                    <span class="tenant-detail-value">${formatDate(tenant.leaseEnd)}</span>
                </div>
            </div>
            <div class="tenant-actions">
                <button class="btn-contact">Contact</button>
            </div>
        </div>
    `).join('');
}

// Load screening queue
function loadScreeningQueue() {
    const applications = getData('applications').filter(a => a.status === 'pending');
    const container = document.getElementById('screeningList');
    
    if (applications.length === 0) {
        container.innerHTML = '<p class="no-data">No applications in screening queue</p>';
        return;
    }
    
    container.innerHTML = applications.map(app => `
        <div class="screening-card">
            <div class="screening-header">
                <span class="screening-applicant">${app.firstName} ${app.lastName}</span>
                <span class="screening-status">In Review</span>
            </div>
            <div class="screening-details">
                <div class="screening-field">
                    <span class="field-label">Property</span>
                    <span class="field-value">${app.propertyName}</span>
                </div>
                <div class="screening-field">
                    <span class="field-label">Income</span>
                    <span class="field-value">${formatCurrency(app.income)}</span>
                </div>
                <div class="screening-field">
                    <span class="field-label">Credit Score</span>
                    <span class="field-value">${app.creditScore || 'Pending'}</span>
                </div>
                <div class="screening-field">
                    <span class="field-label">Applied</span>
                    <span class="field-value">${formatDate(app.date)}</span>
                </div>
            </div>
            <div class="screening-checks">
                <h4>Screening Checks</h4>
                <div class="checks-grid">
                    <div class="check-item">
                        <span class="${app.creditScore >= 650 ? 'check-pass' : 'check-fail'}">
                            ${app.creditScore >= 650 ? '✓' : '✗'} Credit Check
                        </span>
                    </div>
                    <div class="check-item">
                        <span class="${app.backgroundCheck === 'pass' ? 'check-pass' : 'check-fail'}">
                            ${app.backgroundCheck === 'pass' ? '✓' : '✗'} Background Check
                        </span>
                    </div>
                    <div class="check-item">
                        <span class="${app.income >= 36000 ? 'check-pass' : 'check-fail'}">
                            ${app.income >= 36000 ? '✓' : '✗'} Income Verification
                        </span>
                    </div>
                </div>
            </div>
            <div class="screening-actions">
                <button class="btn-approve" onclick="approveApplication('${app.id}')">Approve</button>
                <button class="btn-reject" onclick="rejectApplication('${app.id}')">Reject</button>
                <button class="btn-secondary" onclick="viewApplication('${app.id}')">View Details</button>
            </div>
        </div>
    `).join('');
}

// Application Modal
function openApplicationModal() {
    // Populate property dropdown
    const properties = getData('properties').filter(p => p.status === 'available');
    const select = document.getElementById('appProperty');
    select.innerHTML = '<option value="">Select a property</option>' + 
        properties.map(p => `<option value="${p.id}">${p.name} - ${formatCurrency(p.rent)}/mo</option>`).join('');
    
    showModal('applicationModal');
}

function closeApplicationModal() {
    hideModal('applicationModal');
    document.getElementById('applicationForm').reset();
}

// Handle application form
document.getElementById('applicationForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const propertyId = document.getElementById('appProperty').value;
    const properties = getData('properties');
    const property = properties.find(p => p.id === propertyId);
    
    const newApplication = {
        id: generateId('APP'),
        firstName: document.getElementById('appFirstName').value,
        lastName: document.getElementById('appLastName').value,
        email: document.getElementById('appEmail').value,
        phone: document.getElementById('appPhone').value,
        employer: document.getElementById('appEmployer').value,
        income: parseFloat(document.getElementById('appIncome').value),
        propertyId: propertyId,
        propertyName: property ? property.name : '',
        moveInDate: document.getElementById('appMoveInDate').value,
        occupants: parseInt(document.getElementById('appOccupants').value),
        status: 'pending',
        date: new Date().toISOString().split('T')[0],
        creditScore: Math.floor(Math.random() * 200) + 600, // Simulated
        backgroundCheck: Math.random() > 0.2 ? 'pass' : 'fail' // Simulated
    };
    
    const applications = getData('applications');
    applications.push(newApplication);
    saveData('applications', applications);
    
    showToast('Application submitted successfully');
    closeApplicationModal();
    loadApplications();
});

// Load initial data
loadApplications();
