import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Layout wrappers
import Navbar from './components/Navbar';
import DashboardLayout from './components/layout/DashboardLayout';

// Public pages
import Home from './pages/public/Home';
import About from './pages/public/About';
import Events from './pages/public/Events';
import Login from './pages/public/Login';
import Register from './pages/public/Register';

// Student Dashboard pages
import StudentOverview from './pages/student/Overview';
import StudentEvents from './pages/student/MyEvents';
import StudentResources from './pages/student/Resources';
import StudentAssignments from './pages/student/Assignments';
import StudentFeedback from './pages/student/Feedback';
import StudentProfile from './pages/student/Profile';

// Admin Dashboard pages
import AdminOverview from './pages/admin/Overview';
import AdminUsers from './pages/admin/Users';
import AdminEvents from './pages/admin/Events';
import AdminResources from './pages/admin/Resources';
import AdminAssignments from './pages/admin/Assignments';
import AdminFeedback from './pages/admin/Feedback';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: false,
    },
  },
});

const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router>
          <div className="min-h-screen bg-slate-950 flex flex-col relative text-slate-100">
            {/* Top Floating Glassmorphic Navigation Bar */}
            <Navbar />

            {/* Main viewports routing */}
            <div className="flex-grow">
              <Routes>
                {/* Public Pages */}
                <Route path="/" element={<Home />} />
                <Route path="/about" element={<About />} />
                <Route path="/events" element={<Events />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                {/* Student Dashboard Group */}
                <Route
                  path="/dashboard/student"
                  element={
                    <ProtectedRoute allowedRoles={['student']}>
                      <DashboardLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<StudentOverview />} />
                  <Route path="events" element={<StudentEvents />} />
                  <Route path="resources" element={<StudentResources />} />
                  <Route path="assignments" element={<StudentAssignments />} />
                  <Route path="feedback" element={<StudentFeedback />} />
                  <Route path="profile" element={<StudentProfile />} />
                </Route>

                {/* Admin Dashboard Group */}
                <Route
                  path="/dashboard/admin"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <DashboardLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<AdminOverview />} />
                  <Route path="users" element={<AdminUsers />} />
                  <Route path="events" element={<AdminEvents />} />
                  <Route path="resources" element={<AdminResources />} />
                  <Route path="assignments" element={<AdminAssignments />} />
                  <Route path="feedback" element={<AdminFeedback />} />
                </Route>

                {/* Fallback route */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </div>
          </div>
        </Router>
      </AuthProvider>
    </QueryClientProvider>
  );
};

export default App;
