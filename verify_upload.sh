
# Create a dummy image
echo "Creating dummy image..."
echo "fake image content" > dummy.jpg

# Login to get User ID
echo "\nLogging in..."
LOGIN_RES=$(curl -s -X POST http://localhost:3000/api/login -H "Content-Type: application/json" -d '{"email": "test@example.com", "password": "password"}')
USER_ID=$(echo $LOGIN_RES | grep -o '"id":[0-9]*' | cut -d':' -f2)
echo "User ID: $USER_ID"

if [ -z "$USER_ID" ]; then
    echo "Login failed"
    exit 1
fi

# Upload Post with Image
echo "\nUploading Post with Image..."
# curl -F is used for multipart/form-data
UPLOAD_RES=$(curl -s -X POST http://localhost:3000/api/posts -F "content=Test Image Post" -F "userId=$USER_ID" -F "image=@dummy.jpg")
echo $UPLOAD_RES

# Check if image_url is in response
echo $UPLOAD_RES | grep "image_url" && echo "Image Upload Verification Passed" || echo "Image Upload Verification Failed"

# Check if file exists in uploads
IMAGE_FILENAME=$(echo $UPLOAD_RES | grep -o '/uploads/[^"]*' | head -1)
if [ -n "$IMAGE_FILENAME" ]; then
    if [ -f "public$IMAGE_FILENAME" ]; then
        echo "Image File Exists Verification Passed"
    else
        echo "Image File Exists Verification Failed: public$IMAGE_FILENAME not found"
    fi
else
    echo "Could not parse filename"
fi

# Clean up
rm dummy.jpg
