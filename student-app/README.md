# CS Revision Notes - Student Portal

Beautiful, modern student-facing frontend for viewing revision content created by administrators.

## 🎨 Design Features

### Modern UI/UX
- **Space Grotesk** font for headings and UI
- **Fira Code** monospace font for code blocks
- Smooth animations and transitions
- Glass-morphism effects with backdrop blur
- Custom rounded corners (1rem, 1.5rem, 2rem, 2.5rem)
- Soft shadows and card elevations

### Color Scheme
- **Primary**: `#2bee75` (Vibrant green)
- **Primary Dark**: `#24c460` (Darker green for hover states)
- **Background Light**: `#f8fcf9` (Soft off-white)
- **Background Dark**: `#102217` (Deep dark green)
- **Surface Light**: `#ffffff` (Pure white)
- **Surface Dark**: `#1a2e22` (Card background in dark mode)
- **Text Main**: `#0d1b13` (Rich dark text)

### Content Display
- **Sticky Header** with progress bar and bookmark functionality
- **Beautiful Content Blocks**:
  - Section cards with numbered badges
  - Color-coded callouts (Key Definition 📘, Tip 💡, Warning ⚠️)
  - Syntax-highlighted code blocks with copy button
  - Responsive tables
  - Image support (base64 and URL)
- **Bottom Navigation** with 3D button effects
- **Responsive Grid** layout (1 col mobile, 2 cols tablet, 3 cols desktop)

## 🚀 Quick Start

```bash
cd student-app
npm install
npm run dev
```

The app will be available at `http://localhost:3000`

## 📱 Features

### Home Page
- Beautiful card-based layout
- Subject and difficulty filters
- Progress indicators
- Estimated reading time
- Smooth hover effects with lift animations
- Empty states with helpful messages

### Content View Page
- **Header**:
  - Close button to return home
  - Progress bar showing completion
  - Bookmark button (Save functionality)
  
- **Content Sections**:
  - Numbered section headers
  - Rich text with HTML support
  - Images with rounded corners
  - Color-coded callout boxes
  - Professional code blocks

- **Bottom Bar**:
  - Back button
  - Difficulty badge
  - Continue button with 3D press effect

## 🎯 Content Types Supported

### 1. Title Blocks
Large, bold headings for main topics

### 2. Text Blocks
Rich text with HTML formatting:
- Bold, italic, underline
- Headings (H1-H6)
- Lists (ordered and unordered)
- Tables
- Inline code

### 3. Section Blocks
Cards with:
- Numbered badges
- Title and description
- Optional images (side-by-side on desktop)

### 4. Callout Blocks
Color-coded boxes for:
- **Key Definition** (Blue)
- **Tip/Exam Tip** (Amber)
- **Warning** (Red)

Each with custom icons and styling

### 5. Code Blocks
Professional code display:
- macOS-style window controls (red, yellow, green dots)
- File name display
- Copy code button
- Syntax highlighting ready
- Horizontal scroll for long lines

## 🌐 API Integration

Connects to backend at `http://localhost:3001/api`

```typescript
// Get all content with filters
revisionContentAPI.getAll({ subject, difficulty })

// Get single content by ID
revisionContentAPI.getById(id)
```

## 🎨 Theming

### Light Mode
- Clean white backgrounds
- Soft gray borders
- Black text on white

### Dark Mode
- Deep dark green background
- Darker green surfaces
- White text on dark
- Adjusted callout colors for contrast

Toggle by adding `class="dark"` to `<html>` tag (system preference supported)

## 📐 Responsive Breakpoints

- **Mobile**: < 768px (1 column)
- **Tablet**: 768px - 1024px (2 columns)
- **Desktop**: > 1024px (3 columns)
- **Wide**: > 1440px (max-width container)

## ✨ Animations

- Smooth hover lifts on cards
- 3D button press effects
- Progress bar fills
- Icon transitions
- Backdrop blur effects

## 🛠️ Tech Stack

- React 18
- TypeScript
- Vite
- Tailwind CSS
- React Router 6
- Axios
- Material Symbols Icons

## 📦 Build for Production

```bash
npm run build
```

Output in `dist/` folder

