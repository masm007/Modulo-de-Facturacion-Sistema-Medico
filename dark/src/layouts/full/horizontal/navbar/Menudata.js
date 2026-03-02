import { uniqueId } from 'lodash';

// Icons
import {
  IconAperture,
  IconShield,
  IconSettings,
  IconUserCircle,
  IconStethoscope,
  IconReportMedical,
  IconPackage,
  IconShoppingCart,
} from '@tabler/icons';

const Menudata = [
  {
    id: uniqueId(),
    title: 'Dashboard',
    icon: IconAperture,
    href: '/dashboards/modern',
  },
  
  {
    id: uniqueId(),
    title: 'Seguridad',
    icon: IconShield,
    href: '/security/',
    children: [
      {
        id: uniqueId(),
        title: 'Dashboard Seguridad',
        icon: IconShield,
        href: '/security',
      },
      {
        id: uniqueId(),
        title: 'Usuarios',
        icon: IconUserCircle,
        href: '/security/users',
      },
      {
        id: uniqueId(),
        title: 'Roles',
        icon: IconSettings,
        href: '/security/roles',
      },
      {
        id: uniqueId(),
        title: 'Menús',
        icon: IconSettings,
        href: '/security/menus',
      },
    ],
  },

  {
    id: uniqueId(),
    title: 'Administración',
    icon: IconSettings,
    href: '/admin/',
    children: [
      {
        id: uniqueId(),
        title: 'Personas',
        icon: IconUserCircle,
        href: '/admin/persons',
      },
      {
        id: uniqueId(),
        title: 'Personal Médico',
        icon: IconReportMedical,
        href: '/admin/medical-staff',
      },
      {
        id: uniqueId(),
        title: 'Terapias',
        icon: IconReportMedical,
        href: '/admin/therapies',
      },
      {
        id: uniqueId(),
        title: 'Productos',
        icon: IconPackage,
        href: '/admin/products',
      },
      {
        id: uniqueId(),
        title: 'Promociones',
        icon: IconShoppingCart,
        href: '/admin/promotions',
      },
    ],
  },
];

export default Menudata;