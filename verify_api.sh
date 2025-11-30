
# Register/Login
echo "Registering/Logging in..."
curl -X POST http://localhost:3000/api/register -H "Content-Type: application/json" -d '{"email": "test@example.com", "password": "password"}'
# Assuming user ID 1 for simplicity if fresh db, or we parse it.
# Let's try to login to get the user object
echo "\nLogging in..."
LOGIN_RES=$(curl -s -X POST http://localhost:3000/api/login -H "Content-Type: application/json" -d '{"email": "test@example.com", "password": "password"}')
USER_ID=$(echo $LOGIN_RES | grep -o '"id":[0-9]*' | cut -d':' -f2)
echo "User ID: $USER_ID"

if [ -z "$USER_ID" ]; then
    echo "Login failed"
    exit 1
fi

# Update Profile to set a name
echo "\nUpdating Profile..."
curl -X PUT http://localhost:3000/api/me -H "Content-Type: application/json" -d "{\"userId\": $USER_ID, \"full_name\": \"Test User\"}"

# Create Topic
echo "\nCreating Topic..."
TOPIC_RES=$(curl -s -X POST http://localhost:3000/api/topics -H "Content-Type: application/json" -d "{\"name\": \"API Test Topic\", \"description\": \"Testing\", \"userId\": $USER_ID}")
TOPIC_ID=$(echo $TOPIC_RES | grep -o '"topicId":[0-9]*' | cut -d':' -f2)
echo "Topic ID: $TOPIC_ID"

# Create Post in Topic
echo "\nCreating Post..."
POST_RES=$(curl -s -X POST http://localhost:3000/api/posts -H "Content-Type: application/json" -d "{\"content\": \"Test Post Content\", \"userId\": $USER_ID, \"topicId\": $TOPIC_ID}")
POST_ID=$(echo $POST_RES | grep -o '"id":[0-9]*' | head -1 | cut -d':' -f2)
echo "Post ID: $POST_ID"

# Get Posts and check for topic name
echo "\nGetting Posts..."
curl -s "http://localhost:3000/api/posts?userId=$USER_ID" | grep "API Test Topic" && echo "Topic Name Verification Passed" || echo "Topic Name Verification Failed"

# Reply to Post
echo "\nReplying..."
curl -X POST "http://localhost:3000/api/posts/$POST_ID/replies" -H "Content-Type: application/json" -d "{\"content\": \"Test Reply\", \"userId\": $USER_ID}"

# Get Replies and check for author name
echo "\nGetting Replies..."
curl -s "http://localhost:3000/api/posts/$POST_ID/replies" | grep "Test User" && echo "Reply Author Name Verification Passed" || echo "Reply Author Name Verification Failed"
