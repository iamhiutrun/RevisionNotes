import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import AdminLayout from './components/AdminLayout';
import ProtectedRoute from './components/ProtectedRoute';
import AdminLogin from './pages/AdminLogin';
import Dashboard from './pages/admin/Dashboard';
import CourseManagement from './pages/admin/CourseManagement';
import CourseForm from './pages/admin/CourseForm';
import CourseStructure from './pages/admin/CourseStructure';
import UnitManagement from './pages/admin/UnitManagement';
import SectionManagement from './pages/admin/SectionManagement';
import SectionEditor from './pages/admin/SectionEditor';
import FlashcardManagement from './pages/admin/FlashcardManagement';
import QuestionManagement from './pages/admin/QuestionManagement';
import QuestionSetManagement from './pages/admin/QuestionSetManagement';
import QuestionSetEditor from './pages/admin/QuestionSetEditor';
import LegacyRevisionEditor from './pages/admin/LegacyRevisionEditor';

function App() {
  return (
    <Router>
      <Routes>
        {/* Public Login Route */}
        <Route path="/login" element={<AdminLogin />} />
        
        {/* Protected Admin Routes */}
        <Route path="/admin" element={<ProtectedRoute><AdminLayout><Dashboard /></AdminLayout></ProtectedRoute>} />
        <Route path="/admin/dashboard" element={<ProtectedRoute><AdminLayout><Dashboard /></AdminLayout></ProtectedRoute>} />
        <Route path="/admin/courses" element={<ProtectedRoute><AdminLayout><CourseManagement /></AdminLayout></ProtectedRoute>} />
        <Route path="/admin/courses/new" element={<ProtectedRoute><AdminLayout><CourseForm /></AdminLayout></ProtectedRoute>} />
        <Route path="/admin/courses/:courseId" element={<ProtectedRoute><CourseStructure /></ProtectedRoute>} />
        <Route path="/admin/courses/:courseId/structure" element={<ProtectedRoute><CourseStructure /></ProtectedRoute>} />
        <Route path="/admin/courses/:courseId/edit" element={<ProtectedRoute><AdminLayout><CourseForm /></AdminLayout></ProtectedRoute>} />
        <Route path="/admin/courses/:courseId/units" element={<ProtectedRoute><AdminLayout><UnitManagement /></AdminLayout></ProtectedRoute>} />
        <Route path="/admin/courses/:courseId/units/:unitId/sections" element={<ProtectedRoute><AdminLayout><SectionManagement /></AdminLayout></ProtectedRoute>} />
          <Route path="/admin/courses/:courseId/units/:unitId/sections/:sectionId/edit" element={<ProtectedRoute><SectionEditor /></ProtectedRoute>} />
          {/* New route for creating subsections (sub-sub-units) */}
          <Route path="/admin/courses/:courseId/sections/:sectionId/subsections/new" element={<ProtectedRoute><LegacyRevisionEditor /></ProtectedRoute>} />
          {/* Route for editing existing subsections */}
          <Route path="/admin/courses/:courseId/subsections/:subsectionId/edit" element={<ProtectedRoute><LegacyRevisionEditor /></ProtectedRoute>} />
          <Route path="/admin/courses/:courseId/units/:unitId/sections/:sectionId/flashcards" element={<ProtectedRoute><AdminLayout><FlashcardManagement /></AdminLayout></ProtectedRoute>} />
        <Route path="/admin/question-sets" element={<ProtectedRoute><QuestionSetManagement /></ProtectedRoute>} />
        <Route path="/admin/question-sets/new" element={<ProtectedRoute><QuestionSetEditor /></ProtectedRoute>} />
        <Route path="/admin/question-sets/:setId/edit" element={<ProtectedRoute><QuestionSetEditor /></ProtectedRoute>} />
        
        {/* Legacy Revision Editor Route */} 
        <Route path="/revision-editor" element={<ProtectedRoute><LegacyRevisionEditor /></ProtectedRoute>} />
        
        {/* Placeholder routes for future pages */}
        <Route path="/admin/sections" element={<ProtectedRoute><AdminLayout><div className="p-8"><h1 className="text-2xl font-bold">Sections - Coming Soon</h1></div></AdminLayout></ProtectedRoute>} />
        <Route path="/admin/flashcards" element={<ProtectedRoute><AdminLayout><div className="p-8"><h1 className="text-2xl font-bold">Flashcards - Coming Soon</h1></div></AdminLayout></ProtectedRoute>} />
        <Route path="/admin/users" element={<ProtectedRoute><AdminLayout><div className="p-8"><h1 className="text-2xl font-bold">Users - Coming Soon</h1></div></AdminLayout></ProtectedRoute>} />
        <Route path="/admin/analytics" element={<ProtectedRoute><AdminLayout><div className="p-8"><h1 className="text-2xl font-bold">Analytics - Coming Soon</h1></div></AdminLayout></ProtectedRoute>} />
        <Route path="/admin/settings" element={<ProtectedRoute><AdminLayout><div className="p-8"><h1 className="text-2xl font-bold">Settings - Coming Soon</h1></div></AdminLayout></ProtectedRoute>} />
        
        {/* Default route */}
        <Route path="/" element={<ProtectedRoute><AdminLayout><Dashboard /></AdminLayout></ProtectedRoute>} />
      </Routes>
    </Router>
  );
}

export default App;
