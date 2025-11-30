
# Login User 1
echo "Logging in User 1..."
LOGIN_RES1=$(curl -s -X POST http://localhost:3000/api/login -H "Content-Type: application/json" -d '{"email": "user1@example.com", "password": "password"}')
USER1_ID=$(echo $LOGIN_RES1 | grep -o '"id":[0-9]*' | cut -d':' -f2)
echo "User 1 ID: $USER1_ID"

# Search for Self (User One)
echo "\nSearching for Self (User One)..."
SEARCH_RES=$(curl -s "http://localhost:3000/api/users/search?q=User%20One&userId=$USER1_ID")
echo $SEARCH_RES | grep "User One" && echo "Self Search Verification Passed" || echo "Self Search Verification Failed"

# Send Message to User 2 (ID 4)
# Assuming User 2 ID is 4 from previous run, but let's be safe and search for it or just use 4 if we know it exists.
# We'll search for User Two to get ID.
SEARCH_RES2=$(curl -s "http://localhost:3000/api/users/search?q=User%20Two&userId=$USER1_ID")
USER2_ID=$(echo $SEARCH_RES2 | grep -o '"id":[0-9]*' | head -1 | cut -d':' -f2)
echo "User 2 ID: $USER2_ID"

if [ -n "$USER2_ID" ]; then
    echo "\nSending Message to User 2..."
    MSG_RES=$(curl -s -X POST http://localhost:3000/api/messages -H "Content-Type: application/json" -d "{\"senderId\": $USER1_ID, \"receiverId\": $USER2_ID, \"content\": \"Fix Verification Message\"}")
    echo $MSG_RES | grep "success" && echo "Message Send Verification Passed" || echo "Message Send Verification Failed"
else
    echo "Could not find User 2"
fi
