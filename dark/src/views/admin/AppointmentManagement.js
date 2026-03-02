import React, { useState, useEffect } from 'react';
import {
  Typography,
  Box,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Chip,
  Paper,
  TableContainer,
  Stack,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  Alert,
  Snackbar,
  TextField,
  CircularProgress,
  Tooltip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  DialogContentText,
  Slide,
  LinearProgress,
  TablePagination,
  Card,
  CardContent,
  Tab,
  Tabs,
  Autocomplete,
} from '@mui/material';

import {
  IconPlus,
  IconEdit,
  IconTrash,
  IconEye,
  IconCalendar,
  IconCheck,
  IconRefresh,
  IconCalendarEvent,
} from '@tabler/icons';

import { Calendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';

import Breadcrumb from '../../layouts/full/shared/breadcrumb/Breadcrumb';
import PageContainer from '../../components/container/PageContainer';
import CustomTextField from '../../components/forms/theme-elements/CustomTextField';
import CustomFormLabel from '../../components/forms/theme-elements/CustomFormLabel';

const localizer = momentLocalizer(moment);
moment.locale('es');

const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

const SimpleAppointmentManagement = () => {
  // ========== ESTADOS PRINCIPALES ==========
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentView, setCurrentView] = useState(0);

  // Estados para datos de formularios
  const [patients, setPatients] = useState([]);
  const [persons, setPersons] = useState([]);
  const [therapies, setTherapies] = useState([]);
  const [therapists, setTherapists] = useState([]);
  const [products, setProducts] = useState([]);
  const [promotions, setPromotions] = useState([]);
  const [loadingData, setLoadingData] = useState(false);
  const [sessionBoxOpen, setSessionBoxOpen] = useState(false);
const [selectedSessionAppointment, setSelectedSessionAppointment] = useState(null);
const [isBoxOpen, setIsBoxOpen] = useState(false);


  // Estados para paginación
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  // BOX para sesiones
  const openSessionBox = (appointment) => {
  setSelectedSessionAppointment(appointment);
  setSessionBoxOpen(true);

  const sessionCount = appointment.sec_ses_number || 1;

  const initializedSessions = Array.from({ length: sessionCount }, () => ({
    date: "",
    status: "pending",
    note: ""
  }));

  setFormData((prevData) => ({
    ...prevData,
    sessionStatuses: initializedSessions
  }));
};
  // Estados para filtros
  const [filters, setFilters] = useState({
    therapist: '',
    status: '',
    dateRange: 'all',
  });

  // Estados para formularios
  const [openDialog, setOpenDialog] = useState(false);
  const [dialogMode, setDialogMode] = useState('create');
  const [selectedAppointment, setSelectedAppointment] = useState(null);

  // Cambios aquí: productos es array, price y sesiones automáticos
  const [formData, setFormData] = useState({
    patient_id: '',
    patient_name: '',
    patient_phone: '',
    patient_email: '',
    sec_ses_number: 1,
    duration_minutes: 60,
    notes: '',
    price: '',
    therapy_name: '',
    therapy_type: '',
    therapist_name: '',
    therapist_specialty: '',
    products: [], // array de productos seleccionados
    promotion_id: '',
    sessionDates: [],   // 👈 nuevo
    sessionNotes: [],    // 👈 nuevo
    sessionStatuses: [],  // 👈 nuevo
  });
useEffect(() => {
  if (sessionBoxOpen && selectedSessionAppointment) {
    const id = selectedSessionAppointment.sec_id;

    const savedStatuses = sessionStorage.getItem(`sessionStatuses-${id}`);
    const savedDates = sessionStorage.getItem(`sessionDates-${id}`);
    const savedNotes = sessionStorage.getItem(`sessionNotes-${id}`);

    setFormData((prev) => ({
      ...prev,
      sessionStatuses: savedStatuses ? JSON.parse(savedStatuses) : prev.sessionStatuses,
      sessionDates: savedDates ? JSON.parse(savedDates) : prev.sessionDates,
      sessionNotes: savedNotes ? JSON.parse(savedNotes) : prev.sessionNotes,
    }));
  }
}, [sessionBoxOpen, selectedSessionAppointment]);
  // Estados para notificaciones
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });

  // Estado para confirmación de eliminación
  const [deleteDialog, setDeleteDialog] = useState({
    open: false,
    appointment: null,
    loading: false,
  });

  // Estados para estadísticas
  const [statistics, setStatistics] = useState({
    total_appointments: 0,
    scheduled: 0,
    completed: 0,
    cancelled: 0,
    no_show: 0,
    total_revenue: 0,
  });

  // ========== EFECTOS ==========
  useEffect(() => {
    loadAppointments();
    loadFormData();
    loadPromotions();
  }, []);

  // ========== FUNCIONES DE UTILIDAD ==========
  const getAuthToken = () => localStorage.getItem('token');
const handleRegisterSessionInBox = async (sessionIndex) => {
  const sessionDate = formData.sessionDates?.[sessionIndex];
  const sessionNote = formData.sessionNotes?.[sessionIndex];

  if (!sessionDate) {
    showSnackbar('Debe ingresar una fecha para esta sesión', 'warning');
    return;
  }

  setLoading(true);
  try {
    const headers = getRequestHeaders();
    const response = await fetch(
      `http://127.0.0.1:5000/admin/simple-appointments/register-session/${selectedSessionAppointment.sec_id}`,
      {
        method: 'PATCH',
        headers,
        body: JSON.stringify({
          date: sessionDate,
          note: sessionNote,
          session_index: sessionIndex + 1, // o como lo maneje tu backend
        }),
      }
    );
    const data = await response.json();
    if (response.ok && data.result) {
      showSnackbar('Sesión registrada correctamente', 'success');
      setSessionBoxOpen(false); // Cierra el box
      await loadAppointments(); // Recargar datos
    } else {
      showSnackbar(data.message || 'Error al registrar sesión', 'error');
    }
  } catch (error) {
    console.error(error);
    showSnackbar('Error al registrar sesión', 'error');
  } finally {
    setLoading(false);
  }
};

