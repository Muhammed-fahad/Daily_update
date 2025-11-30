const conversationsList = document.getElementById('conversationsList');
const chatView = document.getElementById('chatView');
const messagesContainer = document.getElementById('messagesContainer');
const messageInput = document.getElementById('messageInput');
const sendMessageBtn = document.getElementById('sendMessageBtn');
const backToConversations = document.getElementById('backToConversations');
const chatUserName = document.getElementById('chatUserName');

let activeChatUserId = null;
let chatPollingInterval = null;

// Check URL params for direct chat
const urlParams = new URLSearchParams(window.location.search);
const directChatUserId = urlParams.get('userId');
const directChatUserName = urlParams.get('userName');

if (conversationsList) {
    loadConversations();

    if (directChatUserId) {
        openChat(directChatUserId, directChatUserName);
        // Clean URL
        window.history.replaceState({}, document.title, "chat.html");
    }
}

async function loadConversations() {
    if (!conversationsList) return;
    try {
        const response = await fetch(`/api/conversations?userId=${user.id}`);
        const data = await response.json();
        if (data.message === 'success') {
            if (data.data.length === 0) {
                conversationsList.innerHTML = '<p class="empty-state">No conversations yet. Search for users to start chatting!</p>';
            } else {
                conversationsList.innerHTML = data.data.map(c => `
                    <div class="conversation-item" onclick="openChat(${c.user_id}, '${escapeHtml(c.full_name || c.email.split('@')[0])}')">
                        <img src="${c.profile_photo || 'https://via.placeholder.com/50'}" alt="Profile">
                        <div class="conversation-info">
                            <h3>${escapeHtml(c.full_name || c.email.split('@')[0])}</h3>
                            <p>${escapeHtml(c.last_message)}</p>
                        </div>
                        <span style="font-size: 0.75rem; color: var(--text-secondary);">${formatTimestamp(c.last_message_time)}</span>
                    </div>
                `).join('');
            }
        }
    } catch (error) {
        console.error('Error loading conversations:', error);
    }
}

function openChat(userId, userName) {
    activeChatUserId = parseInt(userId); // Ensure integer
    chatUserName.textContent = userName;
    chatView.style.display = 'flex';
    document.getElementById('bottomNav').style.display = 'none'; // Hide nav in chat view

    loadMessages();
    // Poll for new messages
    if (chatPollingInterval) clearInterval(chatPollingInterval);
    chatPollingInterval = setInterval(loadMessages, 3000);
}

if (backToConversations) {
    backToConversations.addEventListener('click', () => {
        chatView.style.display = 'none';
        document.getElementById('bottomNav').style.display = 'flex';
        activeChatUserId = null;
        if (chatPollingInterval) clearInterval(chatPollingInterval);
    });
}

async function loadMessages() {
    if (!activeChatUserId) return;
    try {
        const response = await fetch(`/api/messages/${activeChatUserId}?userId=${user.id}`);
        const data = await response.json();
        if (data.message === 'success') {
            messagesContainer.innerHTML = data.data.map(msg => {
                const isMe = msg.sender_id == user.id;
                return `
                    <div class="message-bubble ${isMe ? 'sent' : 'received'}">
                        ${escapeHtml(msg.content)}
                        <span class="message-time">${formatTimestamp(msg.timestamp)}</span>
                    </div>
                `;
            }).join('');
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
        }
    } catch (error) {
        console.error('Error loading messages:', error);
    }
}

if (sendMessageBtn) {
    sendMessageBtn.addEventListener('click', sendMessage);
}

if (messageInput) {
    messageInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendMessage();
    });
}

async function sendMessage() {
    const content = messageInput.value.trim();
    if (!content || !activeChatUserId) return;

    // Optimistic UI
    const tempMsg = document.createElement('div');
    tempMsg.className = 'message-bubble sent';
    tempMsg.innerHTML = `${escapeHtml(content)} <span class="message-time">Just now</span>`;
    messagesContainer.appendChild(tempMsg);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
    messageInput.value = '';

    try {
        const response = await fetch('/api/messages', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ senderId: user.id, receiverId: activeChatUserId, content })
        });
        if (!response.ok) throw new Error('Failed to send');
        loadMessages(); // Refresh to get server timestamp
    } catch (error) {
        console.error('Error sending message:', error);
        tempMsg.style.opacity = '0.5';
        alert('Failed to send message');
    }
}
