// src/App.tsx
import { lazy, Suspense } from 'react';
import { Toaster } from '@/components/ui/toaster';
import { Toaster as Sonner } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import {
  createBrowserRouter,
  RouterProvider,
  Outlet,
  useLocation,
} from 'react-router-dom';

import Navigation from './components/Navigation';
import Footer from './components/Footer';
import { ThemeProvider } from './contexts/ThemeContext';
import { AuthProvider } from './contexts/AuthContext';
import { ChatWidget } from './components/ChatWidget';

// ============================================
// 🚀 LAZY LOADED PAGES - Code Split Here!
// ============================================

// Core pages (loaded on demand)
const HomePage = lazy(() => import('./pages/HomePage'));
const Products = lazy(() => import('./pages/Products'));
const Solutions = lazy(() => import('./pages/Solutions'));
const About = lazy(() => import('./pages/About'));
const Contact = lazy(() => import('./pages/Contact'));

// Auth pages
const Login = lazy(() => import('./pages/Login'));
const GetStarted = lazy(() => import('./pages/GetStarted'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));
const AuthCallback = lazy(() => import('./pages/AuthCallback'));

// Protected/User pages
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Profile = lazy(() => import('./pages/Profile'));
const Report = lazy(() => import('./pages/Report'));

// Utility pages
const CookiePreferences = lazy(() => import('./pages/CookiePreferences'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'));
const DebugToken = lazy(() => import('./pages/debug-token'));
const NotFound = lazy(() => import('./pages/NotFound'));

// ============================================
// 🔄 Loading Fallback Component
// ============================================
const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-background">
    <div className="flex flex-col items-center gap-4">
      {/* Simple spinner */}
      <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      <p className="text-muted-foreground text-sm">Loading...</p>
    </div>
  </div>
);

// ============================================
// 🏠 Layout Component
// ============================================
const RootLayout = () => {
  const location = useLocation();
  const isProfilePage = location.pathname.startsWith('/profile/');

  return (
    <>
      <Navigation />
      {/* Suspense wraps the Outlet for lazy-loaded routes */}
      <Suspense fallback={<PageLoader />}>
        <Outlet />
      </Suspense>
      <ChatWidget />
      {!isProfilePage && <Footer />}
    </>
  );
};

// ============================================
// 🛣️ Router Configuration
// ============================================
const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      // Public pages
      { path: '/', element: <HomePage /> },
      { path: '/products', element: <Products /> },
      { path: '/solutions', element: <Solutions /> },
      { path: '/about', element: <About /> },
      { path: '/contact', element: <Contact /> },
      
      // Auth pages
      { path: '/login', element: <Login /> },
      { path: '/forgot-password', element: <ForgotPassword /> },
      { path: '/reset-password', element: <ResetPassword /> },
      { path: '/get-started', element: <GetStarted /> },
      { path: '/auth/callback', element: <AuthCallback /> },
      
      // Protected pages
      { path: '/dashboard', element: <Dashboard /> },
      { path: '/profile/:firstName', element: <Profile /> },
      { path: '/report', element: <Report /> },
      
      // Utility pages
      { path: '/cookie-preferences', element: <CookiePreferences /> },
      { path: '/privacy', element: <PrivacyPolicy /> },
      { path: '/debug-token', element: <DebugToken /> },
      
      // 404
      { path: '*', element: <NotFound /> },
    ],
  },
]);

// ============================================
// 🎯 App Component
// ============================================
export default function App() {
  return (
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <ThemeProvider>
        <AuthProvider>
          <RouterProvider router={router} />
        </AuthProvider>
      </ThemeProvider>
    </TooltipProvider>
  );
}