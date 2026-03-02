import React, { useState, useEffect } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  Typography, Box, Table, TableBody, TableCell, TableHead, TableRow, Paper,
  TableContainer, Stack, Button, Select, MenuItem, FormControl, InputLabel,
  CircularProgress, Grid, TextField, Tooltip
} from '@mui/material';
import { IconDownload, IconFilter } from '@tabler/icons';

const TherapyTypeReport = () => {
  const [therapies, setTherapies] = useState([]);
  const [estado, setEstado] = useState('');
  const [nombre, setNombre] = useState('');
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

  const fetchReport = async () => {
    setLoading(true);
    try {
      let url = 'http://127.0.0.1:5000/admin/therapy-type/report?';
      if (estado) url += `estado=${estado}&`;
      if (nombre) url += `nombre=${encodeURIComponent(nombre)}&`;

      const headers = getRequestHeaders();
      if (!headers) return;

      const response = await fetch(url, { headers });
      const data = await response.json();

      if (data.result && Array.isArray(data.data)) {
        setTherapies(data.data);
      } else {
        setTherapies([]);
      }
    } catch (error) {
      console.error("Error al obtener reporte de terapias:", error);
      setTherapies([]);
    }
    setLoading(false);
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text('Reporte de Tipos de Terapia', 14, 10);

    const tableColumn = ['ID', 'Nombre', 'Descripción', 'Estado', 'Creado por', 'Fecha'];
    const tableRows = [];

    therapies.forEach(t => {
      const rowData = [
        t.tht_id,
        t.tht_name,
        t.tht_description,
        t.tht_state ? 'Activo' : 'Inactivo',
        t.user_created || '-',
        t.date_created || '-',
      ];
      tableRows.push(rowData);
    });

    autoTable(doc, {
      startY: 20,
      head: [tableColumn],
      body: tableRows,
    });

    doc.save(`reporte_tipos_terapia_${new Date().toISOString().slice(0, 10)}.pdf`);
  };

  useEffect(() => {
    fetchReport();
    // eslint-disable-next-line
  }, []);

  useEffect(() => {
    fetchReport();
    // eslint-disable-next-line
  }, [estado, nombre]);

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>Reporte de Tipos de Terapia</Typography>
      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={4}>
            <TextField
              label="Nombre"
              value={nombre}
              onChange={e => setNombre(e.target.value)}
              fullWidth
            />
          </Grid>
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
            <Stack direction="row" spacing={1}>
              <Tooltip title="Limpiar filtros">
                <Button
                  variant="outlined"
                  startIcon={<IconFilter />}
                  onClick={() => { setEstado(''); setNombre(''); }}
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
                    disabled={therapies.length === 0}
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
              <TableCell>ID</TableCell>
              <TableCell>Nombre</TableCell>
              <TableCell>Descripción</TableCell>
              <TableCell>Estado</TableCell>
              <TableCell>Creado Por</TableCell>
              <TableCell>Fecha</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} align="center">
                  <CircularProgress />
                </TableCell>
              </TableRow>
            ) : therapies.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center">
                  No hay datos para mostrar.
                </TableCell>
              </TableRow>
            ) : (
              therapies.map(t => (
                <TableRow key={t.tht_id}>
                  <TableCell>{t.tht_id}</TableCell>
                  <TableCell>{t.tht_name}</TableCell>
                  <TableCell>{t.tht_description}</TableCell>
                  <TableCell>{t.tht_state ? 'Activo' : 'Inactivo'}</TableCell>
                  <TableCell>{t.user_created}</TableCell>
                  <TableCell>{t.date_created}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default TherapyTypeReport;