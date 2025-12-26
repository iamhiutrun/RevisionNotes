# Revision Notes Platform

Complete three-tier architecture for creating and viewing educational revision content.

## 🏗️ Architecture

```
┌─────────────────┐      ┌─────────────────┐      ┌─────────────────┐
│  Admin Portal   │─────▶│  Backend API    │◀─────│ Student Portal  │
│  (Port 5173)    │      │  (Port 3001)    │      │  (Port 3000)    │
│                 │      │                 │      │                 │
│ Create/Edit     │      │ MongoDB         │      │ View Content    │
│ Content         │      │ Express API     │      │ Read-Only       │
└─────────────────┘      └─────────────────┘      └─────────────────┘
```

## 🚀 Quick Start - Run All Projects

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Step 1: Install Dependencies

Open **3 terminal windows** and run these commands:

**Terminal 1 - Backend:**
```bash
cd backend
npm install
```

**Terminal 2 - Admin Portal:**
```bash
npm install
```

**Terminal 3 - Student Portal:**
```bash
cd student-app
npm install
```

### Step 2: Configure Environment

**Backend (.env):**
```bash
cd backend
cp .env.example .env
# Edit backend/.env with your MongoDB connection string
```

**Student App (.env):**
```bash
cd student-app
cp .env.example .env
# Default: VITE_API_URL=http://localhost:3001/api
```

### Step 3: Start All Servers

#### Option 1: Single Command (Recommended)
```bash
# Install all dependencies and start all services
npm run install:all
npm run start:all
```

This will start all three services in one terminal window with color-coded output.

#### Option 2: Shell Script
```bash
# Make script executable (first time only)
chmod +x start-all.sh

# Start all services
./start-all.sh

# In another terminal, to stop all:
./stop-all.sh
```

#### Option 3: Manual (3 Terminals)

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```
✅ Backend API running on `http://localhost:3001`

**Terminal 2 - Admin Portal:**
```bash
npm run dev
```
✅ Admin Portal running on `http://localhost:5173`

**Terminal 3 - Student Portal:**
```bash
cd student-app
npm run dev
```
✅ Student Portal running on `http://localhost:3000`

### Step 4: Test the Flow

1. **Create Content** - Open `http://localhost:5173`
   - Select "Revision Content Admin"
   - Create a revision set with title, text, images, tables
   - Click "Save Set" (saves to backend API)

2. **Verify Backend** - Check MongoDB or test API
   ```bash
   curl http://localhost:3001/api/revision-content
   ```

3. **View as Student** - Open `http://localhost:3000`
   - See all content created by admin
   - Click any card to view full content
   - All formatting, tables, images will render correctly

## 📁 Project Structure

```
RevisionNotes/
├── backend/                    # Backend API (Express + MongoDB)
│   ├── src/
│   │   ├── models/            # Mongoose schemas
│   │   ├── controllers/       # Business logic
│   │   ├── routes/            # API endpoints
│   │   └── server.js          # Express app
│   ├── .env.example
│   └── package.json
│
├── student-app/               # Student Portal (React + Vite)
│   ├── src/
│   │   ├── components/       # ContentRenderer
│   │   ├── pages/            # HomePage, ContentViewPage
│   │   ├── services/         # API client
│   │   └── types/            # TypeScript interfaces
│   ├── .env.example
│   └── package.json
│
├── src/                       # Admin Portal (React + Vite)
│   ├── components/
│   │   ├── SelectionScreen.tsx
│   │   ├── Header.tsx
│   │   ├── RevisionToolbar.tsx
│   │   ├── RevisionPreviewPanel.tsx
│   │   └── blocks/           # TextBlock, SectionCard, etc.
│   ├── types/
│   └── App.tsx
│
├── package.json              # Admin portal dependencies
└── README.md                 # This file
```

## 🎯 Features by Portal

