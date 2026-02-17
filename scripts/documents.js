// Check authentication
const currentUser = checkAuth();

let currentTab = 'leases';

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
    if (tabName === 'leases') {
        loadLeases();
    } else if (tabName === 'ids') {
        loadIDs();
    } else if (tabName === 'notices') {
        loadNotices();
    } else if (tabName === 'all') {
        loadAllDocuments();
    }
}

// Load documents by type
function loadLeases() {
    const documents = getData('documents').filter(d => d.type === 'lease');
    displayDocuments(documents, 'leasesGrid');
}

function loadIDs() {
    const documents = getData('documents').filter(d => d.type === 'id');
    displayDocuments(documents, 'idsGrid');
}

function loadNotices() {
    const documents = getData('documents').filter(d => d.type === 'notice');
    displayDocuments(documents, 'noticesGrid');
}

function loadAllDocuments() {
    const documents = getData('documents');
    displayDocuments(documents, 'allDocsGrid');
}

// Display documents
function displayDocuments(documents, containerId) {
    const container = document.getElementById(containerId);
    
    if (documents.length === 0) {
        container.innerHTML = '<p class="no-data">No documents found</p>';
        return;
    }
    
    const iconMap = {
        lease: '📄',
        id: '🪪',
        notice: '📢',
        inspection: '🔍',
        other: '📎'
    };
    
    container.innerHTML = documents.map(doc => `
        <div class="document-card" onclick="viewDocument('${doc.id}')">
            <div class="document-icon">${iconMap[doc.type] || '📄'}</div>
            <div class="document-name">${doc.name}</div>
            <div class="document-type">${doc.type}</div>
            <div class="document-property">${doc.propertyName}</div>
            <div class="document-meta">
                <span>📅 ${formatDate(doc.uploadDate)}</span>
            </div>
            <div class="document-actions" onclick="event.stopPropagation()">
                <button class="btn-view" onclick="viewDocument('${doc.id}')">View</button>
                <button class="btn-download" onclick="downloadDocument('${doc.id}')">Download</button>
            </div>
        </div>
    `).join('');
}

// View document
function viewDocument(docId) {
    const documents = getData('documents');
    const doc = documents.find(d => d.id === docId);
    if (!doc) return;
    
    const content = document.getElementById('documentPreviewContent');
    content.innerHTML = `
        <div style="padding: 30px;">
            <h3>${doc.name}</h3>
            <p style="color: #666; margin-bottom: 20px;">
                Type: ${doc.type} | Property: ${doc.propertyName} | Uploaded: ${formatDate(doc.uploadDate)}
            </p>
            <div style="background: #f8f9fa; padding: 40px; border-radius: 8px; text-align: center;">
                <div style="font-size: 4rem; margin-bottom: 20px;">📄</div>
                <p style="font-size: 1.1rem; color: #666;">
                    <strong>File:</strong> ${doc.fileName}
                </p>
                <p style="margin-top: 20px; color: #999;">
                    In a production environment, this would display the actual document content.
                </p>
            </div>
            ${doc.notes ? `
                <div style="margin-top: 20px; padding: 15px; background: #fff3cd; border-radius: 8px;">
                    <strong>Notes:</strong> ${doc.notes}
                </div>
            ` : ''}
            <div class="preview-actions">
                <button class="btn-print" onclick="alert('Print functionality would be implemented here')">🖨️ Print</button>
                <button class="btn-save" onclick="downloadDocument('${doc.id}')">💾 Download</button>
                <button class="btn-secondary" onclick="closeDocumentPreviewModal()">Close</button>
            </div>
        </div>
    `;
    
    showModal('documentPreviewModal');
}

function closeDocumentPreviewModal() {
    hideModal('documentPreviewModal');
}

// Download document
function downloadDocument(docId) {
    const documents = getData('documents');
    const doc = documents.find(d => d.id === docId);
    if (doc) {
        showToast(`Downloading ${doc.fileName}...`);
        // In production, this would trigger an actual download
    }
}

