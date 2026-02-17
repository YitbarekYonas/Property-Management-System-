// Check authentication
const currentUser = checkAuth();

// Display current date
document.getElementById('currentDate').textContent = getCurrentDateDisplay();

// Load dashboard data
function loadDashboardData() {
    const properties = getData('properties');
    const maintenance = getData('maintenance');
    const rentPayments = getData('rentPayments');
    const applications = getData('applications');
    const tenants = getData('tenants');
    
    // Calculate statistics
    const totalProperties = properties.length;
    const occupiedUnits = properties.filter(p => p.status === 'occupied').length;
    const vacantUnits = properties.filter(p => p.status === 'available').length;
    
    // Calculate monthly revenue
    const monthlyRevenue = properties
        .filter(p => p.status === 'occupied')
        .reduce((sum, p) => sum + p.rent, 0);
    
    // Update stats
    document.getElementById('totalProperties').textContent = totalProperties;
    document.getElementById('occupiedUnits').textContent = occupiedUnits;
    document.getElementById('vacantUnits').textContent = vacantUnits;
    document.getElementById('monthlyRevenue').textContent = formatCurrency(monthlyRevenue);
    
    // Load recent maintenance requests
    loadRecentMaintenance(maintenance);
    
    // Load upcoming rent
    loadUpcomingRent(rentPayments);
    
    // Load pending applications
    loadPendingApplications(applications);
    
    // Load expiring leases
    loadExpiringLeases(tenants);
}

function loadRecentMaintenance(maintenance) {
    const container = document.getElementById('recentMaintenance');
    const recent = maintenance
        .filter(m => m.status !== 'completed')
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 5);
    
    if (recent.length === 0) {
        container.innerHTML = '<p class="no-data">No recent maintenance requests</p>';
        return;
    }
    
    container.innerHTML = recent.map(m => `
        <div class="list-item priority-${m.priority}">
            <div class="list-item-header">
                <span class="list-item-title">${m.title}</span>
                <span class="status-badge status-${m.status}">${m.status}</span>
            </div>
            <div class="list-item-body">
                ${m.propertyName}
            </div>
            <div class="list-item-footer">
                <span>Priority: ${m.priority}</span>
                <span>${formatDate(m.date)}</span>
            </div>
        </div>
    `).join('');
}

function loadUpcomingRent(rentPayments) {
    const container = document.getElementById('upcomingRent');
    const today = new Date();
    const thirtyDaysFromNow = new Date(today.getTime() + (30 * 24 * 60 * 60 * 1000));
    
    const upcoming = rentPayments
        .filter(r => {
            const dueDate = new Date(r.dueDate);
            return r.status === 'pending' && dueDate <= thirtyDaysFromNow;
        })
        .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
        .slice(0, 5);
    
    if (upcoming.length === 0) {
        container.innerHTML = '<p class="no-data">No upcoming rent payments</p>';
        return;
    }
    
    container.innerHTML = upcoming.map(r => {
        const overdue = isOverdue(r.dueDate);
        const daysUntilDue = daysBetween(new Date(), new Date(r.dueDate));
        
        return `
            <div class="list-item">
                <div class="list-item-header">
                    <span class="list-item-title">${r.tenantName}</span>
                    <span class="rent-amount ${overdue ? 'rent-overdue' : ''}">${formatCurrency(r.amount)}</span>
                </div>
                <div class="list-item-body">
                    ${r.propertyName}
                </div>
                <div class="list-item-footer">
                    <span>${overdue ? 'Overdue' : `Due in ${daysUntilDue} days`}</span>
                    <span>${formatDate(r.dueDate)}</span>
                </div>
            </div>
        `;
    }).join('');
}

function loadPendingApplications(applications) {
    const container = document.getElementById('pendingApplications');
    const pending = applications
        .filter(a => a.status === 'pending')
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 5);
    
    if (pending.length === 0) {
        container.innerHTML = '<p class="no-data">No pending applications</p>';
        return;
    }
    
    container.innerHTML = pending.map(a => `
        <div class="list-item">
            <div class="list-item-header">
                <span class="list-item-title">${a.firstName} ${a.lastName}</span>
                <span class="status-badge status-pending">Pending</span>
            </div>
            <div class="list-item-body">
                ${a.propertyName}
            </div>
            <div class="list-item-footer">
                <span>${a.email}</span>
                <span>${formatDate(a.date)}</span>
            </div>
        </div>
    `).join('');
}

function loadExpiringLeases(tenants) {
    const container = document.getElementById('expiringLeases');
    const today = new Date();
    const sixtyDaysFromNow = new Date(today.getTime() + (60 * 24 * 60 * 60 * 1000));
    
    const expiring = tenants
        .filter(t => {
            const endDate = new Date(t.leaseEnd);
            return t.status === 'active' && endDate <= sixtyDaysFromNow && endDate >= today;
        })
        .sort((a, b) => new Date(a.leaseEnd) - new Date(b.leaseEnd));
    
    if (expiring.length === 0) {
        container.innerHTML = '<p class="no-data">No leases expiring soon</p>';
        return;
    }
    
    container.innerHTML = expiring.map(t => {
        const daysUntilExpiry = daysBetween(new Date(), new Date(t.leaseEnd));
        
        return `
            <div class="list-item">
                <div class="list-item-header">
                    <span class="list-item-title">${t.firstName} ${t.lastName}</span>
                    <span class="rent-amount rent-due-soon">${daysUntilExpiry} days</span>
                </div>
                <div class="list-item-body">
                    ${t.propertyName}
                </div>
                <div class="list-item-footer">
                    <span>Lease ends</span>
                    <span>${formatDate(t.leaseEnd)}</span>
                </div>
            </div>
        `;
    }).join('');
}

// Load data on page load
loadDashboardData();
