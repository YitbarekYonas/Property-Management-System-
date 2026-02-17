// Check authentication
const currentUser = checkAuth();

let currentTab = 'rent';
let selectedPayment = null;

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
    if (tabName === 'rent') {
        loadRentPayments();
    } else if (tabName === 'deposits') {
        loadDeposits();
    } else if (tabName === 'utilities') {
        loadUtilities();
    } else if (tabName === 'transactions') {
        loadTransactions();
    }
}

// Calculate financial statistics
function calculateStats() {
    const rentPayments = getData('rentPayments');
    const deposits = getData('deposits');
    
    const totalCollected = rentPayments
        .filter(r => r.status === 'paid')
        .reduce((sum, r) => sum + r.amount + r.lateFee, 0);
    
    const totalOutstanding = rentPayments
        .filter(r => r.status === 'pending')
        .reduce((sum, r) => sum + r.amount, 0);
    
    const totalLate = rentPayments
        .filter(r => r.status === 'overdue')
        .reduce((sum, r) => sum + r.amount + r.lateFee, 0);
    
    const totalDeposits = deposits
        .filter(d => d.status === 'held')
        .reduce((sum, d) => sum + d.amount, 0);
    
    document.getElementById('totalCollected').textContent = formatCurrency(totalCollected);
    document.getElementById('totalOutstanding').textContent = formatCurrency(totalOutstanding);
    document.getElementById('totalLate').textContent = formatCurrency(totalLate);
    document.getElementById('totalDeposits').textContent = formatCurrency(totalDeposits);
}

// Load rent payments
function loadRentPayments() {
    const rentPayments = getData('rentPayments');
    const container = document.getElementById('rentTable');
    
    if (rentPayments.length === 0) {
        container.innerHTML = '<p class="no-data">No rent payments found</p>';
        return;
    }
    
    // Update status based on due date
    rentPayments.forEach(payment => {
        if (payment.status === 'pending' && isOverdue(payment.dueDate)) {
            payment.status = 'overdue';
            // Calculate late fee (e.g., $50 + 5% of rent)
            const daysLate = daysBetween(new Date(), new Date(payment.dueDate));
            payment.lateFee = 50 + (payment.amount * 0.05 * Math.floor(daysLate / 30));
        }
    });
    saveData('rentPayments', rentPayments);
    
    container.innerHTML = `
        <div class="table-row header">
            <div class="app-cell">Tenant</div>
            <div class="app-cell">Property</div>
            <div class="app-cell">Amount</div>
            <div class="app-cell">Due Date</div>
            <div class="app-cell">Status</div>
            <div class="app-cell">Action</div>
        </div>
        ${rentPayments.map(payment => `
            <div class="table-row">
                <div class="app-cell">${payment.tenantName}</div>
                <div class="app-cell">${payment.propertyName}</div>
                <div class="app-cell">
                    ${formatCurrency(payment.amount)}
                    ${payment.lateFee > 0 ? `<br><small style="color: #dc3545;">+ ${formatCurrency(payment.lateFee)} late fee</small>` : ''}
                </div>
                <div class="app-cell">${formatDate(payment.dueDate)}</div>
                <div class="app-cell">
                    <span class="rent-status ${payment.status}">${payment.status}</span>
                </div>
                <div class="app-cell">
                    ${payment.status !== 'paid' ? 
                        `<button class="btn-record-payment" onclick="openPaymentModal('${payment.id}')">Record Payment</button>` :
                        `<span style="color: #28a745;">✓ Paid on ${formatDate(payment.paidDate)}</span>`
                    }
                </div>
            </div>
        `).join('')}
    `;
    
    calculateStats();
}

// Open payment modal
function openPaymentModal(paymentId) {
    const rentPayments = getData('rentPayments');
    selectedPayment = rentPayments.find(p => p.id === paymentId);
    
    if (!selectedPayment) return;
    
    const totalAmount = selectedPayment.amount + (selectedPayment.lateFee || 0);
    
    document.getElementById('paymentDetails').innerHTML = `
        <div class="payment-info-row">
            <span class="payment-info-label">Tenant</span>
            <span class="payment-info-value">${selectedPayment.tenantName}</span>
        </div>
        <div class="payment-info-row">
            <span class="payment-info-label">Property</span>
            <span class="payment-info-value">${selectedPayment.propertyName}</span>
        </div>
        <div class="payment-info-row">
            <span class="payment-info-label">Rent Amount</span>
            <span class="payment-info-value">${formatCurrency(selectedPayment.amount)}</span>
        </div>
        ${selectedPayment.lateFee > 0 ? `
            <div class="payment-info-row">
                <span class="payment-info-label">Late Fee</span>
                <span class="payment-info-value">${formatCurrency(selectedPayment.lateFee)}</span>
            </div>
            <div class="late-fee-warning">
                ⚠️ This payment is ${daysBetween(new Date(), new Date(selectedPayment.dueDate))} days overdue. 
                Late fee has been automatically calculated.
            </div>
        ` : ''}
        <div class="payment-info-row" style="border-top: 2px solid #667eea; margin-top: 10px; padding-top: 10px;">
            <span class="payment-info-label"><strong>Total Amount Due</strong></span>
            <span class="payment-info-value"><strong>${formatCurrency(totalAmount)}</strong></span>
        </div>
    `;
    
    document.getElementById('paymentDate').valueAsDate = new Date();
    
    showModal('paymentModal');
}

