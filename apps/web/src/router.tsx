import { createBrowserRouter, Outlet } from 'react-router-dom';
import React from 'react';
import { Header } from './components/common/Header';
import { Footer } from './components/common/Footer';
import { HomePage } from './pages/public/HomePage';
import { FilieresPage } from './pages/public/FilieresPage';
import { AdmissionPage } from './pages/public/AdmissionPage';
import { AboutPage } from './pages/public/AboutPage';
import { TrackingPage } from './pages/public/TrackingPage';
import { RegistrationPage } from './pages/public/RegistrationPage';
import { LoginPage } from './pages/admin/LoginPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { CandidaturesListPage } from './pages/admin/CandidaturesListPage';
import { CandidatureDetailPage } from './pages/admin/CandidatureDetailPage';
import { AuthProvider } from './hooks/useAuth';
import { ProtectedRoute } from './components/common/ProtectedRoute';

/** Layout public avec Header + Footer */
const PublicLayout = () => (
  <div className="min-h-screen flex flex-col bg-slate-50">
    <Header />
    <main className="flex-grow">
      <Outlet />
    </main>
    <Footer />
  </div>
);

/** Layout admin avec AuthProvider (sans Header/Footer public) */
const AdminLayout = () => (
  <AuthProvider>
    <div className="min-h-screen flex flex-col bg-slate-100">
      <main className="flex-grow">
        <Outlet />
      </main>
    </div>
  </AuthProvider>
);

/** Layout admin pour les routes protégées avec le wrapper de vérification d'auth */
const ProtectedAdminLayout = () => (
  <ProtectedRoute>
    <Outlet />
  </ProtectedRoute>
);

export const router: ReturnType<typeof createBrowserRouter> = createBrowserRouter([
  // Routes publiques
  {
    path: '/',
    element: <PublicLayout />,
    children: [
      {
        path: '',
        element: <HomePage />,
      },
      {
        path: 'filieres',
        element: <FilieresPage />,
      },
      {
        path: 'admission',
        element: <AdmissionPage />,
      },
      {
        path: 'a-propos',
        element: <AboutPage />,
      },
      {
        path: 'inscription',
        element: <RegistrationPage />,
      },
      {
        path: 'suivi',
        element: <TrackingPage />,
      },
    ],
  },
  // Routes admin
  {
    path: '/admin',
    element: <AdminLayout />,
    children: [
      {
        path: 'login',
        element: <LoginPage />,
      },
      {
        element: <ProtectedAdminLayout />,
        children: [
          {
            path: '',
            element: <AdminDashboardPage />,
          },
          {
            path: 'candidatures',
            element: <CandidaturesListPage />,
          },
          {
            path: 'candidatures/:id',
            element: <CandidatureDetailPage />,
          },
        ],
      },
    ],
  },
], {
  future: {
    v7_startTransition: true,
    v7_relativeSplatPath: true,
  },
});

