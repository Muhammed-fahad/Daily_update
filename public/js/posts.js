const postsContainer = document.getElementById('postsContainer');
const postContent = document.getElementById('postContent');
const postBtn = document.getElementById('postBtn');

async function fetchPosts(authorId = null) {
    try {
        let url = '/api/posts';
        const params = new URLSearchParams();

        if (user && user.id) {
            params.append('currentUserId', user.id); // For like status
        }

        if (authorId) {
            params.append('userId', authorId); // Filter by author
        }

        // currentTopicId is global from topics.js. We need to handle this dependency.
        if (typeof currentTopicId !== 'undefined' && currentTopicId) {
            params.append('topicId', currentTopicId);
        }

        if (params.toString()) {
            url += `?${params.toString()}`;
        }

        const response = await fetch(url, { cache: 'no-store' });
        const data = await response.json();
        if (data.message === 'success') {
            renderPosts(data.data);
        }
    } catch (error) {
        console.error('Error fetching posts:', error);
    }
}

function createPostElement(post) {
    const postElement = document.createElement('div');
    postElement.className = 'post-card';

    const date = formatTimestamp(post.timestamp);
    const authorName = post.author_name || (post.author_email ? post.author_email.split('@')[0] : 'Unknown');
    const streak = post.author_streak || 0;

    postElement.innerHTML = `
        ${post.image_url ? `<img src="${post.image_url}" class="post-image" alt="Post Image">` : ''}
        <div class="post-content" id="content-${post.id}">${escapeHtml(post.content)}</div>
        <div class="post-meta">
            <span class="post-author">${escapeHtml(authorName)} <span style="color: #f97316; margin-left: 0.5rem;">🔥 ${streak}</span></span>
            <span>${post.topic_name ? `<span class="topic-tag">${escapeHtml(post.topic_name)}</span> • ` : 'General • '}${date}</span>
        </div>
        <div class="post-actions">
            <button class="action-btn" onclick="toggleLike(${post.id})" title="Like">
                <svg viewBox="0 0 24 24" fill="${post.user_liked ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                </svg>
                <span>${post.like_count || 0}</span>
            </button>
            <button class="action-btn" onclick="toggleReplySection(${post.id})" title="Reply">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
                </svg>
                <span>${post.reply_count || 0}</span>
            </button>
            ${post.user_id === user.id ? `
            <button class="action-btn" onclick="editPost(${post.id})" title="Edit">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                </svg>
            </button>
            <button class="action-btn" onclick="deletePost(${post.id})" title="Delete" style="color: #ef4444;">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M3 6h18"></path>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                </svg>
            </button>` : ''}
        </div>
        <div id="replies-${post.id}" class="replies-section" style="display: none;">
            <div id="replies-list-${post.id}"></div>
            <div class="reply-input">
                <input type="text" id="reply-input-${post.id}" placeholder="Write a reply...">
                <button onclick="postReply(${post.id})">Reply</button>
            </div>
        </div>
    `;
    return postElement;
}

function renderPosts(posts) {
    if (!postsContainer) return;
    postsContainer.innerHTML = '';
    posts.forEach(post => {
        const postElement = createPostElement(post);
        postsContainer.appendChild(postElement);
    });
}

async function toggleLike(postId) {
    const btn = document.querySelector(`button[onclick="toggleLike(${postId})"]`);
    const svg = btn.querySelector('svg');
    const countSpan = btn.querySelector('span');
    const currentCount = parseInt(countSpan.textContent);
    const isLiked = svg.getAttribute('fill') === 'currentColor';

    svg.setAttribute('fill', isLiked ? 'none' : 'currentColor');
    countSpan.textContent = isLiked ? currentCount - 1 : currentCount + 1;

    try {
        const response = await fetch(`/api/posts/${postId}/like`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: user.id })
        });
        if (!response.ok) throw new Error('Failed to like');
    } catch (error) {
        console.error('Error liking post:', error);
        svg.setAttribute('fill', isLiked ? 'currentColor' : 'none');
        countSpan.textContent = currentCount;
    }
}

async function toggleReplySection(postId) {
    const section = document.getElementById(`replies-${postId}`);
    if (section.style.display === 'none') {
        section.style.display = 'block';
        loadReplies(postId);
    } else {
        section.style.display = 'none';
    }
}