## 🚀 Deploy

### Vercel
```bash
vercel
```

### Netlify
```bash
netlify deploy --prod
```

Set environment variable:
```
VITE_API_URL=https://your-backend-url.com/api
```

## 🎯 Design Inspiration

This design is inspired by modern educational platforms with:
- Clean, distraction-free reading experience
- Beautiful typography and spacing
- Thoughtful use of color for information hierarchy
- Smooth, delightful animations
- Accessible color contrasts

## 📄 License

ISC

## 📁 Project Structure

```
student-app/
├── src/
│   ├── components/
│   │   └── ContentRenderer.tsx    # Renders all content blocks
│   ├── pages/
│   │   ├── HomePage.tsx           # Content list with filters
│   │   └── ContentViewPage.tsx    # Single content view
│   ├── services/
│   │   └── api.ts                 # API integration
│   ├── types/
│   │   └── index.ts               # TypeScript interfaces
│   ├── App.tsx                    # Main app with routing
│   ├── main.tsx                   # Entry point
│   └── index.css                  # Global styles
├── index.html
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── vite.config.ts
```

## ✨ Features

### Content Display
- **Responsive Design**: Works on mobile, tablet, and desktop
- **All Block Types Supported**:
  - Title blocks
  - Text blocks (with HTML formatting)
  - Section blocks (with images)
  - Callout blocks (Key Definition, Tip, Warning)
  - Code blocks (with syntax highlighting)
  - **Tables**: Full support for HTML tables created by admins

### Filtering & Search
- Filter by subject
- Filter by difficulty level
- Real-time filtering

### User Experience
- Fast loading with Vite
- Smooth animations and transitions
- Dark mode support (based on system preference)
- Sticky header for easy navigation
- Breadcrumbs and back navigation

## 🎨 Content Rendering

The `ContentRenderer` component handles all content types:

```tsx
<ContentRenderer blocks={content.blocks} />
```

Supports:
- **Tables**: Rendered with proper styling, borders, and responsive design
- **Code blocks**: With filename, language indicator, and monospace font
- **Images**: From base64 or URLs with proper aspect ratios
- **HTML content**: Bold, italic, underline, lists, headings
- **Callouts**: Color-coded boxes with icons

## 🔌 API Integration

The app connects to the backend API:

```typescript
// Get all content with filters
revisionContentAPI.getAll({ subject, difficulty })

// Get single content by ID
revisionContentAPI.getById(id)
```

## 🛠️ Development

### Running locally
```bash
npm run dev
```

### Building for production
```bash
npm run build
```

### Preview production build
```bash
npm run preview
```

## 📱 Responsive Design

- **Mobile**: Single column layout, touch-friendly buttons
- **Tablet**: 2-column grid for content cards
- **Desktop**: 3-column grid with sidebar potential

## 🎯 Key Components

### HomePage
- Lists all revision content
- Filter controls
- Card-based layout
- Click to view full content

### ContentViewPage
- Full content display
- Metadata (difficulty, time, subject)
- All content blocks rendered
- Back navigation

### ContentRenderer
- Renders all block types
- Handles tables, images, code
- Preserves HTML formatting
- Dark mode compatible

## 🌐 Environment Variables

```env
VITE_API_URL=http://localhost:3001/api
```

## 🚀 Deployment

### Deploy to Vercel

```bash
npm install -g vercel
vercel
```

### Deploy to Netlify

```bash
npm install -g netlify-cli
netlify deploy --prod
```

### Environment Variables for Production
Set `VITE_API_URL` to your production backend URL.

## 📝 Content Support

All admin-created content is fully supported:

✅ **Text Formatting**
- Bold, italic, underline
- Headings (H1-H6)
- Bullet and numbered lists
- Inline code

✅ **Advanced Elements**
- **Tables**: Multi-column, merged cells, styled headers
- Images (base64 or URL)
- Code blocks with syntax highlighting
- Callout boxes with icons

✅ **Sections**
- Title + content + image
- Fully styled and responsive

## 🔐 Security

- XSS protection via React's built-in sanitization
- HTTPS recommended for production
- CORS configured on backend

## 📄 License

ISC
