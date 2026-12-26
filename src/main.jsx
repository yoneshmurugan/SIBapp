import { createRoot } from 'react-dom/client';
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import { Component, lazy, StrictMode, Suspense } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Analytics } from '@vercel/analytics/react';

import './index.css';
import MainPage from './src1/MainPage/MainPage';
import ProtectedRoute from './hooks/protectedRoute';
import AdminRoute from './hooks/AdminRoute';
import PresidentRoute from './hooks/PresidentRoute';
import CoordinatorRoute from './hooks/CoordinatorRoute';
import ExistingSession from './hooks/ExistingSession';
import NotFound404 from './Notfound/Notfound';
import NotEligibleRole from './Notfound/NotEligible';
import ErrorDisplay from './Notfound/ErrorDisplay';
import SessionLoadingScreen from './Components/SessionLoadingScreen';

const Dashboard = lazy(() => import('./MainPage/Dashboard'));
const Members = lazy(() => import('./Members/Members'));
const Myactivity = lazy(() => import('./MyActivity/Myactivity'));
const Meetings = lazy(() => import('./Meetings/Meetings'));
const Mychapter = lazy(() => import('./ChapterPage/Mychapter'));
const Profile = lazy(() => import('./ProfilePage/Profile'));
const Settings = lazy(() => import('./Settings/Settings'));
const FunctionalPage = lazy(() => import('./ButtonPages/FunctionalPage'));
const SignInPage = lazy(() => import('./SigninPage/SignInPage'));
const ResetPassword = lazy(() => import('./ResetPassword/ResetPassword'));
const NotificationsPage = lazy(() => import('./NotificationPanel/NotificationsPage'));
const PresidentPortal = lazy(() => import('./PresidentPortal/PresidentPortal'));
const MembersAnalytics = lazy(() => import('./MembersAnalytics/MembersAnalytics'));
const Coordinatorsportal = lazy(() => import('./Coordinatorsportal/Coordinatorsportalpage'));
const CSAEPolicy = lazy(() => import('./Notfound/CSAEPolicy'));
const PublicMembers = lazy(() => import('./Members/PublicMembers'));
const WallOfWishes = lazy(() => import('./WallOfWishes/WallOfWishes'));
const LeaderboardPage = lazy(() => import('./MainPage/LeaderboardPage'));
const Album = lazy(() => import('./src1/MainPage/Album/Album'));
const EventsMeetingsPage = lazy(() => import('./src1/MainPage/Eventsmeetings/Events'));
const Admin = lazy(() => import('./Admin/Admin'));
const AdminLeads = lazy(() => import('./Admin/AdminLeads'));
const ChapterDetails = lazy(() => import('./Admin/Chapterdetails.jsx'));
const PrivacyPanel = lazy(() => import('./Settings/components/PrivacyPanel'));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 2 * 60 * 1000,
      gcTime: 10 * 60 * 1000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

