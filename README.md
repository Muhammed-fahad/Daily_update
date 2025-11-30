# Project Structure

This project has been reorganized to follow a scalable architecture suitable for larger applications.

## Directory Structure

### `src/` (Backend)
Contains all the server-side logic, organized by responsibility.

- **`config/`**: Configuration files (e.g., database connection).
  - `database.js`: SQLite connection and table initialization.
- **`middleware/`**: Express middleware.
  - `upload.js`: Multer configuration for file uploads.
- **`routes/`**: API route definitions.
  - `authRoutes.js`: Login and Register.
  - `userRoutes.js`: User profile and search.
  - `postRoutes.js`: Posts, likes, replies.
  - `topicRoutes.js`: Topics management.
  - `messageRoutes.js`: Chat and messages.
- **`utils/`**: Utility functions and background jobs.
  - `cronJobs.js`: Scheduled tasks (e.g., auto-deleting old posts).
- **`app.js`**: Main Express application setup (wiring middleware and routes).

### `public/` (Frontend)
Contains static assets and frontend code.

- **`js/`**: Modular JavaScript files.
  - `auth.js`: Authentication logic (login check, logout).
  - `posts.js`: Post creation, listing, and interactions.
  - `topics.js`: Topic filtering and creation.
  - `profile.js`: Profile page logic.
  - `chat.js`: Chat functionality.
  - `search.js`: User search.
  - `utils.js`: Helper functions (formatting, escaping).
  - `login.js`: Login page logic.
- **`uploads/`**: User uploaded images.
- **`*.html`**: HTML pages (updated to include modular scripts).
- **`style.css`**: Global styles.

### Root
- **`server.js`**: Entry point that starts the server.

## Running the Project

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the server:
   ```bash
   node server.js
   ```

3. Open `http://localhost:3000` in your browser.
