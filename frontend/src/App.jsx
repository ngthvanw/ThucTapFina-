import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';

// Layout
import MainLayout from './layouts/MainLayout';

// Public pages
import HomePage from './pages/HomePage';
import NewsPage from './pages/NewsPage';
import NewsDetailPage from './pages/NewsDetailPage';
import LoginPage from "./pages/LoginPage";
import ThoiKhoaBieu from './pages/ThoiKhoaBieu';
import ExamSchedule from './pages/ExamSchedule';

// Admin
import AdminCourses from './admin/AdminCourse';
import AdminNews from './admin/AdminNews';
import AdminExams from './admin/AdminExams';

// Protected route
import AdminRoute from "./components/AdminRoute";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>

          {/* ===== PUBLIC + LAYOUT ===== */}
          <Route element={<MainLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/NewsPage" element={<NewsPage />} />

            {/* ✅ ROUTE CHI TIẾT – CHỈ 1 CÁI, DÙNG SLUG */}
            <Route path="/NewsPage/:slug" element={<NewsDetailPage />} />

            <Route path="/thoi-khoa-bieu" element={<ThoiKhoaBieu />} />
            <Route path="/lich-thi" element={<ExamSchedule />} />

            {/* ===== ADMIN ===== */}
            <Route
              path="/admin/quan-ly-lich-hoc"
              element={<AdminRoute><AdminCourses /></AdminRoute>}
            />
            <Route
              path="/admin/quan-ly-lich-thi"
              element={<AdminExams />}
            />
            <Route
              path="/admin/quan-ly-tin-tuc"
              element={<AdminRoute><AdminNews /></AdminRoute>}
            />
          </Route>

          {/* LOGIN */}
          <Route path="/login" element={<LoginPage />} />

          {/* 404 */}
          <Route path="*" element={<h1>404 - Trang không tồn tại</h1>} />

        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
