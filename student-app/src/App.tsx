import { BrowserRouter, Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import CoursesPage from './pages/CoursesPage';
import ContentViewPage from './pages/ContentViewPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import QuestionSetSelection from './pages/QuestionSetSelection';
import QuestionPractice from './pages/QuestionPractice';
import { DebugProvider } from './contexts/DebugContext';
import { DebugOverlay } from './components/debug';

function App() {
  return (
    <DebugProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<CoursesPage />} />
          <Route path="/courses/:courseId" element={<HomePage />} />
          <Route path="/courses/:courseId/subsections/:subsectionId" element={<ContentViewPage />} />
          <Route path="/content/:id" element={<ContentViewPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/question-sets" element={<QuestionSetSelection />} />
          <Route path="/question-sets/:setId/practice" element={<QuestionPractice />} />
        </Routes>
        <DebugOverlay />
      </BrowserRouter>
    </DebugProvider>
  );
}

export default App;
