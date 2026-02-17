// Check authentication
const currentUser = checkAuth();

let allProperties = [];

// Load properties
function loadProperties() {
    allProperties = getData('properties');
    displayProperties(allProperties);
}

// Display properties
function displayProperties(properties) {
    const grid = document.getElementById('propertiesGrid');
    
    if (properties.length === 0) {
        grid.innerHTML = '<p class="no-data">No properties found</p>';
        return;
    }
    
    grid.innerHTML = properties.map(property => `
        <div class="property-card" onclick="viewProperty('${property.id}')">
            <img src="${property.image}" alt="${property.name}" class="property-image" onerror="this.src='https://via.placeholder.com/400x200?text=Property+Image'">
            <div class="property-content">
                <div class="property-header">
                    <div>
                        <div class="property-name">${property.name}</div>
                        <div class="property-type">${property.type}</div>
                    </div>
                    <span class="status-badge status-${property.status}">${property.status}</span>
                </div>
                <div class="property-address">📍 ${property.address}</div>
                <div class="property-features">
                    <span class="feature">🛏️ ${property.bedrooms} bed</span>
                    <span class="feature">🚿 ${property.bathrooms} bath</span>
                    <span class="feature">📐 ${property.size} sqft</span>
                </div>
                <div class="property-footer">
                    <div class="property-price">
                        ${formatCurrency(property.rent)}<span>/mo</span>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}

// Filter properties
function filterProperties() {
    const search = document.getElementById('searchProperty').value.toLowerCase();
    const status = document.getElementById('filterStatus').value;
    const type = document.getElementById('filterType').value;
    
    let filtered = allProperties;
    
    if (search) {
        filtered = filtered.filter(p => 
            p.name.toLowerCase().includes(search) ||
            p.address.toLowerCase().includes(search)
        );
    }
    
    if (status !== 'all') {
        filtered = filtered.filter(p => p.status === status);
    }
    
    if (type !== 'all') {
        filtered = filtered.filter(p => p.type === type);
    }
    
    displayProperties(filtered);
}

// Add event listeners for filters
document.getElementById('searchProperty').addEventListener('input', filterProperties);
document.getElementById('filterStatus').addEventListener('change', filterProperties);
document.getElementById('filterType').addEventListener('change', filterProperties);

// View property details
function viewProperty(propertyId) {
    const property = allProperties.find(p => p.id === propertyId);
    if (!property) return;
    
    const content = document.getElementById('propertyDetailContent');
    document.getElementById('detailPropertyName').textContent = property.name;
    
    content.innerHTML = `
        <img src="${property.image}" alt="${property.name}" style="width: 100%; height: 300px; object-fit: cover; border-radius: 8px; margin-bottom: 20px;" onerror="this.src='https://via.placeholder.com/800x300?text=Property+Image'">
        
        <div class="detail-section">
            <h3>Property Information</h3>
            <div class="detail-grid">
                <div class="detail-item">
                    <span class="detail-label">Type</span>
                    <span class="detail-value">${property.type}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Status</span>
                    <span class="detail-value">
                        <span class="status-badge status-${property.status}">${property.status}</span>
                    </span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Bedrooms</span>
                    <span class="detail-value">${property.bedrooms}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Bathrooms</span>
                    <span class="detail-value">${property.bathrooms}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Size</span>
                    <span class="detail-value">${property.size} sqft</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Monthly Rent</span>
                    <span class="detail-value">${formatCurrency(property.rent)}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Security Deposit</span>
                    <span class="detail-value">${formatCurrency(property.deposit)}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Current Tenant</span>
                    <span class="detail-value">${property.tenant || 'None'}</span>
                </div>
            </div>
        </div>
        
        <div class="detail-section">
            <h3>Address</h3>
            <p>${property.address}</p>
        </div>
        
        <div class="detail-section">
            <h3>Description</h3>
            <p>${property.description}</p>
        </div>
        
        <div class="detail-section">
            <h3>Amenities</h3>
            <div class="amenities-list">
                ${property.amenities.map(a => `<span class="amenity-tag">${a}</span>`).join('')}
            </div>
        </div>
        
        <div class="property-actions">
            <button class="btn-secondary" onclick="closePropertyDetailModal()">Close</button>
            ${property.status === 'available' ? '<button class="btn-primary" onclick="markAsOccupied(\'' + property.id + '\')">Mark as Occupied</button>' : ''}
            ${property.status === 'occupied' ? '<button class="btn-secondary" onclick="markAsAvailable(\'' + property.id + '\')">Mark as Available</button>' : ''}
            <button class="btn-delete" onclick="deleteProperty('${property.id}')">Delete Property</button>
        </div>
    `;
    
    showModal('propertyDetailModal');
}

function closePropertyDetailModal() {
    hideModal('propertyDetailModal');
}

// Mark property as occupied
function markAsOccupied(propertyId) {
    const properties = getData('properties');
    const property = properties.find(p => p.id === propertyId);
    if (property) {
        property.status = 'occupied';
        saveData('properties', properties);
        showToast('Property marked as occupied');
        closePropertyDetailModal();
        loadProperties();
    }
}

// Mark property as available
function markAsAvailable(propertyId) {
    const properties = getData('properties');
    const property = properties.find(p => p.id === propertyId);
    if (property) {
        property.status = 'available';
        property.tenant = null;
        saveData('properties', properties);
        showToast('Property marked as available');
        closePropertyDetailModal();
        loadProperties();
    }
}

// Delete property
function deleteProperty(propertyId) {
    if (confirm('Are you sure you want to delete this property?')) {
        let properties = getData('properties');
        properties = properties.filter(p => p.id !== propertyId);
        saveData('properties', properties);
        showToast('Property deleted successfully');
        closePropertyDetailModal();
        loadProperties();
    }
}

// Add Property Modal
function openAddPropertyModal() {
    showModal('addPropertyModal');
}

function closeAddPropertyModal() {
    hideModal('addPropertyModal');
    document.getElementById('addPropertyForm').reset();
}

// Handle add property form
document.getElementById('addPropertyForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const newProperty = {
        id: generateId('PROP'),
        name: document.getElementById('propertyName').value,
        type: document.getElementById('propertyType').value,
        address: document.getElementById('propertyAddress').value,
        bedrooms: parseInt(document.getElementById('propertyBedrooms').value),
        bathrooms: parseFloat(document.getElementById('propertyBathrooms').value),
        size: parseInt(document.getElementById('propertySize').value),
        rent: parseFloat(document.getElementById('propertyRent').value),
        deposit: parseFloat(document.getElementById('propertyDeposit').value),
        status: 'available',
        image: document.getElementById('propertyImage').value || 'https://via.placeholder.com/400x200?text=Property',
        description: document.getElementById('propertyDescription').value,
        amenities: document.getElementById('propertyAmenities').value.split(',').map(a => a.trim()).filter(a => a),
        tenant: null
    };
    
    const properties = getData('properties');
    properties.push(newProperty);
    saveData('properties', properties);
    
    showToast('Property added successfully');
    closeAddPropertyModal();
    loadProperties();
});

// Load properties on page load
loadProperties();
