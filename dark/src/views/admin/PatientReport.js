import React, { useState, useEffect } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  Typography, Box, Table, TableBody, TableCell, TableHead, TableRow, Paper,
  TableContainer, Stack, Button, Select, MenuItem, FormControl, InputLabel, CircularProgress, Grid, Tooltip
} from '@mui/material';
import { IconDownload, IconFilter } from '@tabler/icons';

const PatientReport = () => {
  const [patients, setPatients] = useState([]);
  const [clients, setClients] = useState([]);
  const [estado, setEstado] = useState('');
  const [cliente, setCliente] = useState('');
  const [loading, setLoading] = useState(false);

  const getAuthToken = () => localStorage.getItem('token');
  const getRequestHeaders = () => {
    const token = getAuthToken();
    if (!token) return null;
    return {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      tokenapp: token,
    };
  };

  const loadClients = async () => {
    try {
      const headers = getRequestHeaders();
      if (!headers) return;
      const response = await fetch('http://127.0.0.1:5000/admin/clients/list', { method: 'GET', headers });
      const data = await response.json();
      if (data.result && data.data?.result && Array.isArray(data.data.data)) {
        setClients(data.data.data);
      } else {
        setClients([]);
      }
    } catch {
      setClients([]);
    }
  };

  const fetchReport = async () => {
    setLoading(true);
    try {
      let url = 'http://127.0.0.1:5000/admin/patients/report?';
      if (estado) url += `estado=${estado}&`;
      if (cliente) url += `cliente=${cliente}&`;
      const headers = getRequestHeaders();
      if (!headers) return;
      const response = await fetch(url, { headers });
      const data = await response.json();
      console.log("✅ Datos recibidos del backend:", data);

      if (data.result && Array.isArray(data.data)) {
        setPatients(data.data);
      } else {
        console.warn("⚠️ El backend no devolvió un arreglo:", data);
        setPatients([]);
      }
    } catch (error) {
      console.error("❌ Error al obtener reporte:", error);
      setPatients([]);
    }
    setLoading(false);
  };

  const exportPDF = () => {
  const doc = new jsPDF();
  doc.text('Reporte de Pacientes', 14, 10);

  const tableColumn = ['ID', 'Cédula', 'Cliente', 'Emergencia', 'Estado'];
  const tableRows = [];

  patients.forEach(p => {
    const rowData = [
      p.pat_id,
      p.pat_code,
      p.pat_client_id,
      `${p.pat_emergency_contact_name || 'N/A'} (${p.pat_emergency_contact_phone || 'N/A'})`,
      p.pat_state ? 'Activo' : 'Inactivo',
    ];
    tableRows.push(rowData);
  });

  // 👇 ESTA ES LA FORMA CORRECTA
  autoTable(doc, {
    startY: 20,
    head: [tableColumn],
    body: tableRows,
  });

  doc.save(`reporte_pacientes_${new Date().toISOString().slice(0, 10)}.pdf`);
};


  useEffect(() => {
    loadClients();
    fetchReport();
    // eslint-disable-next-line
  }, []);

  useEffect(() => {
    fetchReport();
    // eslint-disable-next-line
  }, [estado, cliente]);

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>Reporte de Pacientes</Typography>
      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={4}>
            <FormControl fullWidth>
              <InputLabel>Estado</InputLabel>
              <Select
                value={estado}
                label="Estado"
                onChange={e => setEstado(e.target.value)}
              >
                <MenuItem value="">Todos</MenuItem>
                <MenuItem value="activo">Activos</MenuItem>
                <MenuItem value="inactivo">Inactivos</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={4}>
            <FormControl fullWidth>
              <InputLabel>Cliente</InputLabel>
              <Select
                value={cliente}
                label="Cliente"
                onChange={e => setCliente(e.target.value)}
              >
                <MenuItem value="">Todos</MenuItem>
                {clients.map(cli => (
                  <MenuItem key={cli.cli_id} value={cli.cli_id}>
                    {cli.cli_name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={4}>
            <Stack direction="row" spacing={1}>
              <Tooltip title="Limpiar filtros">
                <Button
                  variant="outlined"
                  startIcon={<IconFilter />}
                  onClick={() => { setEstado(''); setCliente(''); }}
                >
                  Limpiar
                </Button>
              </Tooltip>
              <Tooltip title="Exportar a PDF">
                <span>
                  <Button
                    variant="outlined"
                    startIcon={<IconDownload />}
                    onClick={exportPDF}
                    disabled={patients.length === 0}
                  >
                    Exportar
                  </Button>
                </span>
              </Tooltip>
            </Stack>
          </Grid>
        </Grid>
      </Paper>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Paciente ID</TableCell>
              <TableCell>Cédula</TableCell>
              <TableCell>Cliente</TableCell>
              <TableCell>Contacto Emergencia</TableCell>
              <TableCell>Estado</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={5} align="center">
                  <CircularProgress />
                </TableCell>
              </TableRow>
            ) : patients.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} align="center">
                  No hay datos para mostrar.
                </TableCell>
              </TableRow>
            ) : (
              patients.map((p) => (
                <TableRow key={p.pat_id}>
                  <TableCell>{p.pat_id}</TableCell>
                  <TableCell>{p.pat_code}</TableCell>
                  <TableCell>{p.pat_client_id}</TableCell>
                  <TableCell>
                    {p.pat_emergency_contact_name || 'N/A'}<br />
                    <small>{p.pat_emergency_contact_phone || 'N/A'}</small>
                  </TableCell>
                  <TableCell>{p.pat_state ? 'Activo' : 'Inactivo'}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default PatientReport;
