import React, { useEffect, useState } from 'react';
import Chart from 'react-apexcharts';
import { useTheme } from '@mui/material/styles';
import { MenuItem, Grid, Stack, Typography, Button, Avatar, Box, CircularProgress, Alert } from '@mui/material';
import { IconGridDots } from '@tabler/icons';
import DashboardCard from '../../shared/DashboardCard';
import CustomSelect from '../../forms/theme-elements/CustomSelect';

// NUEVO ENDPOINT (debes crearlo también en el backend): /admin/persons/statistics
const PERSON_STATS_ENDPOINT = 'http://127.0.0.1:5000/admin/persons/statistics';

const RevenueUpdates = () => {
  const [period, setPeriod] = useState('week');
  const [stats, setStats] = useState({
    week: 0,
    month: 0,
    year: 0,
  });
  const [loading, setLoading] = useState(true);
  const [debug, setDebug] = useState({ error: '', response: null, raw: null });

  const theme = useTheme();
  const primary = theme.palette.primary.main;
  const secondary = theme.palette.secondary.main;

  const getAuthToken = () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setDebug((prev) => ({ ...prev, error: 'No token found in localStorage' }));
      }
      return token;
    } catch (err) {
      setDebug((prev) => ({ ...prev, error: 'Error accessing localStorage' }));
      return null;
    }
  };

  const fetchPersonStats = async () => {
    setLoading(true);
    setDebug({ error: '', response: null, raw: null });
    try {
      const token = getAuthToken();
      if (!token) {
        setLoading(false);
        return;
      }
      const response = await fetch(PERSON_STATS_ENDPOINT, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          tokenapp: token,
        },
      });
      // --- DEBUG ---
      // console.log('fetch response:', response);
      const text = await response.text();
      // console.log('raw response text:', text);
      let data;
      try {
        data = JSON.parse(text);
        // console.log('parsed data:', data);
      } catch {
        setDebug((prev) => ({ ...prev, error: 'Respuesta no es JSON', raw: text }));
        setLoading(false);
        // console.log('Error: response is not JSON');
        return;
      }
      setDebug((prev) => ({ ...prev, response: data, raw: text }));

      // --- Más DEBUG ---
      // console.log('data.result:', data.result);
      // console.log('data.data:', data.data);

      if (data && data.result && data.data) {
        setStats({
          week: data.data.week || 0,
          month: data.data.month || 0,
          year: data.data.year || 0,
        });
        // console.log('Stats set:', {
        //   week: data.data.week || 0,
        //   month: data.data.month || 0,
        //   year: data.data.year || 0,
        // });
      } else {
        setDebug((prev) => ({
          ...prev,
          error: 'Estructura inesperada en la respuesta del servidor',
        }));
        // console.log('Estructura inesperada en la respuesta:', data);
      }
    } catch (error) {
      setDebug((prev) => ({ ...prev, error: error.message }));
      // console.log('Catch error:', error.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchPersonStats();
    // eslint-disable-next-line
  }, []);

  const chartData = [
    {
      name: 'Total Personas',
      data: [stats.week, stats.month, stats.year],
    },
  ];

  const chartOptions = {
    chart: {
      type: 'bar',
      fontFamily: "'Plus Jakarta Sans', sans-serif;",
      foreColor: '#adb0bb',
      toolbar: { show: true },
      height: 370,
      stacked: false,
    },
    colors: [primary],
    plotOptions: {
      bar: {
        horizontal: false,
        barHeight: '60%',
        columnWidth: '40%',
        borderRadius: [6],
        borderRadiusApplication: 'end',
      },
    },
    dataLabels: {
      enabled: true,
    },
    legend: { show: false },
    grid: {
      borderColor: 'rgba(0,0,0,0.1)',
      strokeDashArray: 3,
      xaxis: { lines: { show: false } },
    },
    yaxis: {
      min: 0,
      forceNiceScale: true,
      labels: { formatter: (val) => Math.round(val) },
    },
    xaxis: {
      categories: ['Semana', 'Mes', 'Año'],
      axisBorder: { show: false },
    },
    tooltip: {
      theme: theme.palette.mode === 'dark' ? 'dark' : 'light',
      fillSeriesColor: false,
    },
  };

  let currentValue = 0;
  let currentLabel = '';
  if (period === 'week') {
    currentValue = stats.week;
    currentLabel = 'Esta Semana';
  } else if (period === 'month') {
    currentValue = stats.month;
    currentLabel = 'Este Mes';
  } else {
    currentValue = stats.year;
    currentLabel = 'Este Año';
  }

  // console.log('Render stats:', stats);

  return (
    <DashboardCard
      title="Estadísticas de Personas"
      subtitle="Total de registros por período"
      action={
        <CustomSelect
          labelId="period-dd"
          id="period-dd"
          value={period}
          size="small"
          onChange={(e) => setPeriod(e.target.value)}
        >
          <MenuItem value="week">Semana</MenuItem>
          <MenuItem value="month">Mes</MenuItem>
          <MenuItem value="year">Año</MenuItem>
        </CustomSelect>
      }
    >
      <Grid container spacing={3}>
        <Grid item xs={12} sm={8}>
          <Box className="rounded-bars">
            {loading ? (
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 8 }}>
                <CircularProgress />
                <Typography variant="caption" color="textSecondary" sx={{ mt: 2 }}>
                  Cargando estadísticas...
                </Typography>
              </Box>
            ) : (
              <Chart options={chartOptions} series={chartData} type="bar" height="370px" />
            )}
          </Box>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Stack spacing={3} mt={3}>
            <Stack direction="row" spacing={2} alignItems="center">
              <Box
                width={40}
                height={40}
                bgcolor="primary.light"
                display="flex"
                alignItems="center"
                justifyContent="center"
              >
                <Typography color="primary" variant="h6" display="flex">
                  <IconGridDots width={21} />
                </Typography>
              </Box>
              <Box>
                <Typography variant="h3" fontWeight="700">
                  {currentValue}
                </Typography>
                <Typography variant="subtitle2" color="textSecondary">
                  {currentLabel}
                </Typography>
              </Box>
            </Stack>
          </Stack>
          <Stack spacing={3} my={5}>
            <Stack direction="row" spacing={2}>
              <Avatar sx={{ width: 9, mt: 1, height: 9, bgcolor: primary }}></Avatar>
              <Box>
                <Typography variant="subtitle1" color="textSecondary">
                  Total Semana
                </Typography>
                <Typography variant="h5">{stats.week}</Typography>
              </Box>
            </Stack>
            <Stack direction="row" spacing={2}>
              <Avatar sx={{ width: 9, mt: 1, height: 9, bgcolor: secondary }}></Avatar>
              <Box>
                <Typography variant="subtitle1" color="textSecondary">
                  Total Mes
                </Typography>
                <Typography variant="h5">{stats.month}</Typography>
              </Box>
            </Stack>
            <Stack direction="row" spacing={2}>
              <Avatar
                sx={{
                  width: 9,
                  mt: 1,
                  height: 9,
                  bgcolor: theme.palette.info.main,
                }}
              ></Avatar>
              <Box>
                <Typography variant="subtitle1" color="textSecondary">
                  Total Año
                </Typography>
                <Typography variant="h5">{stats.year}</Typography>
              </Box>
            </Stack>
          </Stack>
          <Button color="primary" variant="contained" fullWidth onClick={fetchPersonStats}>
            Recargar Estadísticas
          </Button>
        </Grid>
      </Grid>

      {/* 
      <Box mt={3}>
        {debug.error && (
          <Alert severity="error">
            <Typography variant="body2">{debug.error}</Typography>
          </Alert>
        )}
        {process.env.NODE_ENV === 'development' && (
          <Alert severity="info">
            <Typography variant="caption">
              <strong>Debug Response:</strong><br />
              {JSON.stringify(debug.response)}
            </Typography>
          </Alert>
        )}
      </Box>
      */}

      <Box mt={3} textAlign="center">
        <Typography variant="caption" color="textSecondary">
          
        </Typography>
      </Box>
    </DashboardCard>
  );
};

export default RevenueUpdates;