// Header data actualizado para CERAGEN

import icon1 from 'src/assets/images/svgs/icon-account.svg';
import icon2 from 'src/assets/images/svgs/icon-inbox.svg';
import icon3 from 'src/assets/images/svgs/icon-tasks.svg';

//
// Notifications dropdown
//
const notifications = [
  {
    avatar: null,
    title: 'Sistema iniciado correctamente',
    subtitle: 'CERAGEN está funcionando',
  },
  {
    avatar: null,
    title: 'Bienvenido al sistema',
    subtitle: 'Sistema de gestión médica',
  },
];

//
// Profile dropdown
//
const profile = [
  {
    href: '/user-profile',
    title: 'Mi Perfil',
    subtitle: 'Configuración de cuenta',
    icon: icon1,
  },
];

//
// 🆕 Apps dropdown actualizado - Accesos rápidos principales
//
const appsLink = [
  // GESTIÓN DE PERSONAS
  {
    href: '/admin/persons',
    title: 'Gestión de Personas',
    subtext: 'Administrar personas del sistema',
    avatar: icon1
  },
  {
    href: '/admin/clients',
    title: 'Gestión de Clientes',
    subtext: 'Administrar clientes',
    avatar: icon1
  },
  {
    href: '/admin/medical-staff',
    title: 'Personal Médico',  
    subtext: 'Gestión de médicos y terapeutas',
    avatar: icon2
  },
  
  // GESTIÓN MÉDICA
  {
    href: '/admin/patients',
    title: 'Gestión de Pacientes',
    subtext: 'Administrar pacientes',
    avatar: icon2
  },
  {
    href: '/admin/patient-medical-history',
    title: 'Historial Médico',
    subtext: 'Historiales clínicos',
    avatar: icon3
  },
  {
    href: '/admin/therapies',
    title: 'Gestión de Terapias',
    subtext: 'Tipos y gestión de terapias',
    avatar: icon3
  },
  
  // CATÁLOGOS MÉDICOS
  {
    href: '/clinic/disease-type',
    title: 'Tipos de Enfermedades',
    subtext: 'Catálogo de tipos de enfermedades',
    avatar: icon2
  },
  {
    href: '/clinic/allergy-catalog',
    title: 'Catálogo de Alergias',
    subtext: 'Gestión de alergias',
    avatar: icon2
  },
  
  // PRODUCTOS Y SERVICIOS
  {
    href: '/admin/products',
    title: 'Gestión de Productos',
    subtext: 'Productos y servicios',
    avatar: icon3
  },
  {
    href: '/admin/promotions',
    title: 'Gestión de Promociones',
    subtext: 'Promociones y descuentos',
    avatar: icon3
  },
  
  // SEGURIDAD
  {
    href: '/security/users',
    title: 'Gestión de Usuarios',
    subtext: 'Administrar usuarios del sistema',
    avatar: icon1
  },
  {
    href: '/security/roles',
    title: 'Gestión de Roles',
    subtext: 'Roles y permisos',
    avatar: icon1
  },
];

//
// Quick links dropdown - Enlaces rápidos simplificados
//
const pageLinks = [
  {
    href: '/admin/persons',
    title: 'Personas',
  },
  {
    href: '/admin/patients',
    title: 'Pacientes',
  },
  {
    href: '/admin/medical-staff',
    title: 'Personal Médico',
  },
  {
    href: '/admin/therapies',
    title: 'Terapias',
  },
  {
    href: '/admin/products', 
    title: 'Productos',
  },
  {
    href: '/security/users',
    title: 'Usuarios',
  },
  {
    href: '/security/roles',
    title: 'Roles',
  },
];

export { notifications, profile, appsLink, pageLinks };