async function loadReplies(postId) {
    const container = document.getElementById(`replies-list-${postId}`);
    try {
        const response = await fetch(`/api/posts/${postId}/replies`);
        const data = await response.json();
        if (data.message === 'success') {
            container.innerHTML = data.data.map(reply => `
                <div class="reply">
                    <strong>${escapeHtml(reply.author_name || reply.author_email.split('@')[0])}</strong>: ${escapeHtml(reply.content)}
                </div>
            `).join('');
        }
    } catch (error) {
        console.error('Error loading replies:', error);
    }
}

async function postReply(postId) {
    const input = document.getElementById(`reply-input-${postId}`);
    const content = input.value.trim();
    if (!content) return;

    const container = document.getElementById(`replies-list-${postId}`);
    const replyBtn = document.querySelector(`button[onclick="toggleReplySection(${postId})"] span`);

    const tempReply = document.createElement('div');
    tempReply.className = 'message-bubble sent';
    const authorName = user.full_name || user.email.split('@')[0];
    tempReply.innerHTML = `<strong>${escapeHtml(authorName)}</strong>: ${escapeHtml(content)}`;
    container.appendChild(tempReply);

    const currentCount = parseInt(replyBtn.textContent);
    replyBtn.textContent = currentCount + 1;

    input.value = '';

    try {
        const response = await fetch(`/api/posts/${postId}/replies`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ content, userId: user.id })
        });
        if (!response.ok) throw new Error('Failed to reply');
        loadReplies(postId);
    } catch (error) {
        console.error('Error posting reply:', error);
        container.removeChild(tempReply);
        replyBtn.textContent = currentCount;
        alert('Failed to post reply');
    }
}

async function editPost(postId) {
    const contentDiv = document.getElementById(`content-${postId}`);
    const currentContent = contentDiv.innerText;
    const newContent = prompt("Edit your post:", currentContent);

    if (newContent !== null && newContent !== currentContent) {
        contentDiv.innerText = newContent;

        try {
            const response = await fetch(`/api/posts/${postId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ content: newContent, userId: user.id })
            });
            if (!response.ok) throw new Error('Failed to edit');
        } catch (error) {
            console.error('Error editing post:', error);
            contentDiv.innerText = currentContent;
            alert('Failed to edit post');
        }
    }
}

async function deletePost(postId) {
    if (!confirm('Are you sure you want to delete this post?')) return;

    const btn = document.querySelector(`button[onclick="deletePost(${postId})"]`);
    const postCard = btn.closest('.post-card');
    postCard.style.opacity = '0.5';

    try {
        const response = await fetch(`/api/posts/${postId}?userId=${user.id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            postCard.remove();
        } else {
            throw new Error('Failed to delete');
        }
    } catch (error) {
        console.error('Error deleting post:', error);
        postCard.style.opacity = '1';
        alert('Failed to delete post');
    }
}

if (postBtn) {
    const postImageInput = document.getElementById('postImage');
    const fileNameSpan = document.getElementById('fileName');

    if (postImageInput) {
        postImageInput.addEventListener('change', () => {
            if (postImageInput.files.length > 0) {
                fileNameSpan.textContent = postImageInput.files[0].name;
            } else {
                fileNameSpan.textContent = '';
            }
        });
    }

    postBtn.addEventListener('click', async () => {
        const content = postContent.value.trim();
        const topicId = (typeof currentTopicId !== 'undefined') ? currentTopicId : null;
        const imageFile = postImageInput ? postImageInput.files[0] : null;

        if (!content && !imageFile) return;

        try {
            const formData = new FormData();
            if (content) formData.append('content', content);
            formData.append('userId', user.id);
            if (topicId) formData.append('topicId', topicId);
            if (imageFile) formData.append('image', imageFile);

            const response = await fetch('/api/posts', {
                method: 'POST',
                body: formData
            });

            const data = await response.json();
            if (data.message === 'success') {
                postContent.value = '';
                if (postImageInput) postImageInput.value = '';
                if (fileNameSpan) fileNameSpan.textContent = '';

                const newPost = data.data;
                newPost.user_id = user.id;
                newPost.author_streak = data.streak;

                const postElement = createPostElement(newPost);
                postsContainer.prepend(postElement);

                if (data.streak !== undefined && typeof updateStreakDisplay === 'function') {
                    updateStreakDisplay(data.streak);
                }
            }
        } catch (error) {
            console.error('Error creating post:', error);
        }
    });
}
