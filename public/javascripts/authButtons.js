document.addEventListener('DOMContentLoaded', function() {
    async function checkLoginStatus() {
        try {
            const res = await fetch('/users/myIdentity');
            const data = await res.json();
            
            if (data.status === 'loggedin') {
                document.getElementById("username-display").style.display = "inline"; 
                document.getElementById("username-text").textContent = data.userInfo.username; 
                document.getElementById("login-btn").style.display = "none";
                document.getElementById("logout-btn").style.display = "block";
            } else {
                document.getElementById("username-display").style.display = "none";
                // document.getElementById("username-text").textContent = "";
                document.getElementById("login-btn").style.display = "block";
                document.getElementById("logout-btn").style.display = "none";
            }
        } catch (error) {
            console.error('Error checking login status:', error);
        }
    }

    // Login button handler
    document.getElementById('login-btn').addEventListener('click', () => {
        window.location.href = '/signin';
    });
  
    // Logout button handler
    document.getElementById('logout-btn').addEventListener('click', () => {
        window.location.href = '/signout';
    });
  
    // Check login status when page loads
    checkLoginStatus();
});