// Filter documents
function filterDocuments() {
    const search = document.getElementById('searchDocuments').value.toLowerCase();
    const allDocs = getData('documents');
    
    const filtered = allDocs.filter(doc =>
        doc.name.toLowerCase().includes(search) ||
        doc.propertyName.toLowerCase().includes(search) ||
        doc.type.toLowerCase().includes(search)
    );
    
    displayDocuments(filtered, 'allDocsGrid');
}

// Upload Document Modal
function openDocumentModal() {
    const properties = getData('properties');
    const select = document.getElementById('docProperty');
    select.innerHTML = '<option value="">Select property</option>' +
        properties.map(p => `<option value="${p.id}">${p.name}</option>`).join('');
    
    showModal('documentModal');
}

function closeDocumentModal() {
    hideModal('documentModal');
    document.getElementById('documentForm').reset();
}

// Handle document upload form
document.getElementById('documentForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const propertyId = document.getElementById('docProperty').value;
    const properties = getData('properties');
    const property = properties.find(p => p.id === propertyId);
    
    const newDocument = {
        id: generateId('DOC'),
        type: document.getElementById('docType').value,
        name: document.getElementById('docName').value,
        propertyId: propertyId,
        propertyName: property ? property.name : '',
        fileName: document.getElementById('docFile').value,
        uploadDate: new Date().toISOString().split('T')[0],
        notes: document.getElementById('docNotes').value
    };
    
    const documents = getData('documents');
    documents.push(newDocument);
    saveData('documents', documents);
    
    showToast('Document uploaded successfully');
    closeDocumentModal();
    loadLeases();
}); 

// Lease Generator Modal
function openLeaseGeneratorModal() {
    const properties = getData('properties');
    const tenants = getData('tenants').filter(t => t.status === 'active');
    
    const propertySelect = document.getElementById('leaseProperty');
    propertySelect.innerHTML = '<option value="">Select property</option>' +
        properties.map(p => `<option value="${p.id}">${p.name}</option>`).join('');
    
    const tenantSelect = document.getElementById('leaseTenant');
    tenantSelect.innerHTML = '<option value="">Select tenant</option>' +
        tenants.map(t => `<option value="${t.id}">${t.firstName} ${t.lastName}</option>`).join('');
    
    showModal('leaseGeneratorModal');
}

function closeLeaseGeneratorModal() {
    hideModal('leaseGeneratorModal');
    document.getElementById('leaseGeneratorForm').reset();
}

// Handle lease generator form
document.getElementById('leaseGeneratorForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const propertyId = document.getElementById('leaseProperty').value;
    const tenantId = document.getElementById('leaseTenant').value;
    
    const properties = getData('properties');
    const tenants = getData('tenants');
    
    const property = properties.find(p => p.id === propertyId);
    const tenant = tenants.find(t => t.id === tenantId);
    
    if (!property || !tenant) {
        showToast('Please select both property and tenant', 'error');
        return;
    }
    
    const leaseData = {
        property: property,
        tenant: tenant,
        startDate: document.getElementById('leaseStart').value,
        endDate: document.getElementById('leaseEnd').value,
        rent: parseFloat(document.getElementById('leaseRent').value),
        deposit: parseFloat(document.getElementById('leaseDeposit').value),
        lateFee: parseFloat(document.getElementById('leaseLateFee').value),
        additionalTerms: document.getElementById('leaseTerms').value
    };
    
    generateLeaseDocument(leaseData);
    closeLeaseGeneratorModal();
});

