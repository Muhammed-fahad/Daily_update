const userSearchInput = document.getElementById('userSearchInput');
const searchResults = document.getElementById('searchResults');

if (userSearchInput) {
    let debounceTimer;
    userSearchInput.addEventListener('input', () => {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(async () => {
            const query = userSearchInput.value.trim();
            if (!query) {
                searchResults.innerHTML = '<p class="empty-state">Type to search for users...</p>';
                return;
            }

            try {
                const response = await fetch(`/api/users/search?q=${encodeURIComponent(query)}&userId=${user.id}`);
                const data = await response.json();
                if (data.message === 'success') {
                    if (data.data.length === 0) {
                        searchResults.innerHTML = '<p class="empty-state">No users found.</p>';
                    } else {
                        searchResults.innerHTML = data.data.map(u => `
                            <div class="user-card">
                                <img src="${u.profile_photo || 'https://via.placeholder.com/40'}" alt="Profile">
                                <div class="user-card-info">
                                    <h3>${escapeHtml(u.full_name || u.email.split('@')[0])}</h3>
                                    <p>${escapeHtml(u.email)}</p>
                                </div>
                                <div style="display: flex; gap: 0.5rem;">
                                    <button class="secondary-btn" onclick="viewProfile(${u.id})">
                                        Profile
                                    </button>
                                    <button class="secondary-btn" onclick="startChat(${u.id}, '${escapeHtml(u.full_name || u.email.split('@')[0])}')">
                                        Chat
                                    </button>
                                </div>
                            </div>
                        `).join('');
                    }
                }
            } catch (error) {
                console.error('Search error:', error);
            }
        }, 300);
    });
}

function viewProfile(userId) {
    window.location.href = `profile.html?userId=${userId}`;
}

function startChat(userId, userName) {
    window.location.href = `chat.html?userId=${userId}&userName=${encodeURIComponent(userName)}`;
}