const withSuspense = (element) => (
  <Suspense fallback={<SessionLoadingScreen />}>{element}</Suspense>
);

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    if (import.meta.env.DEV) {
      console.error('Uncaught render error:', error, info);
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center min-h-screen p-8 bg-gradient-to-br from-red-50 via-gray-100 to-white dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 text-center">
          <h2 className="text-2xl sm:text-3xl text-gray-800 dark:text-gray-100 font-bold mb-2">
            Something went wrong
          </h2>
          <p className="text-sm sm:text-base max-w-md text-gray-600 dark:text-gray-300 mb-6">
            An unexpected error occurred while loading the application. Please try refreshing the page.
          </p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 rounded-lg bg-amber-400 hover:bg-amber-500 text-gray-950 font-semibold text-sm transition-colors cursor-pointer"
            >
              Reload Page
            </button>
            <a
              href="/"
              className="px-6 py-2.5 rounded-lg border border-gray-300 dark:border-gray-700 text-gray-800 dark:text-gray-200 font-semibold text-sm hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              Go Home
            </a>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const router = createBrowserRouter([
  { path: '/sib', element: <ExistingSession />, errorElement: <ErrorDisplay /> },
  { path: '/signin', element: withSuspense(<SignInPage />), errorElement: <ErrorDisplay /> },
  { path: '/public-members', element: withSuspense(<PublicMembers />), errorElement: <ErrorDisplay /> },
  { path: '/privacy-policy', element: withSuspense(<PrivacyPanel />), errorElement: <ErrorDisplay /> },
  {
    element: <ProtectedRoute />,
    errorElement: <ErrorDisplay />,
    children: [
      { path: '/dashboard', element: withSuspense(<Dashboard />) },
      { path: '/members', element: withSuspense(<Members />) },
      { path: '/myactivity', element: withSuspense(<Myactivity />) },
      { path: '/meetings', element: withSuspense(<Meetings />) },
      { path: '/mychapter', element: withSuspense(<Mychapter />) },
      { path: '/settings', element: withSuspense(<Settings />) },
      { path: '/slips', element: withSuspense(<FunctionalPage />) },
      { path: '/profile', element: withSuspense(<Profile />) },
      { path: '/allnotifications', element: withSuspense(<NotificationsPage />) },
      { path: '/wall-of-wishes', element: withSuspense(<WallOfWishes />) },
      { path: '/leaderboard', element: withSuspense(<LeaderboardPage />) },
    ],
  },
  {
    element: <AdminRoute />,
    errorElement: <ErrorDisplay />,
    children: [
      { path: '/admin', element: withSuspense(<Admin />) },
      { path: '/admin/leads', element: withSuspense(<AdminLeads />) },
      { path: '/chapterdetails/:id', element: withSuspense(<ChapterDetails />) },
    ],
  },
  {
    element: <PresidentRoute />,
    errorElement: <ErrorDisplay />,
    children: [
      { path: '/presidentportal', element: withSuspense(<PresidentPortal />) },
    ],
  },
  {
    element: <CoordinatorRoute />,
    errorElement: <ErrorDisplay />,
    children: [
      { path: '/memberdetailedanalytics', element: withSuspense(<MembersAnalytics />) },
      { path: '/memberdetailedanalytics/mtom', element: withSuspense(<MembersAnalytics />) },
      { path: '/memberdetailedanalytics/tyb', element: withSuspense(<MembersAnalytics />) },
      { path: '/memberdetailedanalytics/referrals', element: withSuspense(<MembersAnalytics />) },
      { path: '/coordinatorsportal', element: withSuspense(<Coordinatorsportal />) },
    ],
  },
  { path: '/profile/:id', element: withSuspense(<Profile />), errorElement: <ErrorDisplay /> },
  { path: '/reset-password', element: withSuspense(<ResetPassword />), errorElement: <ErrorDisplay /> },
  { path: '/noteligible', element: <NotEligibleRole />, errorElement: <ErrorDisplay /> },
  { path: '/child-safety-standards', element: withSuspense(<CSAEPolicy />), errorElement: <ErrorDisplay /> },
  { path: '/csae-policy', element: <Navigate to="/child-safety-standards" replace /> },
  { path: '/', element: <MainPage />, errorElement: <ErrorDisplay /> },
  { path: '/album', element: withSuspense(<Album />), errorElement: <ErrorDisplay /> },
  { path: '/events-meetings', element: withSuspense(<EventsMeetingsPage />), errorElement: <ErrorDisplay /> },
  { path: '*', element: <NotFound404 />, errorElement: <ErrorDisplay /> },
]);

const rootEl = document.getElementById('root');
if (!rootEl) throw new Error('Root element not found');

createRoot(rootEl).render(
  <StrictMode>
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
        <Analytics />
      </QueryClientProvider>
    </ErrorBoundary>
  </StrictMode>
);