// Generate lease document
function generateLeaseDocument(leaseData) {
    const content = document.getElementById('documentPreviewContent');
    content.innerHTML = `
        <div class="lease-preview">
            <h2>RESIDENTIAL LEASE AGREEMENT</h2>
            
            <p>This Lease Agreement is entered into on <span class="lease-field">${formatDate(new Date())}</span> between:</p>
            
            <h3>LANDLORD</h3>
            <p><strong>Name:</strong> <span class="lease-field">${currentUser.name}</span></p>
            
            <h3>TENANT</h3>
            <p><strong>Name:</strong> <span class="lease-field">${leaseData.tenant.firstName} ${leaseData.tenant.lastName}</span></p>
            <p><strong>Email:</strong> <span class="lease-field">${leaseData.tenant.email}</span></p>
            <p><strong>Phone:</strong> <span class="lease-field">${leaseData.tenant.phone}</span></p>
            
            <h3>PROPERTY</h3>
            <p><strong>Address:</strong> <span class="lease-field">${leaseData.property.address}</span></p>
            <p><strong>Type:</strong> <span class="lease-field">${leaseData.property.type}</span></p>
            <p><strong>Bedrooms:</strong> ${leaseData.property.bedrooms} | <strong>Bathrooms:</strong> ${leaseData.property.bathrooms}</p>
            
            <h3>LEASE TERMS</h3>
            <p><strong>Lease Start Date:</strong> <span class="lease-field">${formatDate(leaseData.startDate)}</span></p>
            <p><strong>Lease End Date:</strong> <span class="lease-field">${formatDate(leaseData.endDate)}</span></p>
            <p><strong>Monthly Rent:</strong> <span class="lease-field">${formatCurrency(leaseData.rent)}</span></p>
            <p><strong>Security Deposit:</strong> <span class="lease-field">${formatCurrency(leaseData.deposit)}</span></p>
            <p><strong>Late Fee:</strong> <span class="lease-field">${formatCurrency(leaseData.lateFee)}</span> per occurrence</p>
            
            <h3>TERMS AND CONDITIONS</h3>
            <p>1. <strong>Rent Payment:</strong> Tenant agrees to pay rent on the 1st day of each month. Rent received after the 5th of the month will incur a late fee.</p>
            <p>2. <strong>Security Deposit:</strong> The security deposit shall be held in accordance with state law and returned within 30 days of lease termination, less any deductions for damages beyond normal wear and tear.</p>
            <p>3. <strong>Maintenance:</strong> Tenant shall maintain the property in good condition and report any necessary repairs promptly.</p>
            <p>4. <strong>Utilities:</strong> Tenant is responsible for all utilities unless otherwise specified.</p>
            <p>5. <strong>Pets:</strong> No pets are allowed without prior written consent from the landlord.</p>
            
            ${leaseData.additionalTerms ? `
                <h3>ADDITIONAL TERMS</h3>
                <p>${leaseData.additionalTerms}</p>
            ` : ''}
            
            <div class="lease-signatures">
                <div class="signature-block">
                    <div class="signature-line">
                        <strong>Landlord Signature</strong><br>
                        ${currentUser.name}<br>
                        Date: _______________
                    </div>
                </div>
                <div class="signature-block">
                    <div class="signature-line">
                        <strong>Tenant Signature</strong><br>
                        ${leaseData.tenant.firstName} ${leaseData.tenant.lastName}<br>
                        Date: _______________
                    </div>
                </div>
            </div>
            
            <div class="preview-actions">
                <button class="btn-save" onclick="saveGeneratedLease('${leaseData.property.id}', '${leaseData.tenant.id}')">💾 Save Lease</button>
                <button class="btn-print" onclick="window.print()">🖨️ Print</button>
                <button class="btn-secondary" onclick="closeDocumentPreviewModal()">Close</button>
            </div>
        </div>
    `;
    
    showModal('documentPreviewModal');
}

// Save generated lease
function saveGeneratedLease(propertyId, tenantId) {
    const properties = getData('properties');
    const tenants = getData('tenants');
    
    const property = properties.find(p => p.id === propertyId);
    const tenant = tenants.find(t => t.id === tenantId);
    
    const newDocument = {
        id: generateId('DOC'),
        type: 'lease',
        name: `Lease Agreement - ${property.name} - ${tenant.firstName} ${tenant.lastName}`,
        propertyId: propertyId,
        propertyName: property.name,
        fileName: `lease_${propertyId}_${tenantId}_${Date.now()}.pdf`,
        uploadDate: new Date().toISOString().split('T')[0],
        notes: 'Generated lease agreement'
    };
    
    const documents = getData('documents');
    documents.push(newDocument);
    saveData('documents', documents);
    
    showToast('Lease agreement saved successfully');
    closeDocumentPreviewModal();
    loadLeases();
}