### Admin Portal (localhost:5173)
- ✨ **Rich Text Editor** - Bold, italic, underline, headings, lists
- 📊 **Table Creation** - Insert tables, add/remove rows/columns, merge cells
- 🖼️ **Image Upload** - File upload or URL, supports base64
- 📝 **Content Blocks** - Title, text, sections, callouts, code blocks
- 💾 **Save to Database** - Direct API integration
- 📱 **Responsive Preview** - Mobile/tablet/desktop views

### Backend API (localhost:3001)
- 🔌 **RESTful API** - CRUD operations for revision content
- 🗄️ **MongoDB** - Flexible document storage
- 🔍 **Filtering** - By subject, difficulty, topic
- 📄 **Pagination** - Efficient data loading
- 🛡️ **Security** - CORS, Helmet, input validation

### Student Portal (localhost:3000)
- 📚 **Content Browser** - List all revision content
- 🔎 **Filtering** - By subject and difficulty
- 👁️ **Content Viewer** - Full content display with all formatting
- 📊 **Table Support** - Renders admin-created tables perfectly
- 🖼️ **Image Display** - All uploaded images
- 🌙 **Dark Mode** - System preference support
- 📱 **Fully Responsive** - Mobile-first design

## 🛠️ Development Commands

### Admin Portal
```bash
npm run dev          # Start dev server (port 5173)
npm run build        # Build for production
npm run preview      # Preview production build
```

### Backend API
```bash
cd backend
npm run dev          # Start with nodemon (port 3001)
npm start            # Start production server
```

### Student Portal
```bash
cd student-app
npm run dev          # Start dev server (port 3000)
npm run build        # Build for production
npm run preview      # Preview production build
```

## 🔧 MongoDB Setup

### Option 1: Local MongoDB
```bash
# Install MongoDB (macOS)
brew tap mongodb/brew
brew install mongodb-community

# Start MongoDB
brew services start mongodb-community

# .env file
MONGODB_URI=mongodb://localhost:27017/revision-notes
```

### Option 2: MongoDB Atlas (Cloud)
1. Create account at https://www.mongodb.com/cloud/atlas
2. Create cluster
3. Get connection string
4. Update `backend/.env`:
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/revision-notes
```

## 📊 API Endpoints

### Revision Content
- `GET /api/revision-content` - Get all content (with filters)
- `GET /api/revision-content/:id` - Get single content
- `POST /api/revision-content` - Create new content
- `PUT /api/revision-content/:id` - Update content
- `DELETE /api/revision-content/:id` - Delete content

### Question Sets
- `GET /api/question-sets` - Get all question sets
- `GET /api/question-sets/:id` - Get single set
- `POST /api/question-sets` - Create new set
- `PUT /api/question-sets/:id` - Update set
- `DELETE /api/question-sets/:id` - Delete set

## 🎨 Tech Stack

| Component | Technologies |
|-----------|-------------|
| Admin Portal | React 18, TypeScript, Vite, Tailwind CSS |
| Student Portal | React 18, TypeScript, Vite, Tailwind CSS, React Router |
| Backend | Node.js, Express, MongoDB, Mongoose |
| Styling | Tailwind CSS (Primary: #2bee75) |
| Icons | Material Symbols Outlined |
| Fonts | Inter |

## 📝 Common Issues

### Port Already in Use
```bash
# Find and kill process on port
lsof -ti:5173 | xargs kill  # Admin portal
lsof -ti:3001 | xargs kill  # Backend
lsof -ti:3000 | xargs kill  # Student portal
```

### MongoDB Connection Failed
- Check MongoDB is running: `brew services list`
- Verify connection string in `backend/.env`
- Check network access (Atlas)

### API Not Loading in Student Portal
- Verify backend is running on port 3001
- Check `student-app/.env` has correct `VITE_API_URL`
- Check browser console for CORS errors

## 📄 License

ISC

---

**Need Help?** Check individual README files:
- [Backend README](backend/README.md)
- [Student Portal README](student-app/README.md)
