# Database and API Integration Guide

## Overview
This guide explains how to save revision content to a database and make it available to students via API.

## Architecture

```
┌─────────────────┐      ┌─────────────────┐      ┌─────────────────┐
│  Admin Portal   │─────▶│   Backend API   │◀─────│  Student App    │
│  (Create/Edit)  │      │  (Express+Mongo)│      │  (View Only)    │
└─────────────────┘      └─────────────────┘      └─────────────────┘
                                │
                                ▼
                         ┌─────────────┐
                         │  MongoDB    │
                         │  Database   │
                         └─────────────┘
```

## Database Schema

### RevisionContent Collection
```json
{
  "_id": "ObjectId",
  "metadata": {
    "examBoard": "AP Computer Science A",
    "subject": "Computer Science",
    "level": "High School",
    "topic": "1. Data Representation",
    "subtopic": "1.2 Number Systems",
    "contentType": "Revision Note",
    "difficulty": "Beginner",
    "estimatedTime": 10
  },
  "blocks": [
    {
      "id": "1",
      "type": "title",
      "content": "Number Systems – Binary"
    },
    {
      "id": "2",
      "type": "text",
      "content": "<p>HTML formatted content...</p>"
    },
    {
      "id": "3",
      "type": "section",
      "title": "What is Binary?",
      "content": "<p>Section content...</p>",
      "imageUrl": "data:image/png;base64,..." or "https://..."
    },
    {
      "id": "4",
      "type": "callout",
      "calloutType": "Key Definition",
      "title": "Bit",
      "content": "A Bit is the smallest unit..."
    },
    {
      "id": "5",
      "type": "code",
      "language": "Java",
      "filename": "Main.java",
      "content": "public class Example { ... }"
    }
  ],
  "createdAt": "2025-12-26T10:00:00Z",
  "updatedAt": "2025-12-26T10:00:00Z"
}
```

### QuestionSet Collection
```json
{
  "_id": "ObjectId",
  "title": "Binary Quiz",
  "questions": [
    {
      "id": "1",
      "question": "What is binary?",
      "answers": [
        { "id": "a", "text": "Base-2", "isCorrect": true },
        { "id": "b", "text": "Base-10", "isCorrect": false }
      ],
      "explanation": "Binary is base-2...",
      "difficulty": "easy",
      "tags": ["binary", "fundamentals"]
    }
  ],
  "createdAt": "2025-12-26T10:00:00Z"
}
```

## API Endpoints

### Admin Endpoints (Protected)
- `POST /api/revision-content` - Create new content
- `PUT /api/revision-content/:id` - Update content
- `DELETE /api/revision-content/:id` - Delete content
- `POST /api/question-sets` - Create question set

### Student Endpoints (Public)
- `GET /api/revision-content` - List all content (with filters)
- `GET /api/revision-content/:id` - Get single content
- `GET /api/question-sets` - List all question sets
- `GET /api/question-sets/:id` - Get single question set

### Query Parameters
```
GET /api/revision-content?subject=Computer%20Science&difficulty=Beginner&topic=Binary
```

## Setup Instructions

### 1. Backend Setup

```bash
# Create backend directory
mkdir backend
cd backend

# Initialize Node.js project
npm init -y

# Install dependencies
npm install express mongoose cors dotenv

# Create .env file
echo "MONGODB_URI=mongodb://localhost:27017/revision-notes" > .env
echo "PORT=3001" >> .env

# Copy the backend-example.js code
# Run the server
node backend-example.js
```

### 2. Update Admin Portal

The save functionality is already updated in App.tsx. Make sure your backend API is running on the correct port.

### 3. Student App Setup

```bash
# Create student app
npx create-react-app student-app --template typescript
cd student-app

# Install dependencies
npm install react-router-dom

# Copy student-viewer-example.tsx to your components
# Set up routing
```

### 4. Routing Example (Student App)

```tsx
// App.tsx in student app
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import StudentRevisionViewer from './components/StudentRevisionViewer';
import ContentList from './components/ContentList';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<ContentList />} />
        <Route path="/revision/:id" element={<StudentRevisionViewer />} />
      </Routes>
    </BrowserRouter>
  );
}
```

## Image Handling

### Option 1: Base64 (Current)
- Images stored as base64 strings in database
- ✅ Simple, no external storage needed
- ❌ Increases database size significantly

### Option 2: Cloud Storage (Recommended)
```javascript
// Use AWS S3, Cloudinary, or similar
const uploadImage = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  
  const response = await fetch('/api/upload-image', {
    method: 'POST',
    body: formData
  });
  
  const { url } = await response.json();
  return url; // Store URL instead of base64
};
```

## Security Considerations

1. **Authentication**: Add JWT or session-based auth for admin endpoints
2. **Rate Limiting**: Prevent API abuse
3. **Input Validation**: Sanitize HTML content before saving
4. **CORS**: Configure properly for production

```javascript
// Add authentication middleware
const authenticateAdmin = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  // Verify JWT token
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  // ... verify token
  next();
};

app.post('/api/revision-content', authenticateAdmin, async (req, res) => {
  // ... save logic
});
```

## Deployment

### Backend
- Deploy to Heroku, Railway, or AWS
- Set environment variables
- Connect to MongoDB Atlas (cloud database)

### Admin Portal
- Deploy to Vercel, Netlify, or AWS Amplify
- Update API URLs to production endpoints

### Student App
- Deploy separately or use same domain with different path
- Configure API endpoints

## Example Usage Flow

1. **Admin creates content** → Clicks "Save" → Data sent to `/api/revision-content`
2. **Database stores** → MongoDB saves JSON document
3. **Student visits app** → Fetches from `/api/revision-content/:id`
4. **Student app renders** → Uses same component structure to display HTML content

## Next Steps

1. Set up MongoDB database (local or Atlas)
2. Run the backend server
3. Test saving from admin portal
4. Create student viewer app
5. Deploy all components
