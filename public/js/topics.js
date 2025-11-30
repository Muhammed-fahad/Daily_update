window.currentTopicId = null;
const topicsList = document.getElementById('topicsList');
const createTopicBtn = document.getElementById('createTopicBtn');
const createTopicModal = document.getElementById('createTopicModal');
const closeTopicModal = document.getElementById('closeTopicModal');
const submitTopicBtn = document.getElementById('submitTopicBtn');
const newTopicName = document.getElementById('newTopicName');
const newTopicDesc = document.getElementById('newTopicDesc');

async function fetchTopics() {
    try {
        const response = await fetch(`/api/topics?userId=${user.id}`);
        const data = await response.json();
        if (data.message === 'success') {
            renderTopics(data.data);
        }
    } catch (error) {
        console.error('Error fetching topics:', error);
    }
}

function renderTopics(topics) {
    if (!topicsList) return;
    topicsList.innerHTML = `
        <div class="topic-chip ${window.currentTopicId === null ? 'active' : ''}" onclick="filterByTopic(null)">
            All
        </div>
    ` + topics.map(topic => `
        <div class="topic-chip ${window.currentTopicId === topic.id ? 'active' : ''}" onclick="filterByTopic(${topic.id})">
            ${escapeHtml(topic.name)}
        </div>
    `).join('');
}

function filterByTopic(topicId) {
    window.currentTopicId = topicId;
    fetchTopics(); // Re-render chips to update active state
    if (typeof fetchPosts === 'function') {
        fetchPosts();
    }
}

// Create Topic Events
if (createTopicBtn) {
    createTopicBtn.addEventListener('click', () => {
        createTopicModal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    });
}

if (closeTopicModal) {
    closeTopicModal.addEventListener('click', () => {
        createTopicModal.style.display = 'none';
        document.body.style.overflow = 'auto';
    });
}

if (submitTopicBtn) {
    submitTopicBtn.addEventListener('click', async () => {
        const name = newTopicName.value.trim();
        const description = newTopicDesc.value.trim();

        if (!name) return alert('Topic name is required');

        try {
            if (!user || !user.id) {
                alert('You must be logged in to create a topic.');
                return;
            }

            const response = await fetch('/api/topics', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, description, userId: user.id })
            });

            const data = await response.json();
            if (data.message === 'success') {
                createTopicModal.style.display = 'none';
                document.body.style.overflow = 'auto';
                newTopicName.value = '';
                newTopicDesc.value = '';
                fetchTopics();
            } else {
                alert(data.error || 'Failed to create topic');
            }
        } catch (error) {
            console.error('Error creating topic:', error);
        }
    });
}
