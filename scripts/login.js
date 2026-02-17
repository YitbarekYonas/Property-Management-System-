// Login handling
document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const userType = document.getElementById('userType').value;
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const errorMessage = document.getElementById('errorMessage');
    
    // Find user
    const user = USERS.find(u => 
        u.username === username && 
        u.password === password && 
        u.type === userType
    );
    
    if (user) {
        // Store current user
        localStorage.setItem('currentUser', JSON.stringify(user));
        // Redirect to dashboard
        window.location.href = 'dashboard.html';
    } else {
        errorMessage.textContent = 'Invalid credentials. Please try again.';
        errorMessage.classList.add('show');
    }
});

// Clear error message when user types
document.getElementById('username').addEventListener('input', clearError);
document.getElementById('password').addEventListener('input', clearError);
document.getElementById('userType').addEventListener('change', clearError);

function clearError() {
    const errorMessage = document.getElementById('errorMessage');
    errorMessage.classList.remove('show');
}
