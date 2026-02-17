// Check authentication
const currentUser = checkAuth();

let allRequests = [];

// Load maintenance requests
function loadMaintenanceRequests() {
    allRequests = getData('maintenance');
    filterRequests();
}

// Display requests
function displayRequests(requests) {
    const grid = document.getElementById('maintenanceGrid');
    
    if (requests.length === 0) {
        grid.innerHTML = '<p class="no-data">No maintenance requests found</p>';
        return;
    }
    
    grid.innerHTML = requests.map(request => `
        <div class="maintenance-card priority-${request.priority}" onclick="viewRequest('${request.id}')">
            <div class="maintenance-header">
                <div>
                    <div class="maintenance-title">${request.title}</div>
                    <div class="maintenance-category">${request.category}</div>
                </div>
                <div class="maintenance-badges">
                    <span class="status-badge priority-${request.priority}">${request.priority}</span>
                    <span class="status-badge status-${request.status}">${request.status}</span>
                </div>
            </div>
            <div class="maintenance-property">📍 ${request.propertyName}</div>
            <div class="maintenance-description">${request.description}</div>
            <div class="maintenance-footer">
                <span class="maintenance-date">📅 ${formatDate(request.date)}</span>
                <span class="maintenance-contact">📞 ${request.contact}</span>
            </div>
        </div>
    `).join('');
}

// Filter requests
function filterRequests() {
    const search = document.getElementById('searchRequests').value.toLowerCase();
    const priority = document.getElementById('filterPriority').value;
    const status = document.getElementById('filterStatus').value;
    
    let filtered = allRequests;
    
    if (search) {
        filtered = filtered.filter(r =>
            r.title.toLowerCase().includes(search) ||
            r.description.toLowerCase().includes(search) ||
            r.propertyName.toLowerCase().includes(search)
        );
    }
    
    if (priority !== 'all') {
        filtered = filtered.filter(r => r.priority === priority);
    }
    
    if (status !== 'all') {
        filtered = filtered.filter(r => r.status === status);
    }
    
    displayRequests(filtered);
}

// View request details
function viewRequest(requestId) {
    const request = allRequests.find(r => r.id === requestId);
    if (!request) return;
    
    const content = document.getElementById('requestDetailContent');
    content.innerHTML = `
        <div class="detail-header">
            <div class="detail-title">
                <h3>${request.title}</h3>
                <div class="detail-meta">
                    <span class="status-badge priority-${request.priority}">${request.priority} Priority</span>
                    <span class="status-badge status-${request.status}">${request.status}</span>
                </div>
            </div>
        </div>
        
        <div class="detail-section">
            <h4>Request Information</h4>
            <div class="detail-info">
                <div class="info-item">
                    <div class="info-label">Property</div>
                    <div class="info-value">${request.propertyName}</div>
                </div>
                <div class="info-item">
                    <div class="info-label">Category</div>
                    <div class="info-value">${request.category}</div>
                </div>
                <div class="info-item">
                    <div class="info-label">Reported By</div>
                    <div class="info-value">${request.tenant}</div>
                </div>
                <div class="info-item">
                    <div class="info-label">Contact</div>
                    <div class="info-value">${request.contact}</div>
                </div>
                <div class="info-item">
                    <div class="info-label">Date Reported</div>
                    <div class="info-value">${formatDate(request.date)}</div>
                </div>
                ${request.completedDate ? `
                    <div class="info-item">
                        <div class="info-label">Completed Date</div>
                        <div class="info-value">${formatDate(request.completedDate)}</div>
                    </div>
                ` : ''}
            </div>
        </div>
        
        <div class="detail-section">
            <h4>Description</h4>
            <div class="description-text">${request.description}</div>
        </div>
        
        ${request.status !== 'completed' ? `
            <div class="detail-section">
                <h4>Update Status</h4>
                <div class="status-update-form">
                    <select class="status-select" id="updateStatus">
                        <option value="pending" ${request.status === 'pending' ? 'selected' : ''}>Pending</option>
                        <option value="in-progress" ${request.status === 'in-progress' ? 'selected' : ''}>In Progress</option>
                        <option value="completed" ${request.status === 'completed' ? 'selected' : ''}>Completed</option>
                    </select>
                    <button class="btn-update" onclick="updateRequestStatus('${request.id}')">Update</button>
                </div>
            </div>
            
            <div class="detail-actions">
                <button class="btn-complete" onclick="completeRequest('${request.id}')">Mark as Completed</button>
                <button class="btn-secondary" onclick="closeRequestDetailModal()">Close</button>
            </div>
        ` : `
            <div class="detail-actions">
                <button class="btn-secondary" onclick="closeRequestDetailModal()">Close</button>
            </div>
        `}
    `;
    
    showModal('requestDetailModal');
}

function closeRequestDetailModal() {
    hideModal('requestDetailModal');
}

// Update request status
function updateRequestStatus(requestId) {
    const newStatus = document.getElementById('updateStatus').value;
    const requests = getData('maintenance');
    const request = requests.find(r => r.id === requestId);
    
    if (request) {
        request.status = newStatus;
        if (newStatus === 'completed') {
            request.completedDate = new Date().toISOString().split('T')[0];
        }
        saveData('maintenance', requests);
        showToast('Status updated successfully');
        closeRequestDetailModal();
        loadMaintenanceRequests();
    }
}

// Complete request
function completeRequest(requestId) {
    const requests = getData('maintenance');
    const request = requests.find(r => r.id === requestId);
    
    if (request) {
        request.status = 'completed';
        request.completedDate = new Date().toISOString().split('T')[0];
        saveData('maintenance', requests);
        showToast('Request marked as completed');
        closeRequestDetailModal();
        loadMaintenanceRequests();
    }
}

// Open maintenance modal
function openMaintenanceModal() {
    // Populate property dropdown
    const properties = getData('properties');
    const select = document.getElementById('reqProperty');
    select.innerHTML = '<option value="">Select property</option>' +
        properties.map(p => `<option value="${p.id}">${p.name}</option>`).join('');
    
    showModal('maintenanceModal');
}

function closeMaintenanceModal() {
    hideModal('maintenanceModal');
    document.getElementById('maintenanceForm').reset();
}

// Handle maintenance form
document.getElementById('maintenanceForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const propertyId = document.getElementById('reqProperty').value;
    const properties = getData('properties');
    const property = properties.find(p => p.id === propertyId);
    
    const newRequest = {
        id: generateId('MAINT'),
        propertyId: propertyId,
        propertyName: property ? property.name : '',
        category: document.getElementById('reqCategory').value,
        priority: document.getElementById('reqPriority').value,
        title: document.getElementById('reqTitle').value,
        description: document.getElementById('reqDescription').value,
        contact: document.getElementById('reqContact').value,
        status: 'pending',
        date: new Date().toISOString().split('T')[0],
        tenant: property && property.tenant ? property.tenant : currentUser.name
    };
    
    const requests = getData('maintenance');
    requests.push(newRequest);
    saveData('maintenance', requests);
    
    showToast('Maintenance request submitted successfully');
    closeMaintenanceModal();
    loadMaintenanceRequests();
});

// Load requests on page load
loadMaintenanceRequests();
