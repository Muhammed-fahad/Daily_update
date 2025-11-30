const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const authBtn = document.getElementById('authBtn');
const toggleAuth = document.getElementById('toggleAuth');
const errorMsg = document.getElementById('errorMsg');
const headerTitle = document.querySelector('.login-header h1');
const headerDesc = document.querySelector('.login-header p');

let isLogin = true;

if (toggleAuth) {
    toggleAuth.addEventListener('click', () => {
        isLogin = !isLogin;
        if (isLogin) {
            headerDesc.textContent = 'Welcome back! Please login to your account.';
            authBtn.textContent = 'Sign In';
            toggleAuth.innerHTML = 'Don\'t have an account? <span class="link">Sign up</span>';
        } else {
            headerDesc.textContent = 'Create an account to start sharing.';
            authBtn.textContent = 'Create Account';
            toggleAuth.innerHTML = 'Already have an account? <span class="link">Sign in</span>';
        }
        errorMsg.style.display = 'none';
    });
}

if (authBtn) {
    authBtn.addEventListener('click', async () => {
        const email = emailInput.value.trim();
        const password = passwordInput.value.trim();

        if (!email || !password) {
            showError('Please fill in all fields');
            return;
        }

        const endpoint = isLogin ? '/api/login' : '/api/register';

        try {
            authBtn.disabled = true;
            authBtn.textContent = 'Processing...';

            const response = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (response.ok) {
                if (isLogin) {
                    localStorage.setItem('user', JSON.stringify(data.user));
                    window.location.href = 'index.html';
                } else {
                    isLogin = true;
                    headerDesc.textContent = 'Welcome back! Please login to your account.';
                    authBtn.textContent = 'Sign In';
                    toggleAuth.innerHTML = 'Don\'t have an account? <span class="link">Sign up</span>';
                    showError('Registration successful! Please login.', '#10b981');
                }
            } else {
                showError(data.error || 'Authentication failed');
            }
        } catch (error) {
            showError('Network error. Please try again.');
        } finally {
            if (!isLogin || authBtn.textContent === 'Processing...') {
                authBtn.disabled = false;
                authBtn.textContent = isLogin ? 'Sign In' : 'Create Account';
            }
        }
    });
}

function showError(msg, color = '#ef4444') {
    errorMsg.textContent = msg;
    errorMsg.style.color = color;
    errorMsg.style.display = 'block';
    errorMsg.style.backgroundColor = color === '#ef4444' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)';
}
