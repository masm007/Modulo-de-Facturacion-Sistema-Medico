import React, { lazy } from 'react';
import { Navigate } from 'react-router-dom';
import Loadable from '../layouts/full/shared/loadable/Loadable';

/* 🏗️ ***LAYOUTS**** */
const FullLayout = Loadable(lazy(() => import('../layouts/full/FullLayout')));
const BlankLayout = Loadable(lazy(() => import('../layouts/blank/BlankLayout')));

/* 🏠 ***DASHBOARD**** */
const ModernDash = Loadable(lazy(() => import('../views/dashboard/Modern')));

/* 👤 ***PERFIL**** */
const UserProfile = Loadable(lazy(() => import('../views/user/UserProfile')));

/* 🔐 ***SEGURIDAD**** */
const SecurityDashboard = Loadable(lazy(() => import('../views/security/SecurityDashboard')));
const UserManagement = Loadable(lazy(() => import('../views/security/UserManagement')));
const RoleManagement = Loadable(lazy(() => import('../views/security/RoleManagement')));
const MenuManagement = Loadable(lazy(() => import('../views/security/MenuManagement')));

/* 🏥 ***ADMINISTRACIÓN**** */
const PersonManagement = Loadable(lazy(() => import('../views/admin/PersonManagement')));
const ClientManagement = Loadable(lazy(() => import('../views/admin/ClientManagement')));
const PatientManagement = Loadable(lazy(() => import('../views/admin/PatientManagement')));
const MedicalStaffManagement = Loadable(
  lazy(() => import('../views/admin/MedicalStaffManagement')),
);
const TherapiesManagement = Loadable(lazy(() => import('../views/admin/TherapiesManagement')));
const ProductsManagement = Loadable(lazy(() => import('../views/admin/ProductsManagement')));
const PromotionsManagement = Loadable(lazy(() => import('../views/admin/PromotionsManagement')));
const PatientReport = Loadable(lazy(() => import('../views/admin/PatientReport')));
const TherapyTypeReport = Loadable(lazy(() => import('../views/admin/TherapyTypeReport')));


/* 🏥 ***CLÍNICA**** */
const DiseaseTypeManagement = Loadable(lazy(() => import('../views/admin/DiseaseTypeManagement')));

const AllergyCatalogManagement = Loadable(lazy(() => import('../views/admin/AllergyCatalogManagement')));
const DiseaseCatalogManagement = Loadable(lazy(() => import('../views/admin/DiseaseCatalogManagement')));
const PatientMedicalHistoryManagement = Loadable(lazy(() => import('../views/admin/PatientMedicalHistoryManagement')));

/* 💰 ***FACTURACIÓN Y PAGOS**** */
const InvoiceManagement = Loadable(lazy(() => import('../views/admin/InvoiceManagement')));
const TaxManagement = Loadable(lazy(() => import('../views/admin/TaxManagement')));
const InvoiceView = Loadable(lazy(() => import('../views/admin/InvoiceView')));
const InvoiceEdit = Loadable(lazy(() => import('../views/admin/InvoiceEdit')));

// 💳 NUEVO - Gestión de Métodos de Pago
const PaymentMethodManagement = Loadable(lazy(() => import('../views/admin/PaymentMethodManagement')));

/* 📅 ***CITAS Y AGENDA**** */
const AppointmentManagement = Loadable(lazy(() => import('../views/admin/AppointmentManagement')));


/* 🔐 ***AUTENTICACIÓN**** */
const Login = Loadable(lazy(() => import('../views/authentication/auth1/Login')));
const ForgotPassword = Loadable(lazy(() => import('../views/authentication/auth1/ForgotPassword')));
const ResetPassword = Loadable(lazy(() => import('../views/authentication/auth1/ResetPassword')));

const Router = [
  {
    path: '/',
    element: <FullLayout />,
    children: [
      { path: '/', element: <Navigate to="/dashboards/modern" /> },
      { path: '/dashboards/modern', element: <ModernDash /> },

      /* 👤 PERFIL DE USUARIO */
      { path: '/user-profile', element: <UserProfile /> },

      /* 🔐 RUTAS DE SEGURIDAD */
      { path: '/security', element: <SecurityDashboard /> },
      { path: '/security/users', element: <UserManagement /> },
      { path: '/security/roles', element: <RoleManagement /> },
      { path: '/security/menus', element: <MenuManagement /> },

      /* 🏥 RUTAS ADMINISTRATIVAS */
      { path: '/admin/persons', element: <PersonManagement /> },
      { path: '/admin/clients', element: <ClientManagement /> },
      { path: '/admin/patients', element: <PatientManagement /> },
      { path: '/admin/medical-staff', element: <MedicalStaffManagement /> },
      { path: '/clinic/disease-type', element: <DiseaseTypeManagement /> },
      { path: '/clinic/allergy-catalog', element: <AllergyCatalogManagement /> },
      { path: '/clinic/disease-catalog', element: <DiseaseCatalogManagement /> },
      { path: '/admin/therapies', element: <TherapiesManagement /> },
      { path: '/admin/invoices', element: <InvoiceManagement /> },
      { path: '/admin/invoice/:id', element: <InvoiceView /> },
      { path: '/admin/invoice/edit/:id', element: <InvoiceEdit /> },
      { path: '/admin/products', element: <ProductsManagement /> },
      { path: '/admin/promotions', element: <PromotionsManagement /> },
      { path: '/admin/patient-medical-history', element: <PatientMedicalHistoryManagement /> },
      { path: '/admin/patients-report', element: <PatientReport /> },
      { path: '/admin/therapy-types-report', element: <TherapyTypeReport /> },

      /* 💰 RUTAS DE FACTURACIÓN Y PAGOS */
      { path: '/admin/invoices', element: <InvoiceManagement /> },
      { path: '/admin/taxes', element: <TaxManagement /> },
      // 💳 NUEVA RUTA - Gestión de Métodos de Pago
      { path: '/admin/payment-methods', element: <PaymentMethodManagement /> },
      
      /* 📅 RUTAS DE CITAS */
      { path: '/admin/appointments', element: <AppointmentManagement /> },

      { path: '*', element: <Navigate to="/auth/404" /> },
    ],
  },
  {
    path: '/auth',
    element: <BlankLayout />,
    children: [
      { path: '404', element: <div>Error 404</div> },
      { path: '/auth/login', element: <Login /> },
      { path: '/auth/forgot-password', element: <ForgotPassword /> },
      { path: '/auth/reset-password/:token', element: <ResetPassword /> },
      { path: '*', element: <Navigate to="/auth/404" /> },
    ],
  },
];

export default Router;
