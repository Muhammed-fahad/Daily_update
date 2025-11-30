
# Register 2 users
echo "Registering Users..."
curl -s -X POST http://localhost:3000/api/register -H "Content-Type: application/json" -d '{"email": "user1@example.com", "password": "password"}'
curl -s -X POST http://localhost:3000/api/register -H "Content-Type: application/json" -d '{"email": "user2@example.com", "password": "password"}'

# Login User 1
echo "\nLogging in User 1..."
LOGIN_RES1=$(curl -s -X POST http://localhost:3000/api/login -H "Content-Type: application/json" -d '{"email": "user1@example.com", "password": "password"}')
USER1_ID=$(echo $LOGIN_RES1 | grep -o '"id":[0-9]*' | cut -d':' -f2)
echo "User 1 ID: $USER1_ID"

# Login User 2
echo "\nLogging in User 2..."
LOGIN_RES2=$(curl -s -X POST http://localhost:3000/api/login -H "Content-Type: application/json" -d '{"email": "user2@example.com", "password": "password"}')
USER2_ID=$(echo $LOGIN_RES2 | grep -o '"id":[0-9]*' | cut -d':' -f2)
echo "User 2 ID: $USER2_ID"

# Update Names
curl -s -X PUT http://localhost:3000/api/me -H "Content-Type: application/json" -d "{\"userId\": $USER1_ID, \"full_name\": \"User One\"}"
curl -s -X PUT http://localhost:3000/api/me -H "Content-Type: application/json" -d "{\"userId\": $USER2_ID, \"full_name\": \"User Two\"}"

# Search User 2 as User 1
echo "\nSearching for User Two..."
SEARCH_RES=$(curl -s "http://localhost:3000/api/users/search?q=User%20Two&userId=$USER1_ID")
echo $SEARCH_RES | grep "User Two" && echo "Search Verification Passed" || echo "Search Verification Failed"

# Send Message from User 1 to User 2
echo "\nSending Message..."
MSG_RES=$(curl -s -X POST http://localhost:3000/api/messages -H "Content-Type: application/json" -d "{\"senderId\": $USER1_ID, \"receiverId\": $USER2_ID, \"content\": \"Hello User Two\"}")
echo $MSG_RES

# Get Messages as User 2
echo "\nGetting Messages..."
GET_MSG_RES=$(curl -s "http://localhost:3000/api/messages/$USER1_ID?userId=$USER2_ID")
echo $GET_MSG_RES | grep "Hello User Two" && echo "Message Verification Passed" || echo "Message Verification Failed"

# Get Conversations for User 2
echo "\nGetting Conversations..."
CONV_RES=$(curl -s "http://localhost:3000/api/conversations?userId=$USER2_ID")
echo $CONV_RES | grep "User One" && echo "Conversation List Verification Passed" || echo "Conversation List Verification Failed"
