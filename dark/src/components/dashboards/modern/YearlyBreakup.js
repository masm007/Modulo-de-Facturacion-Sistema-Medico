import React, { useState, useEffect } from 'react';
import Chart from 'react-apexcharts';
import { useTheme } from '@mui/material/styles';
import { Grid, Stack, Typography, Avatar, Box, CircularProgress } from '@mui/material';
import { IconArrowUpLeft } from '@tabler/icons';

import DashboardCard from '../../shared/DashboardCard';

const YearlyBreakup = () => {
  const theme = useTheme();
  const primary = theme.palette.primary.main;
  const primarylight = theme.palette.primary.light;
  const successlight = theme.palette.success.light;

  // --- Estados para manejar los datos dinámicos ---
  const [currentIncome, setCurrentIncome] = useState(0);
  const [progressPercentage, setProgressPercentage] = useState(0);
  const [chartSeries, setChartSeries] = useState([0, 100]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const goal = 10000; // Meta fija de $10,000

  useEffect(() => {
  const fetchIncomeData = async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem('token');

      if (!token) {
        setError('Debes iniciar sesión para ver esta información');
        setChartSeries([0, goal]);
        return;
      }

      const response = await fetch('http://127.0.0.1:5000/admin/invoice/payment/total_income', {
        headers: {
          'Content-Type': 'application/json',
          'tokenapp': token
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'No se pudo obtener la información de ingresos');
      }

      const data = await response.json();
      const income = data?.data?.total_income || 0;

      const remaining = Math.max(0, goal - income);
      const percentage = (income / goal) * 100;

      setCurrentIncome(income);
      setProgressPercentage(percentage);
      setChartSeries([income, remaining]);
      setError(null);
    } catch (err) {
      setError(err.message);
      setChartSeries([0, goal]);
      console.error("Error fetching income data:", err);
    } finally {
      setLoading(false);
    }
  };

  fetchIncomeData();
}, [goal]);

  const optionscolumnchart = {
    chart: {
      type: 'donut',
      fontFamily: "'Plus Jakarta Sans', sans-serif;",
      foreColor: '#adb0bb',
      toolbar: {
        show: false,
      },
      height: 155,
    },
    colors: [primary, primarylight], // Colores para "Ingreso Actual" y "Falta"
    plotOptions: {
      pie: {
        startAngle: 0,
        endAngle: 360,
        donut: {
          size: '75%',
          background: 'transparent',
        },
      },
    },
    tooltip: {
      enabled: false,
    },
    stroke: {
      show: false,
    },
    dataLabels: {
      enabled: false,
    },
    legend: {
      show: false,
    },
    responsive: [
      {
        breakpoint: 991,
        options: {
          chart: {
            width: 120,
          },
        },
      },
    ],
  };

  return (
    <DashboardCard title={`Meta del Año ${new Date().getFullYear()} 💰`}>
      {loading ? (
        <Box display="flex" justifyContent="center" alignItems="center" sx={{ height: 200 }}>
            <CircularProgress />
        </Box>
      ) : error ? (
        <Typography color="error" sx={{ textAlign: 'center', mt: 4 }}>
          Error: {error}
        </Typography>
      ) : (
        <Grid container spacing={3}>
          {/* Meta */}
          <Grid item xs={7} sm={7}>
            <Typography variant="h3" fontWeight="700">
              ${goal.toLocaleString('en-US')}
            </Typography>
            <Stack direction="row" spacing={1} mt={1} alignItems="center">
              <Avatar sx={{ bgcolor: successlight, width: 27, height: 27 }}>
                <IconArrowUpLeft width={20} color="#39B69A" />
              </Avatar>
              <Typography variant="subtitle2" fontWeight="600">
                +{progressPercentage.toFixed(1)}%
              </Typography>
              <Typography variant="subtitle2" color="textSecondary">
                de la meta
              </Typography>
            </Stack>
            <Stack spacing={3} mt={5} direction="row">
  <Stack direction="row" spacing={1} alignItems="center">
    <Avatar sx={{ width: 9, height: 9, bgcolor: primary, svg: { display: 'none' } }}></Avatar>
    <Typography variant="subtitle2" color="textSecondary">
      Ingreso Actual (${currentIncome.toFixed(2)})
    </Typography>
  </Stack>
  <Stack direction="row" spacing={1} alignItems="center">
    <Avatar sx={{ width: 9, height: 9, bgcolor: primarylight, svg: { display: 'none' } }}></Avatar>
    <Typography variant="subtitle2" color="textSecondary">
      Falta ${Math.max(0, goal - currentIncome).toFixed(2)}
    </Typography>
  </Stack>
</Stack>
          </Grid>
          {/* Gráfico */}
          <Grid item xs={5} sm={5}>
            <Chart
              options={optionscolumnchart}
              series={chartSeries}
              type="donut"
              height="155px"
            />
          </Grid>
        </Grid>
      )}
    </DashboardCard>
  );
};

export default YearlyBreakup;