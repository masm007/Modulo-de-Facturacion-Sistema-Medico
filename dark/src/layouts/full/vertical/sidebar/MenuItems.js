import { uniqueId } from 'lodash';

// Icons - Importación organizada por categorías
import {
  IconAperture,           // Dashboard principal
  IconShield,             // Seguridad
  IconSettings,           // Configuración general
  IconUserCircle,         // Usuarios y personas
  IconUsers,              // Grupos de usuarios
  IconKey,                // Roles y permisos
  IconMenu2,              // Menús
  IconStethoscope,        // Personal médico
  IconHeartbeat,          // Pacientes
  IconClipboardList,      // Historial médico
  IconMedicalCross,       // Terapias y medicina
  IconVirus,              // Enfermedades
  IconAlertTriangle,      // Alergias
  IconPackage,            // Productos
  IconDiscount2,          // Promociones
  IconBuilding,           // Empresa/Clientes
  IconCalendar,           // Citas y agenda
  IconCalendarEvent,      // Para gestión de citas específicas
  IconReportMedical,      // Reportes médicos
  IconCash,               // Facturación
  IconChartBar,           // Reportes y estadísticas
  IconPercentage,         // Para impuestos
  IconFileInvoice,        // Para facturación
  IconCreditCard,         // Para métodos de pago
} from '@tabler/icons';

const Menuitems = [
  // ===============================
  // 🏠 DASHBOARD PRINCIPAL
  // ===============================
  {
    navlabel: true,
    subheader: 'Dashboard',
  },
  {
    id: uniqueId(),
    title: 'Dashboard Principal',
    icon: IconAperture,
    href: '/dashboards/modern',
  },
  
  // ===============================
  // 🔐 SEGURIDAD Y CONFIGURACIÓN
  // ===============================
  {
    navlabel: true,
    subheader: 'Seguridad',
  },
  {
    id: uniqueId(),
    title: 'Seguridad',
    icon: IconShield,
    href: '/security/',
    children: [
      {
        id: uniqueId(),
        title: 'Dashboard de Seguridad',
        icon: IconShield,
        href: '/security',
      },
      {
        id: uniqueId(),
        title: 'Gestión de Usuarios',
        icon: IconUserCircle,
        href: '/security/users',
      },
      {
        id: uniqueId(),
        title: 'Gestión de Roles',
        icon: IconKey,
        href: '/security/roles',
      },
      {
        id: uniqueId(),
        title: 'Gestión de Menús',
        icon: IconMenu2,
        href: '/security/menus',
      },
    ],
  },

  // ===============================
  // 👤 GESTIÓN DE PERSONAS
  // ===============================
  {
    navlabel: true,
    subheader: 'Gestión de Personas',
  },
  {
    id: uniqueId(),
    title: 'Personas y Clientes',
    icon: IconUsers,
    href: '/admin/persons',
    children: [
      {
        id: uniqueId(),
        title: 'Gestión de Personas',
        icon: IconUserCircle,
        href: '/admin/persons',
      },
      {
        id: uniqueId(),
        title: 'Gestión de Clientes',
        icon: IconBuilding,
        href: '/admin/clients',
      },
    ],
  },

  // ===============================
  // 🏥 GESTIÓN MÉDICA
  // ===============================
  {
    navlabel: true,
    subheader: 'Gestión Médica',
  },
  {
    id: uniqueId(),
    title: 'Personal Médico',
    icon: IconStethoscope,
    href: '/admin/medical-staff',
    children: [
      {
        id: uniqueId(),
        title: 'Gestión de Personal',
        icon: IconStethoscope,
        href: '/admin/medical-staff',
      },
    ],
  },
  {
    id: uniqueId(),
    title: 'Pacientes',
    icon: IconHeartbeat,
    href: '/admin/patients',
    children: [
      {
        id: uniqueId(),
        title: 'Gestión de Pacientes',
        icon: IconHeartbeat,
        href: '/admin/patients',
      },
      {
        id: uniqueId(),
        title: 'Historial Médico',
        icon: IconClipboardList,
        href: '/admin/patient-medical-history',
      },
    ],
  },
  {
    id: uniqueId(),
    title: 'Terapias y Medicina',
    icon: IconMedicalCross,
    href: '/admin/therapies',
    children: [
      {
        id: uniqueId(),
        title: 'Gestión de Terapias',
        icon: IconMedicalCross,
        href: '/admin/therapies',
      },
      {
        id: uniqueId(),
        title: 'Tipos de Enfermedades',
        icon: IconVirus,
        href: '/clinic/disease-type',
      },
      {
        id: uniqueId(),
        title: 'Catálogo de Enfermedades',
        icon: IconVirus,
        href: '/clinic/disease-catalog',
      },
      {
        id: uniqueId(),
        title: 'Catálogo de Alergias',
        icon: IconAlertTriangle,
        href: '/clinic/allergy-catalog',
      },
    ],
  },

  // ===============================
  // 📅 GESTIÓN DE CITAS
  // ===============================
  {
    navlabel: true,
    subheader: 'Gestión de Citas',
  },
  {
    id: uniqueId(),
    title: 'Citas y Agenda',
    icon: IconCalendar,
    href: '/admin/appointments',
    children: [
      {
        id: uniqueId(),
        title: 'Gestión de Citas',
        icon: IconCalendarEvent,
        href: '/admin/appointments',
      },
    ],
  },

  // ===============================
  // 🛒 GESTIÓN COMERCIAL
  // ===============================
  {
    navlabel: true,
    subheader: 'Gestión Comercial',
  },
  {
    id: uniqueId(),
    title: 'Gestión Comercial',
    icon: IconPackage,
    href: '/admin/products',
    children: [
      {
        id: uniqueId(),
        title: 'Gestión de Productos',
        icon: IconPackage,
        href: '/admin/products',
      },
      {
        id: uniqueId(),
        title: 'Gestión de Promociones',
        icon: IconDiscount2,
        href: '/admin/promotions',
      },
    ],
  },

  // ===============================
  // 💰 FACTURACIÓN Y REPORTES
  // ===============================
  {
    navlabel: true,
    subheader: 'Facturación y Reportes',
  },
  // 🆕 NUEVO ITEM: GESTIÓN DE IMPUESTOS
  {
    id: uniqueId(),
    title: 'Impuestos',
    icon: IconPercentage,
    href: '/admin/taxes',
    children: [
      {
        id: uniqueId(),
        title: 'Gestión de Impuestos',
        icon: IconPercentage,
        href: '/admin/taxes',
      },
    ],
  },
  {
    id: uniqueId(),
    title: 'Facturación',
    icon: IconCash,
    href: '/billing/',
    children: [
      
      // 💳 NUEVO ITEM: MÉTODOS DE PAGO
      {
        id: uniqueId(),
        title: 'Métodos de Pago',
        icon: IconCreditCard,
        href: '/admin/payment-methods',
      },
      {
        id: uniqueId(),
        title: 'Facturación',
        icon: IconReportMedical,
        href: '/admin/invoices',
      },
    ],
  },
  {
    id: uniqueId(),
    title: 'Reportes',
    icon: IconChartBar,
    href: '/reports/',
    children: [
      {
        id: uniqueId(),
        title: 'Reportes de Pacientes',
        icon: IconChartBar,
        href: '/admin/patients-report',
      },
      {
      id: uniqueId(),
      title: 'Reporte de Terapias',
      icon: IconChartBar,
      href: '/admin/therapy-types-report',
    }
    ],
  },
];

export default Menuitems;