const getRequestHeaders = () => {
  const token = getAuthToken();
  if (!token) {
    showSnackbar('Error: Token no encontrado. Por favor, inicie sesión nuevamente.', 'error');
    return null;
  }
  return {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    tokenapp: token,
  };
};

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  // ========== FUNCIONES DE CARGA DE DATOS ==========
    const loadAppointments = async () => {
    setLoading(true);
    try {
      const headers = getRequestHeaders();
      if (!headers) {
        setAppointments([]);
        return;
      }
      const response = await fetch('http://127.0.0.1:5000/admin/simple-appointments', {
        method: 'GET',
        headers,
      });
      const data = await response.json();
      if (response.ok && data.result) {
        let appointmentsData = [];
        if (data.data) {
          if (data.data.appointments && Array.isArray(data.data.appointments)) {
            appointmentsData = data.data.appointments;
              } else if (Array.isArray(data.data)) {
            appointmentsData = data.data;
          } else if (data.data.appointments && data.data.appointments.result && Array.isArray(data.data.appointments.data)) {
            appointmentsData = data.data.appointments.data;
          } else if (data.data.total === 0) {
            appointmentsData = [];
          }
        }
        if (!Array.isArray(appointmentsData)) {
          appointmentsData = [];
        }
        setAppointments(appointmentsData);
        console.debug('Citas cargadas:', appointmentsData);
      } else {
        setAppointments([]);
        console.warn('No se encontraron citas:', data.message);
      }
    } catch (error) {
      showSnackbar('Error al cargar citas', 'error');
      setAppointments([]);
      console.error('Error al cargar citas:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadFormData = async () => {
    setLoadingData(true);
    try {
      const headers = getRequestHeaders();
      if (!headers) {
        setLoadingData(false);
        return;
      }

      // Pacientes y personas
      try {
        const [patientsRes, personsRes] = await Promise.all([
          fetch('http://127.0.0.1:5000/admin/patients/list', { method: 'GET', headers }),
          fetch('http://127.0.0.1:5000/admin/persons/list', { method: 'GET', headers }),
        ]);
        let patientsData = [];
        if (patientsRes.ok) {
          const patientsResponse = await patientsRes.json();
          if (patientsResponse.result && Array.isArray(patientsResponse.data)) {
            patientsData = patientsResponse.data;
          } else if (patientsResponse.result && patientsResponse.data && Array.isArray(patientsResponse.data.data)) {
            patientsData = patientsResponse.data.data;
          }
        }
        let personsData = [];
        if (personsRes.ok) {
          const personsResponse = await personsRes.json();
          if (personsResponse.result && personsResponse.data && personsResponse.data.result && Array.isArray(personsResponse.data.data)) {
            personsData = personsResponse.data.data;
          } else if (personsResponse.result && Array.isArray(personsResponse.data)) {
            personsData = personsResponse.data;
          }
        }
        const enrichedPatients = patientsData.map((patient) => {
          const person = personsData.find((p) => p.per_id === patient.pat_person_id);
          return {
            ...patient,
            per_id: person?.per_id,
            per_names: person?.per_names,
            per_surnames: person?.per_surnames,
            per_phone: person?.per_phone,
            per_mail: person?.per_mail,
            per_identification: person?.per_identification,
            patient_full_name: person
              ? `${person.per_names} ${person.per_surnames}`
              : `Paciente ${patient.pat_code}`,
            patient_display_name: person
              ? `${person.per_names} ${person.per_surnames} (${patient.pat_code})`
              : `Paciente ${patient.pat_code}`,
          };
        });
        setPatients(enrichedPatients);
        setPersons(personsData);
      } catch (error) {
        setPatients([]);
        setPersons([]);
        showSnackbar(`Error al cargar pacientes: ${error.message}`, 'error');
        console.error('Error al cargar pacientes:', error);
      }

      // Terapias
      try {
        const therapiesRes = await fetch('http://127.0.0.1:5000/admin/therapy-type/list', {
          method: 'GET',
          headers,
        });
        if (therapiesRes.ok) {
          const therapiesData = await therapiesRes.json();
          let therapiesList = [];
          if (therapiesData.result && therapiesData.data) {
            if (Array.isArray(therapiesData.data)) {
              therapiesList = therapiesData.data;
            } else if (therapiesData.data.data && Array.isArray(therapiesData.data.data)) {
              therapiesList = therapiesData.data.data;
            }
          }
          const mappedTherapies = therapiesList.map(therapy => ({
            therapy_name: therapy.tht_name,
            therapy_description: therapy.tht_description,
            therapy_id: therapy.tht_id,
            therapy_price: therapy.tht_price
          }));
          setTherapies(mappedTherapies);
        }
      } catch (error) {
        setTherapies([]);
      }

      // Terapeutas
      try {
        const therapistsRes = await fetch('http://127.0.0.1:5000/admin/MedicalStaff/fullList', {
          method: 'GET',
          headers,
        });
        if (therapistsRes.ok) {
          const therapistsData = await therapistsRes.json();
          let therapistsList = [];
          if (therapistsData.result && therapistsData.data) {
            if (Array.isArray(therapistsData.data)) {
              therapistsList = therapistsData.data;
            } else if (therapistsData.data.data && Array.isArray(therapistsData.data.data)) {
              therapistsList = therapistsData.data.data;
            }
          }
          const mappedTherapists = therapistsList.map(therapist => ({
            therapist_name: `${therapist.per_names || ''} ${therapist.per_surnames || ''}`.trim(),
            therapist_specialty: therapist.med_specialty || 'Especialista',
            therapist_id: therapist.med_id,
            therapist_person_id: therapist.med_person_id,
          }));
          setTherapists(mappedTherapists);
        }
      } catch (error) {
        setTherapists([]);
      }

      // Productos
      try {
        const productsRes = await fetch('http://127.0.0.1:5000/admin/products/list', {
          method: 'GET',
          headers,
        });
        if (productsRes.ok) {
          const productsData = await productsRes.json();
          let productsList = [];
          if (productsData.result && productsData.data) {
            if (Array.isArray(productsData.data)) {
              productsList = productsData.data;
            } else if (productsData.data.data && Array.isArray(productsData.data.data)) {
              productsList = productsData.data.data;
            }
          }
          setProducts(productsList);
          console.debug('Productos cargados:', productsList);
        }
      } catch (error) {
        setProducts([]);
        console.error('Error cargando productos:', error);
      }
    } catch (error) {
      showSnackbar('Error al cargar datos de formularios', 'error');
      console.error('Error general al cargar datos de formularios:', error);
    } finally {
      setLoadingData(false);
    }
  };

  const loadPromotions = async () => {
    try {
      const headers = getRequestHeaders();
      if (!headers) return;
      const response = await fetch('http://127.0.0.1:5000/admin/promotions', {
        method: 'GET',
        headers,
      });
      const data = await response.json();
      if (data.result && Array.isArray(data.data)) {
        setPromotions(data.data);
        console.debug('Promociones cargadas:', data.data);
      } else {
        setPromotions([]);
        console.warn('No se encontraron promociones:', data.message);
      }
    } catch (error) {
      setPromotions([]);
      console.error('Error al cargar promociones:', error);
    }
  };

  // ========== FUNCIONES DEL FORMULARIO ==========
  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handlePatientChange = (event, newValue) => {
    if (newValue) {
      setFormData((prev) => ({
        ...prev,
        patient_id: newValue.per_id || newValue.pat_person_id,
        patient_name: newValue.patient_full_name || newValue.patient_display_name || `${newValue.per_names || ''} ${newValue.per_surnames || ''}`.trim(),
        patient_phone: newValue.per_phone || '',
        patient_email: newValue.per_mail || '',
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        patient_id: '',
        patient_name: '',
        patient_phone: '',
        patient_email: '',
      }));
    }
  };

  const handleTherapyChange = (event, newValue) => {
    if (newValue) {
      setFormData((prev) => ({
        ...prev,
        therapy_name: newValue.therapy_name,
        therapy_type: newValue.therapy_description || '',
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        therapy_name: '',
        therapy_type: '',
      }));
    }
  };

  const handleTherapistChange = (event, newValue) => {
    if (newValue) {
      setFormData((prev) => ({
        ...prev,
        therapist_name: newValue.therapist_name,
        therapist_specialty: newValue.therapist_specialty || '',
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        therapist_name: '',
        therapist_specialty: '',
      }));
    }
  };

    // MULTI PRODUCTO Y PRECIO AUTOMÁTICO
  const handleProductChange = (event, newValues) => {
    const selectedProducts = Array.isArray(newValues) ? newValues : [];
    // Suma sesiones y precios
    const totalSessions = selectedProducts.reduce(
      (acc, prod) => acc + (parseInt(prod.pro_total_sessions || prod.product_total_sessions, 10) || 1),
      0
    );
    const totalPrice = selectedProducts.reduce(
      (acc, prod) => acc + (parseFloat(prod.pro_price || prod.product_price) || 0),
      0
    );
    // Aplica promoción si hay
    let promoSessions = 0;
    let promoDiscount = 0;
    if (formData.promotion_id) {
      const promo = promotions.find((p) => p.ppr_id === formData.promotion_id);
      promoSessions = promo ? parseInt(promo.ppr_extra_sessions, 10) || 0 : 0;
      promoDiscount = promo ? parseFloat(promo.ppr_discount_percent) || 0 : 0;
    }
    const finalSessions = totalSessions + promoSessions;
    const finalPrice = promoDiscount > 0 ? totalPrice * (1 - promoDiscount / 100) : totalPrice;

    setFormData((prev) => ({
      ...prev,
      products: selectedProducts,
      sec_ses_number: finalSessions,
      price: finalPrice.toFixed(2),
    }));
    console.debug('Productos seleccionados:', selectedProducts, 'Sesiones:', finalSessions, 'Precio:', finalPrice);
  };

  // PROMOCIÓN CAMBIO
  const handlePromotionChange = (event) => {
    const promoId = event.target.value;
    let promoSessions = 0;
    let promoDiscount = 0;
    if (promoId) {
      const promo = promotions.find((p) => p.ppr_id === promoId);
      promoSessions = promo ? parseInt(promo.ppr_extra_sessions, 10) || 0 : 0;
      promoDiscount = promo ? parseFloat(promo.ppr_discount_percent) || 0 : 0;
    }
    // Suma sesiones y precios de productos seleccionados
    const totalSessions = formData.products.reduce(
      (acc, prod) => acc + (parseInt(prod.pro_total_sessions || prod.product_total_sessions, 10) || 1),
      0
    );
    const totalPrice = formData.products.reduce(
      (acc, prod) => acc + (parseFloat(prod.pro_price || prod.product_price) || 0),
      0
    );
    const finalSessions = totalSessions + promoSessions;
    const finalPrice = promoDiscount > 0 ? totalPrice * (1 - promoDiscount / 100) : totalPrice;

    setFormData((prev) => ({
      ...prev,
      promotion_id: promoId,
      sec_ses_number: finalSessions,
      price: finalPrice.toFixed(2),
    }));
    console.debug('Promoción seleccionada:', promoId, 'Sesiones extra:', promoSessions, 'Descuento:', promoDiscount, 'Total sesiones:', finalSessions, 'Precio:', finalPrice);
  };

  const resetForm = () => {
    setFormData({
      patient_id: '',
      patient_name: '',
      patient_phone: '',
      patient_email: '',
      sec_ses_agend_date: '',
      sec_ses_number: 1,
      duration_minutes: 60,
      notes: '',
      price: '',
      therapy_name: '',
      therapy_type: '',
      therapist_name: '',
      therapist_specialty: '',
      product_name: '',
      product_price: '',
    });
  };

  // ========== FUNCIONES DE DIÁLOGO ==========
  const openCreateDialog = () => {
    setDialogMode('create');
    resetForm();
    setOpenDialog(true);
  };

  const openEditDialog = (appointment) => {
    setDialogMode('edit');
    setSelectedAppointment(appointment);

    const foundPatient = patients.find((p) => {
      const fullName = `${p.per_names || ''} ${p.per_surnames || ''}`.trim();
      return (
        fullName === appointment.patient_name ||
        p.patient_name === appointment.patient_name ||
        p.per_id === appointment.patient_id ||
        p.patient_id === appointment.patient_id
      );
    });

    const foundTherapy = therapies.find((t) => t.therapy_name === appointment.therapy_name);
    const foundTherapist = therapists.find((t) => t.therapist_name === appointment.therapist_name);
    const foundProduct = products.find((p) => p.product_name === appointment.product_name);

    setFormData({
      patient_id: foundPatient?.per_id || foundPatient?.patient_id || '',
      patient_name: appointment.patient_name || '',
      patient_phone: appointment.patient_phone || '',
      patient_email: appointment.patient_email || '',
      sec_ses_agend_date: appointment.sec_ses_agend_date
        ? moment(appointment.sec_ses_agend_date).format('YYYY-MM-DDTHH:mm')
        : '',
      sec_ses_number: appointment.sec_ses_number || 1,
      duration_minutes: appointment.duration_minutes || 60,
      notes: appointment.notes || '',
      price: appointment.price || '',
      therapy_name: appointment.therapy_name || '',
      therapy_type: appointment.therapy_type || '',
      therapist_name: appointment.therapist_name || '',
      therapist_specialty: appointment.therapist_specialty || '',
      product_name: appointment.product_name || '',
      product_price: appointment.product_price || '',
    });
    setOpenDialog(true);
  };

  const openViewDialog = (appointment) => {
    setDialogMode('view');
    setSelectedAppointment(appointment);
    setOpenDialog(true);
  };

  const handleSaveAppointment = async () => {
  if (!formData.patient_name) {
    showSnackbar('El paciente es obligatorio', 'error');
    return;
  }

  setLoading(true);
try {
  const headers = getRequestHeaders();
  if (!headers) return;

  if (dialogMode === 'create') {
    console.debug('[FRONT] Creando cita:', formData);

    const requestData = {
      // CAMPOS OBLIGATORIOS
      patient_name: formData.patient_name,

      // CAMPOS OPCIONALES DEL PACIENTE
      patient_phone: formData.patient_phone || null,
      patient_email: formData.patient_email || null,
      patient_id: formData.patient_id || null,

      // CAMPOS DE LA SESIÓN
      sec_ses_number: formData.sec_ses_number || 1,
      duration_minutes: formData.duration_minutes || 60,

      // CAMPOS DE TERAPIA
      therapy_name: formData.therapy_name || null,
      therapy_type: formData.therapy_type || null,

      // CAMPOS DEL TERAPEUTA
      therapist_name: formData.therapist_name || null,
      therapist_specialty: formData.therapist_specialty || null,

      // CAMPOS ADICIONALES
      notes: formData.notes || null,
      price: formData.price ? parseFloat(formData.price) : null,

      // CAMPOS DE PRODUCTO
      product_name: formData.product_name || null,
    };

    // CONVERTIR FECHA SI EXISTE (opcional)
    if (formData.sec_ses_agend_date) {
      const dateTime = new Date(formData.sec_ses_agend_date);
      requestData.sec_ses_agend_date = dateTime.toISOString();
    }

    console.log('📡 Creando nueva cita...');
    console.log('📡 Datos según SimpleAppointmentScheduleRequest:', requestData);

    const response = await fetch('http://127.0.0.1:5000/admin/simple-appointments/schedule', {
      method: 'POST',
      headers,
      body: JSON.stringify(requestData),
    });

    const data = await response.json();
    console.log('📡 Response crear cita:', data);

    if (response.ok && data.result) {
      showSnackbar('Cita agendada exitosamente', 'success');
      setOpenDialog(false);
      loadAppointments();
      resetForm();
    } else {
      showSnackbar(data.message || 'Error al agendar cita', 'error');
      console.error('❌ Error del backend:', data);
    }
  } else if (dialogMode === 'edit') {
  const updateData = {
    patient_name: formData.patient_name,
    patient_phone: formData.patient_phone || null,
    patient_email: formData.patient_email || null,
    patient_id: formData.patient_id || null,
    sec_ses_number: formData.sec_ses_number || 1,
    duration_minutes: formData.duration_minutes || 60,
    therapy_name: formData.therapy_name || null,
    therapy_type: formData.therapy_type || null,
    therapist_name: formData.therapist_name || null,
    therapist_specialty: formData.therapist_specialty || null,
    notes: formData.notes || null,
    price: formData.price ? parseFloat(formData.price) : null,
    product_name: formData.product_name || null,
  };

  if (formData.sec_ses_agend_date) {
    const dateTime = new Date(formData.sec_ses_agend_date);
    updateData.sec_ses_agend_date = dateTime.toISOString();
  }

  console.log('📡 Actualizando cita...');
  console.log('📡 Datos según SimpleAppointmentUpdateRequest:', updateData);

  const response = await fetch(
    `http://127.0.0.1:5000/admin/simple-appointments/${selectedAppointment.sec_id}`,
    {
      method: 'PUT',
      headers,
      body: JSON.stringify(updateData),
    }
  );

  const responseText = await response.text();
  let data = null;

  try {
    data = JSON.parse(responseText);
  } catch {
    data = { message: responseText };
  }

  console.log('📡 Response status:', response.status);
  console.log('📡 Response text:', responseText);
  console.log('📡 Parsed data:', data);

  // Aquí forzamos éxito si la petición no falla, independientemente de data.result
  if (response.ok) {
    showSnackbar('✅ Cita actualizada correctamente', 'success');
    setOpenDialog(false);
    await loadAppointments();
  } else {
    let errorMessage = data?.message || response.statusText || 'Error desconocido';

    showSnackbar(`❌ Error al actualizar cita: ${errorMessage}`, 'error');
    console.error('❌ Detalle del error:', data);
  }
}
} catch (error) {
  console.error('❌ Error al guardar cita:', error);
  showSnackbar('Error de conexión al guardar cita', 'error');
} finally {
  setLoading(false);
}
};
const registerSession = async (appointment) => {
  setLoading(true);
  try {
    const headers = getRequestHeaders();
    if (!headers) return null;

    const response = await fetch(
      `http://127.0.0.1:5000/admin/simple-appointments/register-session/${appointment.sec_id}`,
      {
        method: 'PATCH',
        headers,
        body: JSON.stringify({}),
      }
    );
    const data = await response.json();

    if (response.ok && data.result) {
      showSnackbar('Sesión registrada correctamente', 'success');
      setSessionBoxOpen(false); // Cerrar el box aquí
      await loadAppointments(); // Recargar citas
      return;
    } else {
      showSnackbar(data.message || 'Error al registrar sesión', 'error');
      return null;
    }
  } catch (error) {
    showSnackbar('Error de conexión al registrar sesión', 'error');
    return null;
  } finally {
    setLoading(false);
  }
};
  // ========== FUNCIONES DE ELIMINACIÓN ==========
const openDeleteConfirmation = (appointment) => {
  setDeleteDialog({
    open: true,
    appointment: appointment,
    loading: false,
  });
};

const confirmDeleteAppointment = async () => {
  if (!deleteDialog.appointment) return;

  setDeleteDialog((prev) => ({ ...prev, loading: true }));

  try {
    const headers = getRequestHeaders();
    if (!headers) return;
    console.debug('[FRONT] Eliminando cita:', deleteDialog.appointment.sec_id);
    const response = await fetch(
      `http://127.0.0.1:5000/admin/simple-appointments/${deleteDialog.appointment.sec_id}`,
      {
        method: 'DELETE',
        headers,
      }
    );

    const data = await response.json();
    console.debug('[FRONT] Respuesta eliminar cita:', data);

    if (response.ok && data.result) {
      showSnackbar('Cita eliminada exitosamente', 'success');  // Cambié el mensaje aquí
      await loadAppointments();  // Asegúrate de esperar la carga antes de cerrar el diálogo
    } else {
      showSnackbar(data.message || 'Error al eliminar cita', 'error');  // Mensaje coherente
    }
  } catch (error) {
    console.error('❌ Error al eliminar cita:', error);
    showSnackbar('Error de conexión al eliminar cita', 'error');  // Mensaje coherente
  } finally {
    setDeleteDialog({ open: false, appointment: null, loading: false });
  }
};

  // ========== FUNCIONES DE ESTADO ==========
  const markAsCompleted = async (appointment) => {
    try {
      const headers = getRequestHeaders();
      if (!headers) return;

      const response = await fetch(
        `http://127.0.0.1:5000/admin/simple-appointments/execute/${appointment.sec_id}`,
        {
          method: 'PATCH',
          headers,
          body: JSON.stringify({
            execution_notes: 'Sesión completada desde interfaz',
          }),
        }
      );

      const data = await response.json();

      if (response.ok && data.result) {
        showSnackbar('Sesión marcada como completada', 'success');
        loadAppointments();
      } else {
        showSnackbar(data.message || 'Error al completar sesión', 'error');
      }
    } catch (error) {
      console.error('❌ Error al completar sesión:', error);
      showSnackbar('Error de conexión al completar sesión', 'error');
    }
  };

  // ========== FUNCIONES DEL CALENDARIO ==========
  const getCalendarEvents = () => {
    const safeAppointments = Array.isArray(appointments) ? appointments : [];
    
    return safeAppointments.map((appointment) => ({
      id: appointment.sec_id,
      title: `${appointment.patient_name} - ${appointment.therapy_name || 'Cita'}`,
      start: new Date(appointment.sec_ses_agend_date),
      end: new Date(
        new Date(appointment.sec_ses_agend_date).getTime() + 
        (appointment.duration_minutes || 60) * 60000
      ),
      resource: appointment,
    }));
  };

  const handleSelectEvent = (event) => {
    openViewDialog(event.resource);
  };

  const eventStyleGetter = (event) => {
    const appointment = event.resource;
    let backgroundColor = '#3174ad';
    
    if (appointment.status === 'completed') {
      backgroundColor = '#28a745';
    } else if (appointment.status === 'cancelled') {
      backgroundColor = '#dc3545';
    } else if (appointment.status === 'no_show') {
      backgroundColor = '#ffc107';
    }

    return {
      style: {
        backgroundColor,
        borderRadius: '5px',
        opacity: 0.8,
        color: 'white',
        border: '0px',
        display: 'block',
      },
    };
  };

  // ========== FUNCIONES DE PAGINACIÓN Y FILTROS ==========
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const getFilteredAppointments = () => {
    if (!Array.isArray(appointments)) {
      return [];
    }

    let filtered = [...appointments];

    if (filters.therapist) {
      filtered = filtered.filter((app) =>
        app.therapist_name?.toLowerCase().includes(filters.therapist.toLowerCase()),
      );
    }

    if (filters.status) {
      filtered = filtered.filter((app) => app.status === filters.status);
    }

    const today = moment().startOf('day');
    if (filters.dateRange === 'today') {
      filtered = filtered.filter((app) => moment(app.sec_ses_agend_date).isSame(today, 'day'));
    } else if (filters.dateRange === 'week') {
      filtered = filtered.filter((app) => moment(app.sec_ses_agend_date).isSame(today, 'week'));
    } else if (filters.dateRange === 'month') {
      filtered = filtered.filter((app) => moment(app.sec_ses_agend_date).isSame(today, 'month'));
    }

    return filtered;
  };

  const getSafeFilteredAppointments = () => {
    const filtered = getFilteredAppointments();
    return Array.isArray(filtered) ? filtered : [];
  };

  const paginatedAppointments = getSafeFilteredAppointments().slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage,
  );

   // ========== FUNCIONES DE RENDERIZADO ==========
  const getStatusChip = (status) => {
    const statusConfig = {
      scheduled: { label: 'Programada', color: 'primary' },
      completed: { label: 'Completada', color: 'success' },
      cancelled: { label: 'Cancelada', color: 'error' },
      no_show: { label: 'No asistió', color: 'warning' },
    };
    const config = statusConfig[status] || { label: status, color: 'default' };
    return <Chip label={config.label} color={config.color} size="small" />;
  };

  const formatDate = (dateString) => {
    return moment(dateString).format('DD/MM/YYYY HH:mm');
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-EC', {
      style: 'currency',
      currency: 'USD',
    }).format(amount || 0);
  };

  // ========== FUNCIONES UTILITARIAS CALENDARIO ==========
  const getCalendarMinHour = () => {
    const events = getCalendarEvents();
    if (!events.length) return new Date(0, 0, 0, 8, 0);
    const min = Math.min(...events.map(e => e.start.getHours()));
    return new Date(0, 0, 0, min, 0);
  };
  const getCalendarMaxHour = () => {
    const events = getCalendarEvents();
    if (!events.length) return new Date(0, 0, 0, 20, 0);
    const max = Math.max(...events.map(e => e.end.getHours()));
    return new Date(0, 0, 0, max + 1, 0);
  };

  // ========== RENDER PRINCIPAL ==========
  return (
    <PageContainer title="Gestión de Citas Simplificada" description="Sistema simplificado de citas">
      <Breadcrumb title="Gestión de Citas Simplificada" items={[
        { to: '/', title: 'Inicio' },
        { title: 'Gestión de Citas Simplificada' },
      ]} />
      {/* Snackbar para notificaciones */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>

      {/* Alerta informativa */}
      <Alert severity="info" sx={{ mb: 3 }}>
        <Typography variant="body2">
          <strong>ℹ️ Sistema simplificado de citas:</strong> Gestión de citas con texto libre.
          <br />
          <strong>✅ Estado:</strong> {Array.isArray(appointments) ? `${appointments.length} citas` : 'Sin citas'} | {Array.isArray(patients) ? `${patients.length} pacientes` : 'Sin pacientes'} | {Array.isArray(therapies) ? `${therapies.length} terapias` : 'Sin terapias'} | {Array.isArray(therapists) ? `${therapists.length} terapeutas` : 'Sin terapeutas'} | {Array.isArray(products) ? `${products.length} productos` : 'Sin productos'}
        </Typography>
      </Alert>

      {/* Estadísticas */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={2}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="primary">
                {statistics.total_appointments}
              </Typography>
              <Typography variant="body2">Total Citas</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={2}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="info.main">
                {statistics.scheduled}
              </Typography>
              <Typography variant="body2">Programadas</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={2}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="success.main">
                {statistics.completed}
              </Typography>
              <Typography variant="body2">Completadas</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={2}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="error.main">
                {statistics.cancelled}
              </Typography>
              <Typography variant="body2">Canceladas</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={2}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="warning.main">
                {statistics.no_show}
              </Typography>
              <Typography variant="body2">No asistió</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={2}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="success.main">
                {formatCurrency(statistics.total_revenue)}
              </Typography>
              <Typography variant="body2">Ingresos</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Controles principales */}
      <Paper sx={{ p: 3 }}>
        {/* Barra de herramientas */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h5" component="h1">
            Gestión de Citas Simplificada
          </Typography>
          <Stack direction="row" spacing={2}>
            <Button
              variant="contained"
              startIcon={<IconPlus />}
              onClick={openCreateDialog}
              disabled={loadingData}
            >
              Nueva Cita
            </Button>
            <Button
              variant="outlined"
              startIcon={<IconRefresh />}
              onClick={() => {
                loadAppointments();
                loadFormData();
              }}
              disabled={loading || loadingData}
            >
              Actualizar
            </Button>
          </Stack>
        </Box>

        {/* Filtros simplificados */}
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} md={3}>
            <TextField
              fullWidth
              label="Filtrar por terapeuta"
              variant="outlined"
              value={filters.therapist}
              onChange={(e) => setFilters({ ...filters, therapist: e.target.value })}
              size="small"
            />
          </Grid>
          <Grid item xs={12} md={3}>
            <FormControl fullWidth size="small">
              <InputLabel>Estado</InputLabel>
              <Select
                value={filters.status}
                label="Estado"
                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              >
                <MenuItem value="">Todos</MenuItem>
                <MenuItem value="scheduled">Programada</MenuItem>
                <MenuItem value="completed">Completada</MenuItem>
                <MenuItem value="cancelled">Cancelada</MenuItem>
                <MenuItem value="no_show">No asistió</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={3}>
            <FormControl fullWidth size="small">
              <InputLabel>Período</InputLabel>
              <Select
                value={filters.dateRange}
                label="Período"
                onChange={(e) => setFilters({ ...filters, dateRange: e.target.value })}
              >
                <MenuItem value="all">Todas</MenuItem>
                <MenuItem value="today">Hoy</MenuItem>
                <MenuItem value="week">Esta semana</MenuItem>
                <MenuItem value="month">Este mes</MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </Grid>

        {/* Tabs para vista */}
        <Tabs
          value={currentView}
          onChange={(e, newValue) => setCurrentView(newValue)}
          sx={{ mb: 3 }}
        >
          <Tab icon={<IconCalendar />} label="Lista" />
          <Tab icon={<IconCalendarEvent />} label="Calendario" />
        </Tabs>

        {/* Loading indicator */}
        {(loading || loadingData) && <LinearProgress sx={{ mb: 2 }} />}

        {/* Vista Lista */}
        {currentView === 0 && (
          <>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Paciente</TableCell>
                    <TableCell>Terapia</TableCell>
                    <TableCell>Terapeuta</TableCell>
                    {/*<TableCell>Producto</TableCell>*/}
                    <TableCell>Sesiones</TableCell>
                    <TableCell>Estado</TableCell>
                    {/*<TableCell>Precio</TableCell>*/}
                    <TableCell>Acciones</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paginatedAppointments.map((appointment) => (
                    <TableRow key={appointment.sec_id} hover>
                      <TableCell>
                        <Box>
                          <Typography variant="body2" fontWeight="bold">
                            {appointment.patient_name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {appointment.patient_phone}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box>
                          <Typography variant="body2">
                            {appointment.therapy_name || 'No especificado'}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {appointment.therapy_type}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box>
                          <Typography variant="body2">
                            {appointment.therapist_name || 'No asignado'}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {appointment.therapist_specialty}
                          </Typography>
                        </Box>
                      </TableCell>
                      {/*<TableCell>
                        <Box>
                          <Typography variant="body2">
                            {appointment.product_name || 'No especificado'}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {appointment.product_price ? `$${appointment.product_price}` : ''}
                          </Typography>
                        </Box>
                      </TableCell>*/}
                      <TableCell>
                        <Typography variant="body2" fontWeight="bold">
                          Sesiones {`${appointment.sessions_registered || 0}/${appointment.sec_ses_number || 1}`}
                        </Typography>
                      </TableCell>
                      <TableCell>{getStatusChip(appointment.status)}</TableCell>
                      {/*<TableCell>
                        {/*<Typography variant="body2" fontWeight="bold">
                          {formatCurrency(appointment.price)}
                        </Typography>
                      </TableCell>*/}
                      <TableCell>
                        <Stack direction="row" spacing={1}>
                          {/* Orden: Ver detalles, Registrar sesión, Editar, Marcar como completada, Eliminar */}
                          <Tooltip title="Ver detalles">
                            <IconButton size="small" onClick={() => openViewDialog(appointment)}>
                              <IconEye />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Registrar sesión">
                            <IconButton
                              size="small"
                              color="primary"
                              onClick={() => openSessionBox(appointment)}
                              disabled={appointment.status !== 'scheduled'}
                            >
                              <IconCalendarEvent />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Editar">
                            <IconButton
                              size="small"
                              onClick={() => openEditDialog(appointment)}
                              disabled={appointment.status === 'cancelled'}
                            >
                              <IconEdit />
                            </IconButton>
                          </Tooltip>
                          {appointment.status === 'scheduled' && (
                            <Tooltip title="Marcar como completada">
                              <IconButton
                                size="small"
                                color="success"
                                onClick={() => markAsCompleted(appointment)}
                              >
                                <IconCheck />
                              </IconButton>
                            </Tooltip>
                          )}
                          <Tooltip title="Cancelar">
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => openDeleteConfirmation(appointment)}
                              disabled={appointment.status === 'cancelled'}
                            >
                              <IconTrash />
                            </IconButton>
                          </Tooltip>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
            {/* ...paginación... */}

            <TablePagination
              rowsPerPageOptions={[5, 10, 25, 50]}
              component="div"
              count={getSafeFilteredAppointments().length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
              labelRowsPerPage="Filas por página:"
              labelDisplayedRows={({ from, to, count }) =>
                `${from}-${to} de ${count !== -1 ? count : `más de ${to}`}`
              }
            />
          </>
        )}
        

        {/* Vista Calendario */}
        {currentView === 1 && (
          <Box sx={{ height: 600 }}>
            <Calendar
              localizer={localizer}
              events={getCalendarEvents()}
              startAccessor="start"
              endAccessor="end"
              onSelectEvent={handleSelectEvent}
              eventPropGetter={eventStyleGetter}
              views={['month', 'week', 'day']}
              defaultView="week"
              step={30}
              timeslots={2}
              min={getCalendarMinHour()}
              max={getCalendarMaxHour()}
              messages={{
                next: 'Siguiente',
                previous: 'Anterior',
                today: 'Hoy',
                month: 'Mes',
                week: 'Semana',
                day: 'Día',
                agenda: 'Agenda',
                date: 'Fecha',
                time: 'Hora',
                event: 'Evento',
                noEventsInRange: 'No hay citas en este rango de fechas',
                allDay: 'Todo el día',
              }}
              style={{ height: '100%' }}
            />
          </Box>
        )}
      </Paper>
        
      {/* Dialog de Formulario */}
      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        maxWidth="md"
        fullWidth
        TransitionComponent={Transition}
      >
        <DialogTitle sx={{ pb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <IconCalendarEvent />
            {dialogMode === 'create' && 'Agendar Nueva Cita'}
            {dialogMode === 'edit' && 'Editar Cita'}
            {dialogMode === 'view' && 'Detalles de la Cita'}
          </Box>
        </DialogTitle>

        <DialogContent>
          {dialogMode === 'view' && selectedAppointment ? (
            // Vista de solo lectura
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Typography variant="h6" gutterBottom>
                  🙎 Información del Paciente
                </Typography>
                <Typography>
                <strong>Nombre:</strong>{' '}
                <Typography component="span" sx={{ color: '#999999' }}>
                  {selectedAppointment.patient_name || 'No especificado'}
                </Typography>
              </Typography>

              <Typography>
                <strong>Teléfono:</strong>{' '}
                <Typography component="span" sx={{ color: '#999999' }}>
                  {selectedAppointment.patient_phone || 'No especificado'}
                </Typography>
              </Typography>

              <Typography>
                <strong>Email:</strong>{' '}
                <Typography component="span" sx={{ color: '#999999' }}>
                  {selectedAppointment.patient_email || 'No especificado'}
                </Typography>
              </Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="h6" gutterBottom>
                  📅 Información de la Cita
                </Typography>
                <Typography>
                <strong>Fecha:</strong>{' '}
                <Typography component="span" sx={{ color: '#999999' }}>
                  {formatDate(selectedAppointment.sec_ses_agend_date)}
                </Typography>
              </Typography>

              <Typography>
                <strong>Duración:</strong>{' '}
                <Typography component="span" sx={{ color: '#999999' }}>
                  {selectedAppointment.duration_minutes} minutos
                </Typography>
              </Typography>

              <Typography>
                <strong>Estado:</strong>{' '}
                <Typography component="span" sx={{ color: '#999999' }}>
                  {getStatusChip(selectedAppointment.status)}
                </Typography>
              </Typography>

              <Typography>
                <strong>Precio:</strong>{' '}
                <Typography component="span" sx={{ color: '#999999' }}>
                  {formatCurrency(selectedAppointment.price)}
                </Typography>
              </Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="h6" gutterBottom>
                  🩺 Información de la Terapia
                </Typography>
                <Typography>
                <strong>Terapia:</strong>{' '}
                <Typography component="span" sx={{ color: '#999999' }}>
                  {selectedAppointment.therapy_name || 'No especificado'}
                </Typography>
              </Typography>

              <Typography>
                <strong>Tipo:</strong>{' '}
                <Typography component="span" sx={{ color: '#999999' }}>
                  {selectedAppointment.therapy_type || 'No especificado'}
                </Typography>
              </Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="h6" gutterBottom>
                  👨‍⚕️ Información del Terapeuta
                </Typography>
                <Typography>
                <strong>Terapeuta:</strong>{' '}
                <Typography component="span" sx={{ color: '#999999' }}>
                  {selectedAppointment.therapist_name || 'No asignado'}
                </Typography>
              </Typography>

              <Typography>
                <strong>Especialidad:</strong>{' '}
                <Typography component="span" sx={{ color: '#999999' }}>
                  {selectedAppointment.therapist_specialty || 'No especificada'}
                </Typography>
              </Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="h6" gutterBottom>
                  🌡️ Información del Producto
                </Typography>
                <Typography>
                <strong>Producto:</strong>{' '}
                <Typography component="span" sx={{ color: '#999999' }}>
                  {selectedAppointment.product_name || 'No especificado'}
                </Typography>
              </Typography>

              <Typography>
                <strong>Precio del producto:</strong>{' '}
                <Typography component="span" sx={{ color: '#999999' }}>
                  {selectedAppointment.product_price ? `$${selectedAppointment.product_price}` : 'No especificado'}
                </Typography>
              </Typography>
              </Grid>
              {/*{selectedAppointment.notes && (
                <Grid item xs={12}>
                  <Typography variant="h6" gutterBottom>
                    Notas
                  </Typography>
                  <Typography>{selectedAppointment.notes}</Typography>
                </Grid>
              )}*/}
            </Grid>
          ) : (
            // Formulario editable
            <Grid container spacing={3}>
              {/* Selección de Paciente */}
              <Grid item xs={12}>
                <CustomFormLabel>Paciente *</CustomFormLabel>
                <Autocomplete
                  value={
                    patients.find((p) => {
                      return (
                        p.patient_full_name === formData.patient_name ||
                        p.per_id === formData.patient_id ||
                        p.pat_person_id === formData.patient_id
                      );
                    }) || null
                  }
                  onChange={handlePatientChange}
                  options={patients}
                  getOptionLabel={(option) => {
                    return (
                      option.patient_display_name ||
                      option.patient_full_name ||
                      `${option.per_names || ''} ${option.per_surnames || ''}`.trim() ||
                      `Paciente ${option.pat_code}`
                    );
                  }}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      placeholder="Seleccionar paciente..."
                      fullWidth
                      variant="outlined"
                    />
                  )}
                  renderOption={(props, option) => (
                    <Box component="li" {...props}>
                      <Box>
                        <Typography variant="body2" fontWeight="bold">
                          {option.patient_full_name ||
                            `${option.per_names || ''} ${option.per_surnames || ''}`.trim() ||
                            `Paciente ${option.pat_code}`}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Código: {option.pat_code} | Tel: {option.per_phone || 'N/A'} | Email:{' '}
                          {option.per_mail || 'N/A'}
                        </Typography>
                      </Box>
                    </Box>
                  )}
                  loading={loadingData}
                  disabled={loadingData}
                />
              </Grid>

              {/* Datos del paciente (auto-llenados) */}
              <Grid item xs={12} md={6}>
                <CustomFormLabel htmlFor="patient_phone">Teléfono</CustomFormLabel>
                <CustomTextField
                  id="patient_phone"
                  name="patient_phone"
                  value={formData.patient_phone}
                  onChange={handleInputChange}
                  fullWidth
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <CustomFormLabel htmlFor="patient_email">Email</CustomFormLabel>
                <CustomTextField
                  id="patient_email"
                  name="patient_email"
                  type="email"
                  value={formData.patient_email}
                  onChange={handleInputChange}
                  fullWidth
                />
              </Grid>
                  
               {/* Fecha y hora de la cita
                <Grid item xs={12} md={6}>
                  <CustomFormLabel htmlFor="sec_ses_agend_date">
                    Fecha y Hora de la Cita *
                  </CustomFormLabel>
                  <CustomTextField
                    id="sec_ses_agend_date"
                    name="sec_ses_agend_date"
                    type="datetime-local"
                    value={formData.sec_ses_agend_date}
                    onChange={handleInputChange}
                    fullWidth
                    required
                  />
                </Grid>*/}

              {/* Selección de Terapia */}
              <Grid item xs={12} md={6}>
                <CustomFormLabel>Terapia</CustomFormLabel>
                <Autocomplete
                  value={therapies.find((t) => t.therapy_name === formData.therapy_name) || null}
                  onChange={handleTherapyChange}
                  options={therapies}
                  getOptionLabel={(option) => option.therapy_name || ''}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      placeholder="Seleccionar terapia..."
                      fullWidth
                      variant="outlined"
                    />
                  )}
                  renderOption={(props, option) => (
                    <Box component="li" {...props}>
                      <Box>
                        <Typography variant="body2" fontWeight="bold">
                          {option.therapy_name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {option.therapy_description}
                        </Typography>
                      </Box>
                    </Box>
                  )}
                  loading={loadingData}
                  disabled={loadingData}
                />
              </Grid>

              {/* Selección de Terapeuta */}
              <Grid item xs={12} md={6}>
                <CustomFormLabel>Terapeuta</CustomFormLabel>
                <Autocomplete
                    value={therapists.find(t => t.therapist_id === formData.therapist_id) || null}
                    onChange={(event, newValue) => {
                      if (newValue) {
                        setFormData((prev) => ({
                          ...prev,
                          therapist_id: newValue.therapist_id,
                          therapist_name: newValue.therapist_name,
                          therapist_specialty: newValue.therapist_specialty,
                        }));
                      } else {
                        setFormData((prev) => ({
                          ...prev,
                          therapist_id: '',
                          therapist_name: '',
                          therapist_specialty: '',
                        }));
                      }
                    }}
                    options={therapists}
                    getOptionLabel={(option) => option.therapist_name || ''}
                    renderInput={(params) => (
                      <TextField {...params} placeholder="Seleccionar terapeuta..." fullWidth />
                    )}
                    renderOption={(props, option) => (
                      <Box component="li" {...props}>
                        <Typography variant="body2" fontWeight="bold">
                          {option.therapist_name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {option.therapist_specialty}
                        </Typography>
                      </Box>
                    )}
                  />
              </Grid>

              {/* Selección de Productos (MULTIPLE) */}
              <Grid item xs={12} md={6}>
                <CustomFormLabel>Productos</CustomFormLabel>
                <Autocomplete
                  multiple
                  value={formData.products}
                  onChange={handleProductChange}
                  options={products}
                  getOptionLabel={(option) => option.pro_name || option.product_name || ''}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      placeholder="Seleccionar productos..."
                      fullWidth
                      variant="outlined"
                    />
                  )}
                  renderOption={(props, option) => (
                    <Box component="li" {...props}>
                      <Box>
                        <Typography variant="body2" fontWeight="bold">
                          {option.pro_name || option.product_name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {option.pro_description || option.product_description} - ${option.pro_price || option.product_price}
                        </Typography>
                      </Box>
                    </Box>
                  )}
                  loading={loadingData}
                  disabled={loadingData}
                />
              </Grid>
              
              {/* Selección de Promoción */}
              <Grid item xs={12} md={6}>
                <CustomFormLabel>Promoción</CustomFormLabel>
                <FormControl fullWidth>
                  <InputLabel id="promotion-select-label">Seleccionar promoción</InputLabel>
                  <Select
                    labelId="promotion-select-label"
                    id="promotion_id"
                    value={formData.promotion_id || ''}
                    label="Seleccionar promoción"
                    onChange={handlePromotionChange}
                    disabled={loadingData || promotions.length === 0}
                  >
                    <MenuItem value="">Sin promoción</MenuItem>
                    {promotions.map((promo) => (
                      <MenuItem key={promo.ppr_id} value={promo.ppr_id}>
                        {promo.ppr_name} (+{promo.ppr_extra_sessions} sesiones, {promo.ppr_discount_percent}% desc)
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              {/* Datos adicionales */}
              <Grid item xs={12} md={4}>
                <CustomFormLabel htmlFor="duration_minutes">Duración (minutos)</CustomFormLabel>
                <CustomTextField
                  id="duration_minutes"
                  name="duration_minutes"
                  type="number"
                  value={formData.duration_minutes}
                  onChange={handleInputChange}
                  fullWidth
                />
              </Grid>
              {/*<Grid item xs={12} md={4}>
                <CustomFormLabel htmlFor="price">Precio</CustomFormLabel>
                <CustomTextField
                  id="price"
                  name="price"
                  type="number"
                  step="0.01"
                  value={formData.price}
                  onChange={handleInputChange}
                  fullWidth
                />
              </Grid>*/}
              <Grid item xs={12} md={4}>
                <CustomFormLabel htmlFor="sec_ses_number">Número de Sesión</CustomFormLabel>
                <CustomTextField
                  id="sec_ses_number"
                  name="sec_ses_number"
                  type="number"
                  value={formData.sec_ses_number}
                  onChange={handleInputChange}
                  fullWidth
                />
              </Grid>
              {/* <Grid item xs={12}>
                <CustomFormLabel htmlFor="notes">Notas</CustomFormLabel>
                <CustomTextField
                  id="notes"
                  name="notes"
                  value={formData.notes}
                  onChange={handleInputChange}
                  fullWidth
                  multiline
                  rows={3}
                />
              </Grid>*/}
            </Grid>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 3 }}>
          <Button onClick={() => setOpenDialog(false)}>Cancelar</Button>
          {dialogMode !== 'view' && (
            <Button
              variant="contained"
              onClick={handleSaveAppointment}
              disabled={loading}
              startIcon={loading ? <CircularProgress size={20} /> : null}
            >
              {dialogMode === 'create' ? 'Agendar Cita' : 'Actualizar Cita'}
            </Button>
          )}
        </DialogActions>
      </Dialog>
          
<Dialog open={sessionBoxOpen} onClose={() => setSessionBoxOpen(false)} maxWidth="md" fullWidth>
  <DialogTitle>Sesiones de la Cita</DialogTitle>
  <DialogContent>
    {selectedSessionAppointment && (
      <Box>
        <Typography variant="subtitle1" sx={{ mb: 2 }}>
          Lista de Sesiones:
        </Typography>

        {formData.sessionStatuses?.map((status, idx) => {
          const registered = selectedSessionAppointment.sessions_registered || 0;
          const sessionDate = formData.sessionDates?.[idx] || '';
          const sessionNote = formData.sessionNotes?.[idx] || '';

          const handleAssignDate = () => {
            if (!sessionDate) return;

            const newStatuses = [...formData.sessionStatuses];
            newStatuses[idx] = 'assigned';

            const id = selectedSessionAppointment.sec_id;

            setFormData((prev) => {
              const updatedData = {
                ...prev,
                sessionStatuses: newStatuses,
              };

              // Guardar en sessionStorage
              sessionStorage.setItem(`sessionStatuses-${id}`, JSON.stringify(updatedData.sessionStatuses));
              sessionStorage.setItem(`sessionDates-${id}`, JSON.stringify(updatedData.sessionDates));
              sessionStorage.setItem(`sessionNotes-${id}`, JSON.stringify(updatedData.sessionNotes));

              return updatedData;
            });

            // Actualiza appointments para que el calendario refleje el cambio
            setAppointments((prevAppointments) =>
              prevAppointments.map((a) =>
                a.sec_id === selectedSessionAppointment.sec_id
                  ? { ...a, sec_ses_agend_date: sessionDate }
                  : a
              )
            );
          };

          const handleNoteChange = (e) => {
            const newNotes = [...(formData.sessionNotes || [])];
            newNotes[idx] = e.target.value;
            setFormData((prev) => {
              const updatedData = { ...prev, sessionNotes: newNotes };

              // Guardar también las notas
              const id = selectedSessionAppointment.sec_id;
              sessionStorage.setItem(`sessionNotes-${id}`, JSON.stringify(updatedData.sessionNotes));

              return updatedData;
            });
          };

          return (
            <Box
              key={idx}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                mb: 2,
                flexWrap: 'wrap',
                pl: 1,
              }}
            >
              <Typography
                variant="body2"
                color={
                  idx < registered
                    ? 'success.main'
                    : idx === registered && status === 'assigned'
                    ? 'text.primary'
                    : 'text.secondary'
                }
                sx={{ minWidth: '80px' }}
              >
                {`Sesión ${idx + 1}`}
              </Typography>

              {idx < registered && <Chip label="Registrada" color="success" size="small" />}

              {idx === registered && status === 'assigned' && (
                <>
                  <Typography sx={{ minWidth: 200 }}>
                    {new Date(sessionDate).toLocaleString('es-ES', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </Typography>
                  <Button
                    variant="contained"
                    size="small"
                    onClick={() => handleRegisterSessionInBox(idx)}
                    disabled={loading}
                  >
                    Registrar Sesión
                  </Button>
                  <Typography sx={{ flexGrow: 1, minWidth: 150, whiteSpace: 'pre-wrap' }}>
                    {sessionNote || ''}
                  </Typography>
                </>
              )}

              {idx === registered && status !== 'assigned' && (
                <>
                  <TextField
                    type="datetime-local"
                    size="small"
                    value={sessionDate}
                    onChange={(e) => {
                      const newDates = [...(formData.sessionDates || [])];
                      newDates[idx] = e.target.value;
                      setFormData((prev) => {
                        const updatedData = { ...prev, sessionDates: newDates };

                        const id = selectedSessionAppointment.sec_id;
                        sessionStorage.setItem(`sessionDates-${id}`, JSON.stringify(updatedData.sessionDates));

                        return updatedData;
                      });
                    }}
                    sx={{ minWidth: 200 }}
                  />
                  <Button
                    variant="contained"
                    size="small"
                    onClick={handleAssignDate}
                    disabled={loading || !sessionDate}
                  >
                    Asignar Cita
                  </Button>
                  <TextField
                    placeholder="Notas"
                    size="small"
                    value={sessionNote}
                    onChange={handleNoteChange}
                    sx={{ flexGrow: 1, minWidth: 150 }}
                  />
                </>
              )}

              {idx > registered && <Chip label="Pendiente" color="default" size="small" />}
            </Box>
          );
        })}
      </Box>
    )}
  </DialogContent>
  <DialogActions>
    <Button onClick={() => setSessionBoxOpen(false)}>Cerrar</Button>
  </DialogActions>
</Dialog>
      {/* Dialog de confirmación de eliminación */}
      <Dialog
        open={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false, appointment: null, loading: false })}
        TransitionComponent={Transition}
      >
        <DialogTitle>Confirmar Cancelación</DialogTitle>
        <DialogContent>
          <DialogContentText>
            ¿Está seguro que desea cancelar la cita de{' '}
            <strong>{deleteDialog.appointment?.patient_name}</strong>? Esta acción no se puede deshacer.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setDeleteDialog({ open: false, appointment: null, loading: false })}
            disabled={deleteDialog.loading}
          >
            Cancelar
          </Button>
          <Button
            onClick={confirmDeleteAppointment}
            color="error"
            disabled={deleteDialog.loading}
            startIcon={deleteDialog.loading ? <CircularProgress size={20} /> : null}
          >
            Confirmar Cancelación
          </Button>
        </DialogActions>
      </Dialog>
    </PageContainer>
  );
};

export default SimpleAppointmentManagement;