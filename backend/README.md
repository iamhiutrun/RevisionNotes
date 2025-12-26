# Revision Notes Backend API

Backend API for the Revision Notes platform, handling content management and question sets.

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or Atlas)

### Installation

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with your configuration
# Set MONGODB_URI to your MongoDB connection string

# Start the server
npm run dev
```

## 📁 Project Structure

```
backend/
├── src/
│   ├── config/
│   │   └── database.js       # MongoDB connection
│   ├── controllers/
│   │   ├── revisionContentController.js
│   │   └── questionSetController.js
│   ├── models/
│   │   ├── RevisionContent.js
│   │   └── QuestionSet.js
│   ├── routes/
│   │   ├── revisionContentRoutes.js
│   │   └── questionSetRoutes.js
│   └── server.js             # Entry point
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## 🔌 API Endpoints

### Revision Content

#### Get All Content
```
GET /api/revision-content
Query params:
  - subject (optional)
  - topic (optional)
  - difficulty (optional)
  - limit (default: 50)
  - page (default: 1)

Response:
{
  "success": true,
  "count": 10,
  "total": 50,
  "page": 1,
  "pages": 5,
  "data": [...]
}
```

#### Get Content by ID
```
GET /api/revision-content/:id

Response:
{
  "success": true,
  "data": {
    "_id": "...",
    "metadata": {...},
    "blocks": [...]
  }
}
```

#### Create Content (Admin)
```
POST /api/revision-content
Body:
{
  "metadata": {
    "examBoard": "AP Computer Science A",
    "subject": "Computer Science",
    "level": "High School",
    "topic": "Data Representation",
    "difficulty": "Beginner",
    "estimatedTime": 10
  },
  "blocks": [
    {
      "id": "1",
      "type": "title",
      "content": "Title here"
    },
    ...
  ]
}

Response:
{
  "success": true,
  "data": {...}
}
```

#### Update Content (Admin)
```
PUT /api/revision-content/:id
Body: Same as create

Response:
{
  "success": true,
  "data": {...}
}
```

#### Delete Content (Admin)
```
DELETE /api/revision-content/:id

Response:
{
  "success": true,
  "data": {}
}
```

### Question Sets

#### Get All Question Sets
```
GET /api/question-sets
Query params:
  - limit (default: 50)
  - page (default: 1)
```

#### Get Question Set by ID
```
GET /api/question-sets/:id
```

#### Create Question Set (Admin)
```
POST /api/question-sets
Body:
{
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
      "tags": ["binary"]
    }
  ]
}
```

#### Update Question Set (Admin)
```
PUT /api/question-sets/:id
```

#### Delete Question Set (Admin)
```
DELETE /api/question-sets/:id
```

### Health Check
```
GET /health

Response:
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2025-12-26T10:00:00.000Z"
}
```

## 🔧 Environment Variables

```env
PORT=3001
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/revision-notes
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000
JWT_SECRET=your-secret-key-here
```

## 📊 Database Schema

### RevisionContent
```javascript
{
  metadata: {
    examBoard: String,
    subject: String (indexed),
    level: String,
    topic: String (indexed),
    subtopic: String,
    contentType: String,
    difficulty: String (enum, indexed),
    estimatedTime: Number
  },
  blocks: [{
    id: String,
    type: String (enum),
    content: String,
    title: String,
    imageUrl: String,
    calloutType: String,
    language: String,
    filename: String
  }],
  createdAt: Date (indexed),
  updatedAt: Date
}
```

### QuestionSet
```javascript
{
  title: String,
  questions: [{
    id: String,
    question: String,
    answers: [{
      id: String,
      text: String,
      isCorrect: Boolean
    }],
    explanation: String,
    difficulty: String (enum),
    tags: [String]
  }],
  createdAt: Date,
  updatedAt: Date
}
```

## 🧪 Testing

```bash
# Run tests (coming soon)
npm test
```

## 🚀 Deployment

### Deploy to Railway

1. Install Railway CLI: `npm i -g @railway/cli`
2. Login: `railway login`
3. Initialize: `railway init`
4. Set environment variables in Railway dashboard
5. Deploy: `railway up`

### Deploy to Heroku

1. Install Heroku CLI
2. `heroku create your-app-name`
3. Set config vars: `heroku config:set MONGODB_URI=...`
4. Push: `git push heroku main`

### MongoDB Atlas Setup

1. Create account at mongodb.com/cloud/atlas
2. Create cluster
3. Get connection string
4. Add to .env: `MONGODB_URI=mongodb+srv://...`

## 🔐 Security (TODO)

- [ ] Add JWT authentication
- [ ] Implement rate limiting
- [ ] Add input sanitization
- [ ] Set up HTTPS
- [ ] Add request validation
- [ ] Implement API keys for admin routes

## 📝 License

ISC
