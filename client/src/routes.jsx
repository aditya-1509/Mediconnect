import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import LandingPage from './pages/LandingPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import SignupPage from './pages/SignupPage.jsx';
import DoctorDirectory from './pages/DoctorDirectory.jsx';
import DoctorProfile from './pages/DoctorProfile.jsx';
import RequireAuth from './components/RequireAuth.jsx';
import PatientDashboard from './pages/PatientDashboard.jsx';
import BookAppointment from './pages/BookAppointment.jsx';
import MyAppointments from './pages/MyAppointments.jsx';
import PrescriptionsPage from './pages/PrescriptionsPage.jsx';
import LabReportsPage from './pages/LabReportsPage.jsx';
import PharmacyPage from './pages/PharmacyPage.jsx';
import DoctorLayout from './layouts/DoctorLayout.jsx';
import DoctorDashboard from './pages/DoctorDashboard.jsx';
import DoctorAppointments from './pages/DoctorAppointments.jsx';
import SettingsPage from './pages/SettingsPage.jsx';

const router = createBrowserRouter([
    {
        path: '/',
        element: <LandingPage />,
    },
    {
        path: '/login',
        element: <LoginPage />,
    },
    {
        path: '/signup',
        element: <SignupPage />,
    },
    {
        path: '/doctors',
        element: <DoctorDirectory />,
    },
    {
        path: '/doctors/:id',
        element: <DoctorProfile />,
    },

    {
        path: '/patient/dashboard',
        element: (
            <RequireAuth allowedRoles={['PATIENT']}>
                <PatientDashboard />
            </RequireAuth>
        ),
    },
    {
        path: '/patient/appointments',
        element: (
            <RequireAuth allowedRoles={['PATIENT']}>
                <MyAppointments />
            </RequireAuth>
        ),
    },
    {
        path: '/patient/appointments/book/:doctorId',
        element: (
            <RequireAuth allowedRoles={['PATIENT']}>
                <BookAppointment />
            </RequireAuth>
        ),
    },
    {
        path: '/patient/prescriptions',
        element: (
            <RequireAuth allowedRoles={['PATIENT']}>
                <PrescriptionsPage />
            </RequireAuth>
        ),
    },
    {
        path: '/patient/lab-reports',
        element: (
            <RequireAuth allowedRoles={['PATIENT']}>
                <LabReportsPage />
            </RequireAuth>
        ),
    },
    {
        path: '/patient/pharmacy',
        element: (
            <RequireAuth allowedRoles={['PATIENT']}>
                <PharmacyPage />
            </RequireAuth>
        ),
    },
    {
        path: '/pharmacy',
        element: (
            <RequireAuth allowedRoles={['PATIENT']}>
                <PharmacyPage />
            </RequireAuth>
        ),
    },

    {
        path: '/doctor',
        element: (
            <RequireAuth allowedRoles={['DOCTOR']}>
                <DoctorLayout />
            </RequireAuth>
        ),
        children: [
            {
                path: 'dashboard',
                element: <DoctorDashboard />,
            },
            {
                path: 'appointments',
                element: <DoctorAppointments />,
            }
        ]
    },
    {
        path: '/settings',
        element: (
            <RequireAuth allowedRoles={['PATIENT', 'DOCTOR']}>
                <SettingsPage />
            </RequireAuth>
        ),
    }
]);

export default function Routes() {
    return <RouterProvider router={router} />;
}
