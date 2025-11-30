// Fetch latest user info (streak & profile data)
async function fetchUserInfo(targetUserId = null) {
    const idToFetch = targetUserId || user.id;
    const isMe = (!targetUserId || targetUserId == user.id);

    try {
        const response = await fetch(`/api/me?userId=${idToFetch}`);
        const data = await response.json();
        if (data.message === 'success') {
            const u = data.user;

            // Only update header streak if it's me
            if (isMe && typeof updateStreakDisplay === 'function') {
                updateStreakDisplay(u.streak);
            }

            // Update Profile Page UI if elements exist
            if (document.getElementById('profileName')) {
                document.getElementById('profileName').textContent = u.full_name || u.email.split('@')[0];
                document.getElementById('profileEmail').textContent = u.email;
                document.getElementById('profileStreak').textContent = `🔥 ${u.streak || 0} Streak`;
                document.getElementById('displayAge').textContent = u.age || '-';
                document.getElementById('displayPhone').textContent = u.phone || '-';
                document.getElementById('displayLocation').textContent = (u.district && u.state && u.country) ? `${u.district}, ${u.state}, ${u.country}` : '-';
                if (u.profile_photo) {
                    document.getElementById('profilePhoto').src = u.profile_photo;
                }

                // Handle Edit/Logout buttons visibility
                const editBtn = document.getElementById('editProfileBtn');
                const logoutBtn = document.getElementById('logoutBtn');

                if (editBtn) editBtn.style.display = isMe ? 'block' : 'none';
                if (logoutBtn) logoutBtn.style.display = isMe ? 'flex' : 'none';

                // Populate Edit Form only if it's me
                if (isMe) {
                    if (document.getElementById('editName')) document.getElementById('editName').value = u.full_name || '';
                    if (document.getElementById('editAge')) document.getElementById('editAge').value = u.age || '';
                    if (document.getElementById('editPhone')) document.getElementById('editPhone').value = u.phone || '';
                    if (document.getElementById('editCountry')) document.getElementById('editCountry').value = u.country || '';
                    if (document.getElementById('editState')) document.getElementById('editState').value = u.state || '';
                    if (document.getElementById('editDistrict')) document.getElementById('editDistrict').value = u.district || '';
                    if (document.getElementById('editPhotoUrl')) document.getElementById('editPhotoUrl').value = u.profile_photo || '';
                }
            }
        }
    } catch (error) {
        console.error('Error fetching user info:', error);
    }
}

// Data for Autocomplete
const countries = {
    "India": ["Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal", "Andaman and Nicobar Islands", "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry"],
    "USA": ["Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Connecticut", "Delaware", "Florida", "Georgia", "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa", "Kansas", "Kentucky", "Louisiana", "Maine", "Maryland", "Massachusetts", "Michigan", "Minnesota", "Mississippi", "Missouri", "Montana", "Nebraska", "Nevada", "New Hampshire", "New Jersey", "New Mexico", "New York", "North Carolina", "North Dakota", "Ohio", "Oklahoma", "Oregon", "Pennsylvania", "Rhode Island", "South Carolina", "South Dakota", "Tennessee", "Texas", "Utah", "Vermont", "Virginia", "Washington", "West Virginia", "Wisconsin", "Wyoming"],
    "UK": ["England", "Scotland", "Wales", "Northern Ireland"],
    "Canada": ["Alberta", "British Columbia", "Manitoba", "New Brunswick", "Newfoundland and Labrador", "Nova Scotia", "Ontario", "Prince Edward Island", "Quebec", "Saskatchewan"],
    "Australia": ["New South Wales", "Victoria", "Queensland", "Western Australia", "South Australia", "Tasmania"],
    "Germany": ["Baden-Württemberg", "Bavaria", "Berlin", "Brandenburg", "Bremen", "Hamburg", "Hesse", "Lower Saxony", "Mecklenburg-Vorpommern", "North Rhine-Westphalia", "Rhineland-Palatinate", "Saarland", "Saxony", "Saxony-Anhalt", "Schleswig-Holstein", "Thuringia"],
    "France": ["Auvergne-Rhône-Alpes", "Bourgogne-Franche-Comté", "Brittany", "Centre-Val de Loire", "Corsica", "Grand Est", "Hauts-de-France", "Île-de-France", "Normandy", "Nouvelle-Aquitaine", "Occitanie", "Pays de la Loire", "Provence-Alpes-Côte d'Azur"],
    "Japan": ["Hokkaido", "Tohoku", "Kanto", "Chubu", "Kansai", "Chugoku", "Shikoku", "Kyushu"],
    "China": ["Anhui", "Fujian", "Gansu", "Guangdong", "Guizhou", "Hainan", "Hebei", "Heilongjiang", "Henan", "Hubei", "Hunan", "Jiangsu", "Jiangxi", "Jilin", "Liaoning", "Qinghai", "Shaanxi", "Shandong", "Shanxi", "Sichuan", "Yunnan", "Zhejiang"],
    "Brazil": ["Acre", "Alagoas", "Amapá", "Amazonas", "Bahia", "Ceará", "Espírito Santo", "Goiás", "Maranhão", "Mato Grosso", "Mato Grosso do Sul", "Minas Gerais", "Pará", "Paraíba", "Paraná", "Pernambuco", "Piauí", "Rio de Janeiro", "Rio Grande do Norte", "Rio Grande do Sul", "Rondônia", "Roraima", "Santa Catarina", "São Paulo", "Sergipe", "Tocantins"]
};

