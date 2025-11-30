function escapeHtml(text) {
    if (text === null || text === undefined) return '';
    return String(text)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function formatTimestamp(timestamp) {
    if (!timestamp) return '';
    // If it matches SQLite default format "YYYY-MM-DD HH:MM:SS", append 'Z' to treat as UTC
    if (typeof timestamp === 'string' && /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(timestamp)) {
        return new Date(timestamp + 'Z').toLocaleString();
    }
    return new Date(timestamp).toLocaleString();
}

// Global Error Handler for debugging
window.onerror = function (message, source, lineno, colno, error) {
    console.error('JS Error: ' + message + ' at line ' + lineno);
};