function closePaymentModal() {
    hideModal('paymentModal');
    document.getElementById('paymentForm').reset();
    selectedPayment = null;
}

// Handle payment form
document.getElementById('paymentForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    if (!selectedPayment) return;
    
    const rentPayments = getData('rentPayments');
    const payment = rentPayments.find(p => p.id === selectedPayment.id);
    
    if (payment) {
        payment.status = 'paid';
        payment.paidDate = document.getElementById('paymentDate').value;
        payment.method = document.getElementById('paymentMethod').value;
        payment.notes = document.getElementById('paymentNotes').value;
        
        saveData('rentPayments', rentPayments);
        showToast('Payment recorded successfully');
        closePaymentModal();
        loadRentPayments();
    }
});

// Generate rent invoices
function generateRentInvoices() {
    const tenants = getData('tenants').filter(t => t.status === 'active');
    const rentPayments = getData('rentPayments');
    
    const nextMonth = new Date();
    nextMonth.setMonth(nextMonth.getMonth() + 1);
    const dueDate = new Date(nextMonth.getFullYear(), nextMonth.getMonth(), 1);
    const dueDateString = dueDate.toISOString().split('T')[0];
    
    // Check if invoices already exist for next month
    const existingInvoices = rentPayments.filter(r => r.dueDate === dueDateString);
    
    if (existingInvoices.length > 0) {
        showToast('Invoices for next month already exist', 'error');
        return;
    }
    
    tenants.forEach(tenant => {
        const newInvoice = {
            id: generateId('RENT'),
            tenantId: tenant.id,
            tenantName: `${tenant.firstName} ${tenant.lastName}`,
            propertyId: tenant.propertyId,
            propertyName: tenant.propertyName,
            amount: tenant.rentAmount,
            dueDate: dueDateString,
            paidDate: null,
            status: 'pending',
            method: null,
            lateFee: 0
        };
        
        rentPayments.push(newInvoice);
    });
    
    saveData('rentPayments', rentPayments);
    showToast(`Generated ${tenants.length} rent invoices for ${nextMonth.toLocaleString('default', { month: 'long', year: 'numeric' })}`);
    loadRentPayments();
}

// Load deposits
function loadDeposits() {
    const deposits = getData('deposits');
    const container = document.getElementById('depositsTable');
    
    if (deposits.length === 0) {
        container.innerHTML = '<p class="no-data">No security deposits found</p>';
        return;
    }
    
    container.innerHTML = `
        <div class="table-row header">
            <div class="app-cell">Tenant</div>
            <div class="app-cell">Property</div>
            <div class="app-cell">Amount</div>
            <div class="app-cell">Date Received</div>
            <div class="app-cell">Status</div>
        </div>
        ${deposits.map(deposit => `
            <div class="table-row">
                <div class="app-cell">${deposit.tenantName}</div>
                <div class="app-cell">${deposit.propertyName}</div>
                <div class="app-cell">${formatCurrency(deposit.amount)}</div>
                <div class="app-cell">${formatDate(deposit.dateReceived)}</div>
                <div class="app-cell">
                    <span class="deposit-status ${deposit.status}">${deposit.status}</span>
                </div>
            </div>
        `).join('')}
    `;
}

