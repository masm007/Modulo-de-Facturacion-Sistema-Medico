import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useParams } from 'react-router-dom';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  Typography,
  Box,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Avatar,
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
} from '@mui/material';

import {
  IconPlus,
  IconEdit,
  IconTrash,
  IconEye,
  IconSearch,
  IconRefresh,
  IconUsers,
  IconAlertTriangle,
  IconCheck,
  IconExclamationMark,
} from '@tabler/icons';

// 🔧 IMPORTS CORREGIDOS - Rutas correctas según estructura real
import Breadcrumb from '../../layouts/full/shared/breadcrumb/Breadcrumb';
import PageContainer from '../../components/container/PageContainer';
import CustomTextField from '../../components/forms/theme-elements/CustomTextField';
import CustomOutlinedButton from '../../components/forms/theme-elements/CustomOutlinedButton';
import CustomFormLabel from '../../components/forms/theme-elements/CustomFormLabel';
import { get, set } from 'lodash';

// 🎨 Transition component para diálogos
const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

const InvoiceView = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  // 📋 Estados del componente
  const [invoice, setInvoice] = useState(null);
  const [patients, setPatients] = useState([]);
  const [clients, setClients] = useState([]);
  const [personas, setPersonas] = useState([]); // Estado para personas
  const [products, setProducts] = useState([]);
  const [taxes, setTaxes] = useState([]);
  const [paymentsTypes, setPaymentsTypes] = useState([]);

  const [datosTablaDetails, setDatosTablaDetails] = useState([]); // Estado para datos de la tabla
  const [datosTablaTax, setDatosTablaTax] = useState([]); // Estado para datos de la tabla
  const [datosTablaPagos, setDatosTablaPagos] = useState([]); // Estado para datos de la tabla

  const [loading, setLoading] = useState(false);

  // 📋 Estados para mensajes
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });

  // 🔄 Estados para validación
  const [errors, setErrors] = useState({});
  const [debugInfo, setDebugInfo] = useState({
    tokenExists: false,
    tokenLength: 0,
    invoicesLoaded: 1,
    patientsLoaded: 0,
    productsLoaded: 0,
    taxesLoaded: 0,
    paymentsLoaded: 0,
    clientsLoaded: 0,
    lastLoad: null,
  });

  // 🍞 Breadcrumb
  const BCrumb = [
    { to: '/', title: 'Inicio' },
    { to: '/security', title: 'Administracion' },
    { title: 'Gestión Administrativa' },
  ];

  // 🔧 FUNCIÓN: Obtener token con validación
  const getAuthToken = () => {
    const token = localStorage.getItem('token');

    if (!token) {
      console.error('❌ No se encontró token en localStorage');
      showSnackbar('Error: No hay token de autenticación. Inicie sesión nuevamente.', 'error');
      return null;
    }

    console.log('✅ Token encontrado, longitud:', token.length);

    setDebugInfo((prev) => ({
      ...prev,
      tokenExists: true,
      tokenLength: token.length,
    }));
    return token;
  };

  // 🔧 FUNCIÓN: Headers estándar para todas las peticiones
  const getRequestHeaders = () => {
    const token = getAuthToken();
    if (!token) return null;

    return {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      tokenapp: token,
    };
  };

  // 🔄 Cargar datos iniciales
  useEffect(() => {
    console.log('🔄 Componente InvoiceView montado');
    loadInitialData();
  }, []);

  // 🔧 FUNCIÓN: Cargar todos los datos iniciales
  const loadInitialData = async () => {
    console.log('🔄 Iniciando carga de datos iniciales...');

    const token = getAuthToken();
    if (!token) {
      showSnackbar('Error de autenticación. Redirigiendo al login...', 'error');
      setTimeout(() => {
        window.location.href = '/auth/login';
      }, 3000);
      return;
    }

    setLoading(true);
    try {
      await Promise.all([
        loadInvoice(),
        loadPatients(),
        loadClients(),
        loadPersonas(),
        loadProducts(),
        loadTaxes(),
        loadPayments(),
      ]);

      setDebugInfo((prev) => ({
        ...prev,
        lastLoad: new Date().toLocaleTimeString(),
      }));
    } catch (error) {
      console.error('❌ Error en carga inicial:', error);
      showSnackbar('Error al cargar datos iniciales', 'error');
    } finally {
      setLoading(false);
    }
  };

  // 📥 FUNCIÓN: Cargar factura
  const loadInvoice = async () => {
    console.log('🔄 Iniciando carga de factura...');

    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('Token no encontrado');

      const response = await fetch(`http://127.0.0.1:5000/admin/invoice/${id}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          tokenapp: token,
        },
      });

      console.log('📡 Respuesta factura - Status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Error en respuesta de factura:', errorText);
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      const data = await response.json();
      console.log('✅ Datos de factura recibidos:', data);

      if (data.result && data.data) {
        setInvoice(data.data.invoice); // o setFormData según cómo manejes el estado
        console.log(`✅ Factura #${id} cargada correctamente`);

        const detalles = data.data.details;
        const impuestos = data.data.taxes;
        const pagos = data.data.payments;

        setDatosTablaDetails(Array.isArray(detalles.data) ? detalles.data : []);
        setDatosTablaTax(Array.isArray(impuestos.data) ? impuestos.data : []);
        setDatosTablaPagos(Array.isArray(pagos.data) ? pagos.data : []);
      } else {
        console.warn('⚠️ Respuesta de factura sin datos válidos:', data);
        showSnackbar('Factura no encontrada', 'warning');
      }
    } catch (error) {
      console.error('❌ Error completo cargando la factura:', error);
      showSnackbar(`Error al cargar la factura: ${error.message}`, 'error');
    }
  };

  // 📥 FUNCIÓN: Cargar tipos de pagos
  const loadPayments = async () => {
    console.log('🔄 Iniciando carga de pagos...');

    try {
      const headers = getRequestHeaders();
      if (!headers) return;

      const response = await fetch('http://127.0.0.1:5000/admin/PaymentMethod/list', {
        method: 'GET',
        headers: headers,
      });

      console.log('📡 Respuesta pagos - Status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Error en respuesta pagos:', errorText);
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      const data = await response.json();
      console.log('✅ Datos de pagos recibidos:', data);

      if (data.result && data.data && Array.isArray(data.data.data)) {
        setPaymentsTypes(data.data.data);
        setDebugInfo((prev) => ({ ...prev, paymentsLoaded: data.data.data.length }));
        console.log(`✅ ${data.data.data.length} pagos cargados`);
      } else {
        console.warn('⚠️ Respuesta pagos sin datos válidos');
        setPaymentsTypes([]);
      }
    } catch (error) {
      console.error('❌ Error cargando pagos:', error);
      showSnackbar(`Error al cargar pagos: ${error.message}`, 'warning');
      setPaymentsTypes([]);
    }
  };

  // 📥 FUNCIÓN: Cargar impuestos
  const loadTaxes = async () => {
    console.log('🔄 Iniciando carga de impuestos...');

    try {
      const headers = getRequestHeaders();
      if (!headers) return;

      const response = await fetch('http://127.0.0.1:5000/admin/taxes', {
        method: 'GET',
        headers: headers,
      });

      console.log('📡 Respuesta impuestos - Status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Error en respuesta impuestos:', errorText);
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      const data = await response.json();
      console.log('✅ Datos de impuestos recibidos:', data);

      if (data.result && Array.isArray(data.data)) {
        setTaxes(data.data);
        setDebugInfo((prev) => ({ ...prev, taxesLoaded: data.data.length }));
        console.log(`✅ ${data.data.length} impuestos cargados`);
      } else {
        console.warn('⚠️ Respuesta impuestos sin datos válidos');
        setTaxes([]);
      }
    } catch (error) {
      console.error('❌ Error cargando impuestos:', error);
      showSnackbar(`Error al cargar impuestos: ${error.message}`, 'warning');
      setTaxes([]);
    }
  };
  const exportToPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(14);
    doc.text(`Factura N°: ${invoice?.inv_number || ''}`, 14, 15);

    doc.setFontSize(10);
    doc.text(`Cliente: ${getClientFullName(invoice?.inv_client_id)}`, 14, 23);
    doc.text(`Paciente: ${getPacientFullName(invoice?.inv_patient_id)}`, 14, 30);
    doc.text(`Fecha: ${formatoFecha(new Date())}`, 14, 37);

    let currentY = 45;

    // 🧾 Tabla: Detalles de productos
    const detalleRows = datosTablaDetails.map((item) => [
      item.ind_product_id,
      getProductName(item.ind_product_id),
      item.ind_quantity,
      `$${Number(item.ind_unit_price).toFixed(2)}`,
      `$${Number(item.ind_quantity * item.ind_unit_price).toFixed(2)}`,
    ]);

    autoTable(doc, {
      head: [['ID', 'Producto', 'Cantidad', 'Precio Unitario', 'Subtotal']],
      body: detalleRows,
      startY: currentY,
    });

    currentY = doc.lastAutoTable.finalY + 10;

    // 🧾 Tabla: Impuestos detallados
    if (datosTablaTax.length > 0) {
      autoTable(doc, {
        head: [['ID', 'Nombre', 'Monto', 'Estado']],
        body: datosTablaTax.map((tax) => [
          tax.int_tax_id || 'N/A',
          getTaxName(tax.int_tax_id) || 'No definido',
          `$${Number(tax.int_tax_amount).toFixed(2)}`,
          tax.int_state ? 'Activo' : 'Inactivo',
        ]),
        startY: currentY,
      });
      currentY = doc.lastAutoTable.finalY + 10;
    }

    // 🧾 Tabla: Métodos de pago
    if (datosTablaPagos.length > 0) {
      autoTable(doc, {
        head: [['Método de Pago', 'Monto', 'Referencia']],
        body: datosTablaPagos.map((p) => [
          getPaymentMethodName(p.inp_payment_method_id) || 'No definido',
          `$${Number(p.inp_amount).toFixed(2)}`,
          p.inp_reference || 'N/A',
        ]),
        startY: currentY,
      });
      currentY = doc.lastAutoTable.finalY + 10;
    }

    // ✅ Totales al final
    doc.setFontSize(10);
    doc.text(`Subtotal: ${formatoMoneda(invoice?.inv_subtotal)}`, 14, currentY);
    doc.text(`Descuento: ${formatoMoneda(invoice?.inv_discount)}`, 14, (currentY += 6));
    doc.text(`Impuestos: ${formatoMoneda(invoice?.inv_tax)}`, 14, (currentY += 6));
    doc.text(`Total: ${formatoMoneda(invoice?.inv_grand_total)}`, 14, (currentY += 6));

    // 💾 Guardar PDF
    doc.save(`factura_${invoice?.inv_number || 'CERAGEN'}.pdf`);
  };

  // 📥 FUNCIÓN: Cargar productos
  const loadProducts = async () => {
    console.log('🔄 Iniciando carga de productos...');

    try {
      const headers = getRequestHeaders();
      if (!headers) return;

      const response = await fetch('http://127.0.0.1:5000/admin/products/list', {
        method: 'GET',
        headers: headers,
      });

      console.log('📡 Respuesta productos - Status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Error en respuesta productos:', errorText);
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      const data = await response.json();
      console.log('✅ Datos de productos recibidos:', data);

      if (data.result && Array.isArray(data.data)) {
        setProducts(data.data);
        setDebugInfo((prev) => ({ ...prev, productsLoaded: data.data.length }));
        console.log(`✅ ${data.data.length} productos cargados`);
      } else {
        console.warn('⚠️ Respuesta productos sin datos válidos');
        setProducts([]);
      }
    } catch (error) {
      console.error('❌ Error cargando productos:', error);
      showSnackbar(`Error al cargar productos: ${error.message}`, 'warning');
      setProducts([]);
    }
  };

  // 📥 FUNCIÓN: Cargar pacientes
  const loadPatients = async () => {
    console.log('🔄 Iniciando carga de pacientes...');

    try {
      const headers = getRequestHeaders();
      if (!headers) return;

      const response = await fetch('http://127.0.0.1:5000/admin/patients/list', {
        method: 'GET',
        headers: headers,
      });

      console.log('📡 Respuesta pacientes - Status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Error en respuesta pacientes:', errorText);
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      const data = await response.json();
      console.log('✅ Datos de pacientes recibidos:', data);

      if (data.result && data.data && Array.isArray(data.data.data)) {
        setPatients(data.data.data);
        setDebugInfo((prev) => ({ ...prev, patientsLoaded: data.data.data.length }));
        console.log(`✅ ${data.data.data.length} pacientes cargados`);
      } else {
        console.warn('⚠️ Respuesta pacientes sin datos válidos');
        setPatients([]);
      }
    } catch (error) {
      console.error('❌ Error cargando pacientes:', error);
      showSnackbar(`Error al cargar pacientes: ${error.message}`, 'warning');
      setPatients([]);
    }
  };

  // 📥 FUNCIÓN: Cargar personas
  const loadPersonas = async () => {
    console.log('🔄 Iniciando carga de personas...');

    try {
      const headers = getRequestHeaders();
      if (!headers) {
        console.error('❌ No se pudieron obtener headers válidos');
        return;
      }

      const response = await fetch('http://127.0.0.1:5000/admin/persons/list', {
        method: 'GET',
        headers: headers,
        mode: 'cors',
        cache: 'no-cache',
      });

      console.log('📡 Status de respuesta personas:', response.status);

      if (response.ok && response.status === 200) {
        const data = await response.json();
        console.log('✅ Respuesta completa del backend:', data);

        if (data.result === true) {
          let personsArray = null;

          // Manejar estructura anidada
          if (data.data && Array.isArray(data.data)) {
            personsArray = data.data;
          } else if (data.data && data.data.data && Array.isArray(data.data.data)) {
            if (data.data.result === true) {
              personsArray = data.data.data;
            } else {
              console.error('❌ Resultado interno es false:', data.data.message);
              showSnackbar(
                `Error interno del servidor: ${data.data.message || 'Sin mensaje'}`,
                'error',
              );
              setPersonas([]);
              return;
            }
          } else {
            console.error('❌ Estructura de datos no reconocida');
            showSnackbar('Error: Estructura de datos no reconocida del servidor', 'error');
            setPersonas([]);
            return;
          }

          if (personsArray && Array.isArray(personsArray)) {
            setPersonas(personsArray);
            setDebugInfo((prev) => ({ ...prev, personsLoaded: personsArray.length }));
            console.log('✅ Personas asignadas al estado correctamente');
            showSnackbar(`${personsArray.length} personas cargadas correctamente`, 'success');
          } else {
            console.error('❌ No se pudo obtener array válido de personas');
            setPersonas([]);
            showSnackbar('Error: No se encontraron datos válidos de personas', 'error');
          }
        } else {
          console.error('❌ Result principal es false:', data.message);
          setPersonas([]);
          showSnackbar(`Error del servidor: ${data.message || 'Sin mensaje de error'}`, 'error');
        }
      } else {
        const errorText = await response.text();
        console.error('❌ Error HTTP en personas:', {
          status: response.status,
          statusText: response.statusText,
          errorText: errorText,
        });

        if (response.status === 401 || response.status === 403) {
          showSnackbar('Error de autenticación. Token inválido o expirado.', 'error');
          localStorage.removeItem('token');
          setTimeout(() => (window.location.href = '/auth/login'), 2000);
        } else {
          showSnackbar(`Error HTTP ${response.status}: ${errorText}`, 'error');
        }

        setPersonas([]);
      }
    } catch (error) {
      console.error('❌ Error COMPLETO en loadPersons:', error);

      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        showSnackbar('Error de red. Verifique la conexión con el backend.', 'error');
      } else if (error.name === 'SyntaxError') {
        showSnackbar('Error de formato en respuesta del servidor.', 'error');
      } else {
        showSnackbar(`Error inesperado: ${error.message}`, 'error');
      }

      setPersonas([]);
    }
  };

  // 📥 FUNCIÓN: Cargar clientes
  const loadClients = async () => {
    console.log('🔄 Iniciando carga de clientes...');

    try {
      const headers = getRequestHeaders();
      if (!headers) {
        console.error('❌ No se pudieron obtener headers válidos');
        return;
      }

      const response = await fetch('http://127.0.0.1:5000/admin/clients/list', {
        method: 'GET',
        headers: headers,
        mode: 'cors',
        cache: 'no-cache',
      });

      console.log('📡 Status de respuesta clientes:', response.status);

      if (response.ok && response.status === 200) {
        const data = await response.json();
        console.log('✅ Respuesta completa del backend:', data);

        if (data.result === true) {
          let clientsArray = null;

          // Manejar estructura anidada
          if (data.data && Array.isArray(data.data)) {
            clientsArray = data.data;
          } else if (data.data && data.data.data && Array.isArray(data.data.data)) {
            if (data.data.result === true) {
              clientsArray = data.data.data;
            } else {
              console.error('❌ Resultado interno es false:', data.data.message);
              showSnackbar(
                `Error interno del servidor: ${data.data.message || 'Sin mensaje'}`,
                'error',
              );
              setClients([]);
              return;
            }
          } else {
            console.error('❌ Estructura de datos no reconocida');
            showSnackbar('Error: Estructura de datos no reconocida del servidor', 'error');
            setClients([]);
            return;
          }

          if (clientsArray && Array.isArray(clientsArray)) {
            setClients(clientsArray);
            setDebugInfo((prev) => ({ ...prev, clientsLoaded: clientsArray.length }));
            console.log('✅ clientes asignadas al estado correctamente');
            showSnackbar(`${clientsArray.length} clientes cargadas correctamente`, 'success');
          } else {
            console.error('❌ No se pudo obtener array válido de clientes');
            setClients([]);
            showSnackbar('Error: No se encontraron datos válidos de clientes', 'error');
          }
        } else {
          console.error('❌ Result principal es false:', data.message);
          setClients([]);
          showSnackbar(`Error del servidor: ${data.message || 'Sin mensaje de error'}`, 'error');
        }
      } else {
        const errorText = await response.text();
        console.error('❌ Error HTTP en clientes:', {
          status: response.status,
          statusText: response.statusText,
          errorText: errorText,
        });

        if (response.status === 401 || response.status === 403) {
          showSnackbar('Error de autenticación. Token inválido o expirado.', 'error');
          localStorage.removeItem('token');
          setTimeout(() => (window.location.href = '/auth/login'), 2000);
        } else {
          showSnackbar(`Error HTTP ${response.status}: ${errorText}`, 'error');
        }

        setClients([]);
      }
    } catch (error) {
      console.error('❌ Error COMPLETO en loadPersons:', error);

      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        showSnackbar('Error de red. Verifique la conexión con el backend.', 'error');
      } else if (error.name === 'SyntaxError') {
        showSnackbar('Error de formato en respuesta del servidor.', 'error');
      } else {
        showSnackbar(`Error inesperado: ${error.message}`, 'error');
      }

      setClients([]);
    }
  };

  // 📨 Función para mostrar mensajes
  const showSnackbar = (message, severity) => {
    setSnackbar({ open: true, message, severity });
  };

  const getClientFullName = (clientId) => {
    const person = clients.find((p) => p.cli_id === clientId);
    return person ? `${person.cli_name} ${person.cli_identification}` : 'Sin datos de persona';
  };

  const getPacientFullName = (patientId) => {
    const paciente = patients.find((p) => p.pat_id === patientId);
    return paciente ? getPersonFullName(paciente.pat_person_id) : 'Sin datos de paciente';
  };

  const getPersonFullName = (id) => {
    const person = personas.find((p) => p.per_id === id);
    return person ? `${person.per_names} ${person.per_surnames}` : 'Sin datos de persona';
  };

  const getProductName = (id) => {
    const product = products.find((p) => p.pro_id === id);
    return product ? `${product.pro_name}` : 'Sin datos de producto';
  };

  const getTaxName = (id) => {
    const tax = taxes.find((p) => p.tax_id === id);
    return tax ? `${tax.tax_name} - ${tax.tax_percentage}` : 'Sin datos de producto';
  };

  const getPaymentMethodName = (id) => {
    const payment = paymentsTypes.find((p) => p.pme_id === id);
    return payment ? `${payment.pme_name}` : 'Sin datos de método de pago';
  };

  const formatoMoneda = (valor) =>
    new Intl.NumberFormat('es-EC', {
      style: 'currency',
      currency: 'USD',
    }).format(valor);

  const formatoFecha = (fecha) =>
    new Date(fecha).toLocaleDateString('es-EC', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

  return (
    <PageContainer
      title="Gestión de facturas"
      description="Administración de facturas del sistema CERAGEN"
    >
      {/* 🍞 Breadcrumb */}
      <Breadcrumb title="Gestión de Facturas" items={BCrumb} />

      {/* 🎯 Card Principal */}
      <Paper sx={{ p: 3 }}>
        {/* 🚨 Panel de Debug - Solo en desarrollo */}
        {process.env.NODE_ENV === 'development' && (
          <Alert severity="info" sx={{ mb: 3 }}>
            <Typography variant="h6" sx={{ mb: 1 }}>
              🔍 Información de Debug
            </Typography>
            <Typography variant="body2">
              • Token existe: {debugInfo.tokenExists ? '✅ Sí' : '❌ No'}
              <br />• Longitud token: {debugInfo.tokenLength} caracteres
              <br />• Facturas cargadas: {debugInfo.invoicesLoaded}
              <br />• Pacientes cargados: {debugInfo.patientsLoaded}
              <br />• Clientes cargados: {debugInfo.clientsLoaded}
              <br />• Productos cargados: {debugInfo.productsLoaded}
              <br />• Impuestos cargados: {debugInfo.taxesLoaded}
              <br />• Pagos cargados: {debugInfo.paymentsLoaded}
              <br />• Última carga: {debugInfo.lastLoad || 'Nunca'}
            </Typography>
            <Box sx={{ mt: 2 }}>
              <Button size="small" onClick={loadInitialData} startIcon={<IconRefresh />}>
                Recargar Todo
              </Button>
              <Button size="small" onClick={loadInvoice} sx={{ ml: 1 }} startIcon={<IconUsers />}>
                Solo facturas
              </Button>
            </Box>
          </Alert>
        )}

        {/* 🎯 Header con acciones */}
        <Box sx={{ mb: 3 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={2}>
            <Box>
              <Typography
                variant="h4"
                sx={{ mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}
              >
                <IconUsers size={28} />
                Vista de la factura con id: {id}
              </Typography>
              <Typography variant="subtitle1" color="textSecondary">
                Visualiza la factura del sistema de Centro Médico CERAGEN
              </Typography>
            </Box>

            <Stack direction="row" spacing={2}>
              <Tooltip title="Actualizar datos">
                <IconButton onClick={loadInitialData} disabled={loading} color="primary">
                  <IconRefresh />
                </IconButton>
              </Tooltip>
            </Stack>
          </Stack>
        </Box>

        {/* 📊 Indicador de carga global */}
        {loading && (
          <Box sx={{ mb: 2 }}>
            <LinearProgress />
            <Typography variant="caption" color="textSecondary" sx={{ mt: 1, display: 'block' }}>
              Cargando datos de la factura...
            </Typography>
          </Box>
        )}

        <Grid container spacing={3} sx={{ mt: 1 }}>
          {/* ✅ CAMPO: ID (solo en view) */}
          <Grid item xs={12}>
            <CustomFormLabel htmlFor="inv_id">ID:</CustomFormLabel>
            <CustomTextField
              disabled
              id="inv_id"
              fullWidth
              value={invoice?.inv_id || ''}
              variant="outlined"
              error={!!errors.invoice?.inv_id}
              helperText={errors.invoice?.inv_id || 'Este Id único para esta factura'}
            />
          </Grid>

          {/* ✅ CAMPO: Numero de factura*/}
          <Grid item xs={12}>
            <CustomFormLabel htmlFor="inv_number">Número de factura *</CustomFormLabel>
            <CustomTextField
              id="inv_number"
              disabled
              value={invoice?.inv_number || ''}
              type="number"
              fullWidth
              variant="outlined"
              error={!!errors.invoice?.inv_number}
              helperText={
                errors.invoice?.inv_number || 'Se usa para verificar el número de la factura'
              }
            />
          </Grid>

          {/* ✅ CAMPO: Cliente */}
          <Grid item xs={12}>
            <CustomFormLabel htmlFor="inv_client_id">Cliente</CustomFormLabel>
            <CustomTextField
              disabled
              id="inv_client_id"
              fullWidth
              value={getClientFullName(invoice?.inv_client_id)}
              variant="outlined"
            />
          </Grid>

          {/* ✅ CAMPO: Paciente */}
          <Grid item xs={12}>
            <CustomFormLabel htmlFor="inv_client_id">Cliente</CustomFormLabel>
            <CustomTextField
              disabled
              id="inv_client_id"
              fullWidth
              value={getPacientFullName(invoice?.inv_patient_id)}
              variant="outlined"
            />
          </Grid>

          {/* ✅ CAMPO: Tabla de Detalles */}
          <Grid item xs={12}>
            <Paper variant="outlined">
              <TableContainer>
                <Table aria-label="tabla de detalles de factura" sx={{ whiteSpace: 'nowrap' }}>
                  <TableHead>
                    <TableRow>
                      <TableCell>
                        <Typography variant="h6">ID Producto</Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="h6">Nombre</Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="h6">Cantidad</Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="h6">Precio Unitario</Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="h6">Cantidad de sesiones</Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="h6">Subtotal</Typography>
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {datosTablaDetails.map((prod, index) => (
                      <TableRow key={index}>
                        <TableCell>
                          <Typography variant="h6" fontWeight="600">
                            {prod.ind_product_id}
                          </Typography>
                        </TableCell>

                        <TableCell>
                          <Typography variant="h6" fontWeight="600">
                            {getProductName(prod.ind_product_id)}
                          </Typography>
                        </TableCell>

                        <TableCell>
                          <Typography variant="body2">{prod.ind_quantity}</Typography>
                        </TableCell>

                        <TableCell>
                          <Typography variant="body2">
                            ${Number(prod.ind_unit_price).toFixed(2)}
                          </Typography>
                        </TableCell>

                        <TableCell>
                          {/* No hay dato en la respuesta para sesiones, ponemos guion */}
                          <Typography variant="body2">-</Typography>
                        </TableCell>

                        <TableCell>
                          <Typography variant="body2">
                            ${Number(prod.ind_quantity * prod.ind_unit_price).toFixed(2)}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          </Grid>

          {/* ✅ CAMPO: Tabla de Impuestos */}
          <Grid item xs={12}>
            <Paper variant="outlined">
              <TableContainer>
                <Table aria-label="tabla de impuestos" sx={{ whiteSpace: 'nowrap' }}>
                  <TableHead>
                    <TableRow>
                      <TableCell>
                        <Typography variant="h6">ID Impuesto</Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="h6">Nombre - Porcentaje</Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="h6">Monto</Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="h6">Estado</Typography>
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {datosTablaTax.map((tax, index) => (
                      <TableRow key={index}>
                        <TableCell>
                          <Typography variant="h6" fontWeight="600">
                            {tax.int_tax_id || 'ID no encontrado'}
                          </Typography>
                        </TableCell>

                        <TableCell>
                          <Typography variant="h6" fontWeight="600">
                            {getTaxName(tax.int_tax_id) || 'Nombre no encontrado'}
                          </Typography>
                        </TableCell>

                        <TableCell>
                          <Typography variant="body2">
                            ${Number(tax.int_tax_amount).toFixed(2)}
                          </Typography>
                        </TableCell>

                        <TableCell>
                          <Typography variant="body2">
                            {tax.int_state ? 'Activo' : 'Inactivo'}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          </Grid>

          {/* ✅ CAMPO: Tabla de Pagos */}
          <Grid item xs={12}>
            <Paper variant="outlined">
              <TableContainer>
                <Table aria-label="tabla de pagos" sx={{ whiteSpace: 'nowrap' }}>
                  <TableHead>
                    <TableRow>
                      {/*                       <TableCell>
                        <Typography variant="h6">Id del método de pago</Typography>
                      </TableCell> */}
                      <TableCell>
                        <Typography variant="h6">Método de pago</Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="h6">Monto</Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="h6">Referencia</Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="h6">Ruta del Comprobante</Typography>
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {datosTablaPagos.map((pay, index) => (
                      <TableRow key={index}>
                        {/*                         <TableCell>
                          <Stack direction="row" spacing={2} alignItems="center">
                            <Typography variant="h6" fontWeight="600">
                              {pay?.inp_payment_method_id || 'ID no encontrado'}
                            </Typography>
                          </Stack>
                        </TableCell> */}

                        <TableCell>
                          <Stack direction="row" spacing={2} alignItems="center">
                            <Typography variant="h6" fontWeight="600">
                              {getPaymentMethodName(pay?.inp_payment_method_id) ||
                                'Método no encontrado'}
                            </Typography>
                          </Stack>
                        </TableCell>

                        <TableCell>
                          <Typography variant="body2">
                            ${Number(pay?.inp_amount).toFixed(2)}
                          </Typography>
                        </TableCell>

                        <TableCell>
                          <Typography variant="body2">{pay?.inp_reference}</Typography>
                        </TableCell>

                        {/*                         <TableCell>
                          <Typography variant="body2">{pay?.inp_proof_image_path}</Typography>
                        </TableCell> */}

                        <TableCell>
                          {pay?.inp_proof_image_path ? (
                            <a
                              href={`http://127.0.0.1:5000${pay.inp_proof_image_path}`}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <img
                                src={`http://127.0.0.1:5000${pay.inp_proof_image_path}`}
                                alt="Comprobante"
                                style={{
                                  width: 60,
                                  height: 60,
                                  objectFit: 'cover',
                                  borderRadius: 4,
                                }}
                              />
                            </a>
                          ) : (
                            <Typography variant="body2">Sin comprobante</Typography>
                          )}
                        </TableCell>

                        {/*                           <TableCell>
                            <Typography variant="body2">
                              ${Number(tax?.monto).toFixed(2)}
                            </Typography>
                          </TableCell> */}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          </Grid>

          {/* ✅ CAMPO: Subtotal inv_subtotal*/}
          <Grid item xs={12}>
            <CustomFormLabel htmlFor="inv_subtotal">Subtotal *</CustomFormLabel>
            <CustomTextField
              id="inv_subtotal"
              disabled
              value={formatoMoneda(invoice?.inv_subtotal)}
              fullWidth
              variant="outlined"
              error={!!errors.invoice?.inv_subtotal}
              helperText={errors.invoice?.inv_subtotal || 'Se usa para el subtotal de la factura'}
            />
          </Grid>

          {/* ✅ CAMPO: Descuento inv_discount*/}
          <Grid item xs={12}>
            <CustomFormLabel htmlFor="inv_discount">Descuento *</CustomFormLabel>
            <CustomTextField
              id="inv_discount"
              disabled
              fullWidth
              value={formatoMoneda(invoice?.inv_discount)}
              variant="outlined"
              error={!!errors.invoice?.inv_discount}
              helperText={
                errors.invoice?.inv_discount || 'Se usa para el descuento aplicado a la factura'
              }
            />
          </Grid>

          {/* ✅ CAMPO: Impuestos aplicados*/}
          <Grid item xs={12}>
            <CustomFormLabel htmlFor="inv_tax">Total de impuestos aplicados *</CustomFormLabel>
            <CustomTextField
              id="inv_tax"
              disabled
              value={formatoMoneda(invoice?.inv_tax)}
              fullWidth
              placeholder="Este campo se llena automáticamente con los impuestos"
              variant="outlined"
              error={!!errors.invoice?.inv_tax}
              helperText={
                errors.invoice?.inv_tax ||
                'Se usa para el total de impuestos aplicados a la factura'
              }
            />
          </Grid>

          {/* ✅ CAMPO: Descuento inv_grand_total*/}
          <Grid item xs={12}>
            <CustomFormLabel htmlFor="inv_grand_total">Total *</CustomFormLabel>
            <CustomTextField
              id="inv_grand_total"
              disabled
              fullWidth
              value={formatoMoneda(invoice?.inv_grand_total)}
              placeholder="Este campo se llena automaticamente con el total a pagar de la factura"
              variant="outlined"
              error={!!errors.invoice?.inv_grand_total}
              helperText={
                errors.invoice?.inv_grand_total || 'Se usa para el total a pagar de la factura'
              }
            />
          </Grid>

          <Grid item xs={12}>
            <Stack direction="row" spacing={2}>
              <Button variant="contained" onClick={() => navigate(-1)}>
                Volver
              </Button>
              <Button variant="outlined" color="secondary" onClick={exportToPDF}>
                Exportar como PDF
              </Button>
            </Stack>
          </Grid>
        </Grid>
      </Paper>

      {/* 📨 Snackbar para mensajes */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          variant="filled"
          sx={{
            '& .MuiAlert-message': {
              fontSize: '0.875rem',
              fontWeight: 500,
            },
          }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </PageContainer>
  );
};

export default InvoiceView;
