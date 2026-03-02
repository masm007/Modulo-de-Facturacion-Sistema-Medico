import React, { useEffect, useState } from 'react';
import Chart from 'react-apexcharts';
import { useTheme } from '@mui/material/styles';
import { Stack, Typography, Avatar, Fab, Box } from '@mui/material';
import { IconArrowDownRight, IconCalendar } from '@tabler/icons';

import DashboardCard from '../../shared/DashboardCard';

const MonthlyEarnings = () => {
  const theme = useTheme();
  const secondary = theme.palette.secondary.main;
  const secondarylight = theme.palette.secondary.light;
  const errorlight = theme.palette.error.light;

  const [loading, setLoading] = useState(true);
  const [monthlyIncome, setMonthlyIncome] = useState([]);
  const [currentMonthIncome, setCurrentMonthIncome] = useState(0);
  const [percentChange, setPercentChange] = useState(0);
  const [error, setError] = useState(null);

  const fetchIncomeData = async () => {
  try {
    setLoading(true);
    setError(null);

    const token = localStorage.getItem('token');
    if (!token) {
      setError('Debes iniciar sesión para ver esta información');
      setLoading(false);
      return;
    }

    const response = await fetch('http://127.0.0.1:5000/admin/invoice/payment/dashboard_income', {
      headers: {
        'Content-Type': 'application/json',
        'tokenapp': token,
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('❌ Error en la respuesta:', errorData);
      throw new Error(errorData.message || 'No se pudo obtener la información');
    }

    const data = await response.json();
    console.log('✅ Respuesta completa del backend:', data);

    const incomes = data?.data?.monthly_income || [];
    const currentIncome = data?.data?.current_month || 0;
    const previousIncome = data?.data?.previous_month || 0;

    console.log('📊 monthly_income:', incomes);
    console.log('📆 current_month:', currentIncome);
    console.log('📉 previous_month:', previousIncome);

    setMonthlyIncome(incomes);
    setCurrentMonthIncome(currentIncome);
    const change = previousIncome === 0 ? 0 : ((currentIncome - previousIncome) / previousIncome) * 100;
    setPercentChange(change);

  } catch (err) {
    console.error('🚨 Error al obtener los datos de ingreso:', err);
    setError(err.message);
    setMonthlyIncome([]);
    setCurrentMonthIncome(0);
    setPercentChange(0);
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    fetchIncomeData();
  }, []);

  const optionscolumnchart = {
    chart: {
      type: 'area',
      fontFamily: "'Plus Jakarta Sans', sans-serif;",
      foreColor: '#adb0bb',
      toolbar: { show: false },
      height: 60,
      sparkline: { enabled: true },
      group: 'sparklines',
    },
    stroke: { curve: 'smooth', width: 2 },
    fill: { colors: [secondarylight], type: 'solid', opacity: 0.05 },
    markers: { size: 0 },
    tooltip: { theme: theme.palette.mode === 'dark' ? 'dark' : 'light', x: { show: false } },
  };

  const seriescolumnchart = [
    {
      name: 'Ganancia Mensual',
      color: secondary,
      data: monthlyIncome.length ? monthlyIncome : [25, 66, 20, 40, 12, 58, 20], // fallback
    },
  ];

  return (
    <DashboardCard
      title="Ganancias Mensuales 📅"
      action={
        <Fab color="secondary" size="medium">
          <IconCalendar width={24} />
        </Fab>
      }
      footer={<Chart options={optionscolumnchart} series={seriescolumnchart} type="area" height="60px" />}
    >
      {loading ? (
        <Typography variant="body2" color="textSecondary" textAlign="center" mt={2}>
          Cargando...
        </Typography>
      ) : error ? (
        <Typography variant="body2" color="error" textAlign="center" mt={2}>
          {error}
        </Typography>
      ) : (
        <>
          <Typography variant="h3" fontWeight="700" mt="-20px">
            ${currentMonthIncome.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </Typography>
          <Stack direction="row" spacing={1} my={1} alignItems="center">
            <Avatar sx={{ bgcolor: errorlight, width: 27, height: 27 }}>
              <IconArrowDownRight width={20} color="#FA896B" />
            </Avatar>
            <Typography variant="subtitle2" fontWeight="600" color={percentChange >= 0 ? 'success.main' : 'error.main'}>
              {percentChange >= 0 ? '+' : ''}
              {percentChange.toFixed(1)}%
            </Typography>
            <Typography variant="subtitle2" color="textSecondary">
              más que el mes pasado
            </Typography>
          </Stack>
          <Box mt={2}>
            <Typography variant="caption" color="textSecondary">
              (Estadisticas de este mes en CERAGEN)
            </Typography>
          </Box>
        </>
      )}
    </DashboardCard>
  );
};

export default MonthlyEarnings;