// Load utilities
function loadUtilities() {
    const utilities = getData('utilities');
    const container = document.getElementById('utilitiesTable');
    
    if (utilities.length === 0) {
        container.innerHTML = '<p class="no-data">No utility bills found</p>';
        return;
    }
    
    container.innerHTML = `
        <div class="table-row header">
            <div class="app-cell">Property</div>
            <div class="app-cell">Type</div>
            <div class="app-cell">Amount</div>
            <div class="app-cell">Due Date</div>
            <div class="app-cell">Split</div>
            <div class="app-cell">Status</div>
        </div>
        ${utilities.map(utility => `
            <div class="table-row">
                <div class="app-cell">${utility.propertyName}</div>
                <div class="app-cell utility-type">${utility.type}</div>
                <div class="app-cell">
                    ${formatCurrency(utility.amount)}
                    ${utility.split ? `<br><span class="split-indicator">Split among tenants</span>` : ''}
                </div>
                <div class="app-cell">${formatDate(utility.dueDate)}</div>
                <div class="app-cell">${utility.split ? 'Yes' : 'No'}</div>
                <div class="app-cell">
                    <span class="rent-status ${utility.status || 'pending'}">${utility.status || 'pending'}</span>
                </div>
            </div>
        `).join('')}
    `;
}

// Open utility modal
function openUtilityModal() {
    const properties = getData('properties');
    const select = document.getElementById('utilProperty');
    select.innerHTML = '<option value="">Select property</option>' +
        properties.map(p => `<option value="${p.id}">${p.name}</option>`).join('');
    
    showModal('utilityModal');
}

function closeUtilityModal() {
    hideModal('utilityModal');
    document.getElementById('utilityForm').reset();
}

// Handle utility form
document.getElementById('utilityForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const propertyId = document.getElementById('utilProperty').value;
    const properties = getData('properties');
    const property = properties.find(p => p.id === propertyId);
    
    const newUtility = {
        id: generateId('UTIL'),
        propertyId: propertyId,
        propertyName: property ? property.name : '',
        type: document.getElementById('utilType').value,
        amount: parseFloat(document.getElementById('utilAmount').value),
        dueDate: document.getElementById('utilDueDate').value,
        split: document.getElementById('utilSplit').checked,
        status: 'pending'
    };
    
    const utilities = getData('utilities');
    utilities.push(newUtility);
    saveData('utilities', utilities);
    
    showToast('Utility bill added successfully');
    closeUtilityModal();
    loadUtilities();
});

// Load transactions
function loadTransactions() {
    const rentPayments = getData('rentPayments');
    const deposits = getData('deposits');
    const utilities = getData('utilities');
    
    // Combine all transactions
    const transactions = [
        ...rentPayments.filter(r => r.status === 'paid').map(r => ({
            date: r.paidDate,
            type: 'rent',
            tenant: r.tenantName,
            property: r.propertyName,
            amount: r.amount + r.lateFee,
            method: r.method
        })),
        ...deposits.map(d => ({
            date: d.dateReceived,
            type: 'deposit',
            tenant: d.tenantName,
            property: d.propertyName,
            amount: d.amount,
            method: 'bank_transfer'
        }))
    ].sort((a, b) => new Date(b.date) - new Date(a.date));
    
    const container = document.getElementById('transactionsTable');
    
    if (transactions.length === 0) {
        container.innerHTML = '<p class="no-data">No transactions found</p>';
        return;
    }
    
    container.innerHTML = `
        <div class="table-row header">
            <div class="app-cell">Date</div>
            <div class="app-cell">Tenant</div>
            <div class="app-cell">Property</div>
            <div class="app-cell">Type</div>
            <div class="app-cell">Amount</div>
            <div class="app-cell">Method</div>
        </div>
        ${transactions.map(transaction => `
            <div class="table-row">
                <div class="app-cell">${formatDate(transaction.date)}</div>
                <div class="app-cell">${transaction.tenant}</div>
                <div class="app-cell">${transaction.property}</div>
                <div class="app-cell">
                    <span class="transaction-type type-${transaction.type}">${transaction.type}</span>
                </div>
                <div class="app-cell">${formatCurrency(transaction.amount)}</div>
                <div class="app-cell payment-method">${transaction.method || '-'}</div>
            </div>
        `).join('')}
    `;
    
    // Populate month filter
    populateMonthFilter(transactions);
}

function populateMonthFilter(transactions) {
    const months = new Set();
    transactions.forEach(t => {
        const date = new Date(t.date);
        const monthYear = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        months.add(monthYear);
    });
    
    const select = document.getElementById('filterMonth');
    select.innerHTML = '<option value="all">All Months</option>' +
        Array.from(months).sort().reverse().map(m => {
            const date = new Date(m + '-01');
            const label = date.toLocaleString('default', { month: 'long', year: 'numeric' });
            return `<option value="${m}">${label}</option>`;
        }).join('');
}

function filterTransactions() {
    // Implementation would filter the transactions table
    loadTransactions();
}

// Load initial data
calculateStats();
loadRentPayments();