// Autocomplete Logic
const countryInput = document.getElementById('editCountry');
const stateInput = document.getElementById('editState');
const countryList = document.getElementById('countryList');
const stateList = document.getElementById('stateList');

if (countryInput) {
    countryInput.addEventListener('input', () => {
        const val = countryInput.value.toLowerCase();
        countryList.innerHTML = '';
        Object.keys(countries).forEach(country => {
            if (country.toLowerCase().startsWith(val)) {
                const option = document.createElement('option');
                option.value = country;
                countryList.appendChild(option);
            }
        });

        // Clear state if country changes
        stateInput.value = '';
        stateList.innerHTML = '';
    });

    // Populate initial list
    Object.keys(countries).forEach(country => {
        const option = document.createElement('option');
        option.value = country;
        countryList.appendChild(option);
    });
}

if (stateInput) {
    stateInput.addEventListener('focus', () => {
        const country = countryInput.value;
        stateList.innerHTML = '';
        if (countries[country]) {
            countries[country].forEach(state => {
                const option = document.createElement('option');
                option.value = state;
                stateList.appendChild(option);
            });
        }
    });

    stateInput.addEventListener('input', () => {
        const country = countryInput.value;
        const val = stateInput.value.toLowerCase();
        stateList.innerHTML = '';
        if (countries[country]) {
            countries[country].forEach(state => {
                if (state.toLowerCase().startsWith(val)) {
                    const option = document.createElement('option');
                    option.value = state;
                    stateList.appendChild(option);
                }
            });
        }
    });
}

// Profile Modal Logic
const editProfileBtn = document.getElementById('editProfileBtn');
const editProfileModal = document.getElementById('editProfileModal');
const closeModal = document.querySelector('.close-modal');
const editProfileForm = document.getElementById('editProfileForm');

if (editProfileBtn) {
    editProfileBtn.addEventListener('click', () => {
        editProfileModal.style.display = 'flex';
        document.body.style.overflow = 'hidden'; // prevent background scroll
    });
}

if (closeModal) {
    closeModal.addEventListener('click', () => {
        editProfileModal.style.display = 'none';
        document.body.style.overflow = 'auto'; // restore scroll
    });
}

window.onclick = (event) => {
    if (event.target == editProfileModal) {
        editProfileModal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
};


if (editProfileForm) {
    editProfileForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const formData = new FormData();
        formData.append('userId', user.id);
        formData.append('full_name', document.getElementById('editName').value);
        formData.append('age', document.getElementById('editAge').value);
        formData.append('phone', document.getElementById('editPhone').value);
        formData.append('country', document.getElementById('editCountry').value);
        formData.append('state', document.getElementById('editState').value);
        formData.append('district', document.getElementById('editDistrict').value);
        formData.append('profile_photo_url', document.getElementById('editPhotoUrl').value);

        const fileInput = document.getElementById('editPhotoFile');
        if (fileInput.files[0]) {
            formData.append('profile_photo', fileInput.files[0]);
        }

        try {
            const response = await fetch('/api/me', {
                method: 'PUT',
                body: formData // No Content-Type header needed, fetch adds it with boundary
            });

            if (response.ok) {
                editProfileModal.style.display = 'none';
                fetchUserInfo(); // Refresh display
            } else {
                alert('Failed to update profile');
            }
        } catch (error) {
            console.error('Error updating profile:', error);
        }
    });
}

// Logout Logic (Profile Page)
const logoutBtnProfile = document.getElementById('logoutBtn');
if (logoutBtnProfile) {
    logoutBtnProfile.addEventListener('click', () => {
        if (typeof logout === 'function') {
            logout();
        } else if (confirm('Are you sure you want to logout?')) {
            localStorage.removeItem('user');
            window.location.href = 'login.html';
        }
    });
}

// Initial Load
if (document.getElementById('profileDetails')) {
    const urlParams = new URLSearchParams(window.location.search);
    const targetUserId = urlParams.get('userId');

    fetchUserInfo(targetUserId);

    // Fetch posts for this user
    if (typeof fetchPosts === 'function') {
        fetchPosts(targetUserId || user.id);
    }
}
