const user = JSON.parse(localStorage.getItem('user'));

function checkAuth() {
    // Check if we are on login page to avoid redirect loop
    if (window.location.pathname.endsWith('login.html')) return;

    if (!user) {
        window.location.href = 'login.html';
    }
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('user');
        window.location.href = 'login.html';
    }
}

// Run check
checkAuth();

// Header User Info Logic (Streak & Logout)
document.addEventListener('DOMContentLoaded', () => {
    const header = document.querySelector('header');
    if (header && user) {
        const userInfoDiv = document.createElement('div');
        userInfoDiv.style.display = 'flex';
        userInfoDiv.style.alignItems = 'center';
        userInfoDiv.style.justifyContent = 'center';
        userInfoDiv.style.gap = '1rem';
        userInfoDiv.style.marginTop = '1rem';

        const streakSpan = document.createElement('span');
        streakSpan.id = 'streakDisplay';
        streakSpan.innerHTML = `🔥 ${user.streak || 0}`;
        streakSpan.style.fontSize = '1.2rem';
        streakSpan.style.fontWeight = 'bold';
        streakSpan.style.color = '#f97316'; // Orange

        userInfoDiv.appendChild(streakSpan);
        header.appendChild(userInfoDiv);
    }
});

function updateStreakDisplay(streak) {
    const display = document.getElementById('streakDisplay');
    if (display) {
        display.innerHTML = `🔥 ${streak || 0}`;
    }
}
