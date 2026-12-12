import { createBrowserRouter } from 'react-router-dom';
import { PublicLayout } from '@/layouts/PublicLayout';
import { AuthLayout } from '@/layouts/AuthLayout';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { RequireAuth, RequirePermission, RequireRole } from '@/routes/guards';
import { HomePage } from '@/pages/HomePage';
import { EventsPage } from '@/pages/EventsPage';
import { EventDetailPage } from '@/pages/EventDetailPage';
import { LoginPage } from '@/pages/LoginPage';
import { RegisterPage } from '@/pages/RegisterPage';
import { ForOrganizerPage, HelpPage, NotFoundPage, PrivacyPage, TermsPage } from '@/pages/StaticPages';
import { CheckoutPage } from '@/pages/CheckoutPage';
import { PaymentPage } from '@/pages/PaymentPage';
import { OrderDetailPage } from '@/pages/OrderDetailPage';
import { MyOrdersPage } from '@/pages/MyOrdersPage';
import { MyTicketsPage } from '@/pages/MyTicketsPage';
import { OrganizerEventsPage } from '@/pages/dashboard/OrganizerEventsPage';
import { OrganizerEventDetailPage } from '@/pages/dashboard/OrganizerEventDetailPage';
import {
  OrganizerOrderDetailPage,
  OrganizerOrdersPage,
} from '@/pages/dashboard/OrganizerOrdersPage';
import { AdminUsersPage } from '@/pages/dashboard/AdminUsersPage';
import { AdminOrganizersPage } from '@/pages/dashboard/AdminOrganizersPage';
import { DashboardIndexPage } from '@/pages/dashboard/DashboardIndexPage';
import { ProfilePage } from '@/pages/dashboard/ProfilePage';
import { OrganizerOverviewPage } from '@/pages/dashboard/OrganizerOverviewPage';
import { CheckinOverviewPage } from '@/pages/dashboard/CheckinOverviewPage';
import { AdminOverviewPage } from '@/pages/dashboard/AdminOverviewPage';

export const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'events', element: <EventsPage /> },
      { path: 'events/:slug', element: <EventDetailPage /> },
      {
        path: 'checkout/:slug',
        element: (
          <RequireAuth>
            <CheckoutPage />
          </RequireAuth>
        ),
      },
      {
        path: 'pesanan',
        element: (
          <RequireAuth>
            <MyOrdersPage />
          </RequireAuth>
        ),
      },
      {
        path: 'pesanan/:orderId',
        element: (
          <RequireAuth>
            <OrderDetailPage />
          </RequireAuth>
        ),
      },
      {
        path: 'pesanan/:orderId/bayar',
        element: (
          <RequireAuth>
            <PaymentPage />
          </RequireAuth>
        ),
      },
      {
        path: 'tiket-saya',
        element: (
          <RequireAuth>
            <MyTicketsPage />
          </RequireAuth>
        ),
      },
      { path: 'bantuan', element: <HelpPage /> },
      { path: 'untuk-organizer', element: <ForOrganizerPage /> },
      { path: 'privasi', element: <PrivacyPage /> },
      { path: 'syarat', element: <TermsPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  {
    element: <AuthLayout />,
    children: [
      { path: 'masuk', element: <LoginPage /> },
      { path: 'daftar', element: <RegisterPage /> },
    ],
  },
  {
    path: 'dashboard',
    element: (
      <RequireAuth>
        <DashboardLayout />
      </RequireAuth>
    ),
    children: [
      { index: true, element: <DashboardIndexPage /> },
      { path: 'profil', element: <ProfilePage /> },
      {
        path: 'organizer',
        element: (
          <RequireRole roles={['organizer_owner', 'organizer_admin', 'organizer_staff']}>
            <OrganizerOverviewPage />
          </RequireRole>
        ),
      },
      {
        path: 'organizer/events',
        element: (
          <RequireRole roles={['organizer_owner', 'organizer_admin', 'organizer_staff']}>
            <OrganizerEventsPage />
          </RequireRole>
        ),
      },
      {
        path: 'organizer/events/:eventId',
        element: (
          <RequireRole roles={['organizer_owner', 'organizer_admin', 'organizer_staff']}>
            <OrganizerEventDetailPage />
          </RequireRole>
        ),
      },
      {
        path: 'organizer/orders',
        element: (
          <RequirePermission permission="order:read">
            <OrganizerOrdersPage />
          </RequirePermission>
        ),
      },
      {
        path: 'organizer/orders/:orderId',
        element: (
          <RequirePermission permission="order:read">
            <OrganizerOrderDetailPage />
          </RequirePermission>
        ),
      },
      {
        path: 'checkin',
        element: (
          <RequireRole roles={['checkin_staff']}>
            <CheckinOverviewPage />
          </RequireRole>
        ),
      },
      {
        path: 'admin',
        element: (
          <RequirePermission permission="user:manage">
            <AdminOverviewPage />
          </RequirePermission>
        ),
      },
      {
        path: 'admin/users',
        element: (
          <RequirePermission permission="user:manage">
            <AdminUsersPage />
          </RequirePermission>
        ),
      },
      {
        path: 'admin/organizers',
        element: (
          <RequirePermission permission="organizer:verify">
            <AdminOrganizersPage />
          </RequirePermission>
        ),
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
