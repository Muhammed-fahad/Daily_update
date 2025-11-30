const http = require('http');

function request(options, data) {
    return new Promise((resolve, reject) => {
        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => body += chunk);
            res.on('end', () => {
                try {
                    resolve(JSON.parse(body));
                } catch (e) {
                    resolve(body);
                }
            });
        });
        req.on('error', reject);
        if (data) {
            req.write(JSON.stringify(data));
        }
        req.end();
    });
}

async function run() {
    try {
        // 1. Register User A
        const emailA = 'userA_' + Date.now() + '@test.com';
        const userA = await request({
            hostname: 'localhost',
            port: 3000,
            path: '/api/register',
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        }, { email: emailA, password: 'password' });
        console.log('User A Registered:', userA);

        // 2. Register User B
        const emailB = 'userB_' + Date.now() + '@test.com';
        const userB = await request({
            hostname: 'localhost',
            port: 3000,
            path: '/api/register',
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        }, { email: emailB, password: 'password' });
        console.log('User B Registered:', userB);

        const idA = userA.userId;
        const idB = userB.userId;

        // 3. User A sends message to User B
        const msgContent = 'Hello from A to B';
        const sendRes = await request({
            hostname: 'localhost',
            port: 3000,
            path: '/api/messages',
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        }, { senderId: idA, receiverId: idB, content: msgContent });
        console.log('Message Sent:', sendRes);

        // 4. User A fetches messages with User B
        const messages = await request({
            hostname: 'localhost',
            port: 3000,
            path: `/api/messages/${idB}?userId=${idA}`,
            method: 'GET'
        });
        console.log('Messages fetched by A:', messages);

        if (messages.data && messages.data.length > 0 && messages.data[0].content === msgContent) {
            console.log('SUCCESS: Message found.');
        } else {
            console.log('FAILURE: Message NOT found.');
        }

        // 5. User A fetches conversations
        const conversations = await request({
            hostname: 'localhost',
            port: 3000,
            path: `/api/conversations?userId=${idA}`,
            method: 'GET'
        });
        console.log('Conversations fetched by A:', conversations);

    } catch (err) {
        console.error('Error:', err);
    }
}

run();