// Notice Generator Modal
function openNoticeModal() {
    const properties = getData('properties');
    const tenants = getData('tenants').filter(t => t.status === 'active');
    
    const propertySelect = document.getElementById('noticeProperty');
    propertySelect.innerHTML = '<option value="">Select property</option>' +
        properties.map(p => `<option value="${p.id}">${p.name}</option>`).join('');
    
    const tenantSelect = document.getElementById('noticeTenant');
    tenantSelect.innerHTML = '<option value="">Select tenant</option>' +
        tenants.map(t => `<option value="${t.id}">${t.firstName} ${t.lastName}</option>`).join('');
    
    showModal('noticeModal');
}

function closeNoticeModal() {
    hideModal('noticeModal');
    document.getElementById('noticeForm').reset();
}

// Handle notice form
document.getElementById('noticeForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const propertyId = document.getElementById('noticeProperty').value;
    const tenantId = document.getElementById('noticeTenant').value;
    
    const properties = getData('properties');
    const tenants = getData('tenants');
    
    const property = properties.find(p => p.id === propertyId);
    const tenant = tenants.find(t => t.id === tenantId);
    
    if (!property || !tenant) {
        showToast('Please select both property and tenant', 'error');
        return;
    }
    
    const noticeData = {
        type: document.getElementById('noticeType').value,
        property: property,
        tenant: tenant,
        date: document.getElementById('noticeDate').value,
        reason: document.getElementById('noticeReason').value
    };
    
    generateNoticeDocument(noticeData);
    closeNoticeModal();
});

// Generate notice document
function generateNoticeDocument(noticeData) {
    const noticeTypes = {
        eviction: 'EVICTION NOTICE',
        lease_renewal: 'LEASE RENEWAL NOTICE',
        rent_increase: 'RENT INCREASE NOTICE',
        violation: 'LEASE VIOLATION NOTICE',
        inspection: 'PROPERTY INSPECTION NOTICE'
    };
    
    const content = document.getElementById('documentPreviewContent');
    content.innerHTML = `
        <div class="notice-preview">
            <h2>${noticeTypes[noticeData.type]}</h2>
            
            <div class="notice-date">
                Date: ${formatDate(noticeData.date)}
            </div>
            
            <div class="notice-to">
                <p><strong>TO:</strong></p>
                <p>${noticeData.tenant.firstName} ${noticeData.tenant.lastName}</p>
                <p>${noticeData.property.address}</p>
            </div>
            
            <div class="notice-body">
                <p>Dear ${noticeData.tenant.firstName} ${noticeData.tenant.lastName},</p>
                
                <p>${noticeData.reason}</p>
                
                <p>If you have any questions or concerns regarding this notice, please contact us immediately.</p>
            </div>
            
            <div class="notice-footer">
                <p>Sincerely,</p>
                <p><strong>${currentUser.name}</strong></p>
                <p>Property Manager</p>
            </div>
            
            <div class="preview-actions">
                <button class="btn-save" onclick="saveGeneratedNotice('${noticeData.property.id}', '${noticeData.type}')">💾 Save Notice</button>
                <button class="btn-print" onclick="window.print()">🖨️ Print</button>
                <button class="btn-secondary" onclick="closeDocumentPreviewModal()">Close</button>
            </div>
        </div>
    `;
    
    showModal('documentPreviewModal');
}

// Save generated notice
function saveGeneratedNotice(propertyId, noticeType) {
    const properties = getData('properties');
    const property = properties.find(p => p.id === propertyId);
    
    const newDocument = {
        id: generateId('DOC'),
        type: 'notice',
        name: `${noticeType.replace('_', ' ').toUpperCase()} - ${property.name}`,
        propertyId: propertyId,
        propertyName: property.name,
        fileName: `notice_${noticeType}_${propertyId}_${Date.now()}.pdf`,
        uploadDate: new Date().toISOString().split('T')[0],
        notes: `Generated ${noticeType.replace('_', ' ')} notice`
    };
    
    const documents = getData('documents');
    documents.push(newDocument);
    saveData('documents', documents);
    
    showToast('Notice saved successfully');
    closeDocumentPreviewModal();
    loadNotices();
}

// Load initial data
loadLeases();
