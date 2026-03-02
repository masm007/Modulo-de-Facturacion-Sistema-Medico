import React, { useEffect, useState } from 'react';
import Chart from 'react-apexcharts';
import { useTheme } from '@mui/material/styles';
import { Stack, Typography, Avatar, CircularProgress } from '@mui/material';
import { IconArrowDownRight } from '@tabler/icons';

import DashboardCard from '../../shared/DashboardCard';

const Customers = () => {
  const theme = useTheme();
  const secondary = theme.palette.secondary.main;
  const secondarylight = theme.palette.secondary.light;
  const errorlight = theme.palette.error.light;

  const [count, setCount] = useState(null);
  const [loading, setLoading] = useState(true);

  // Función para obtener el conteo desde el response, igual que en tu TopCards
  const getCount = (data) =>
    Array.isArray(data?.data?.data)
      ? data.data.data.length
      : Array.isArray(data?.data)
      ? data.data.length
      : 0;

  useEffect(() => {
    const fetchCount = async () => {
      setLoading(true);
      const token = localStorage.getItem('token');
      const headers = {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        tokenapp: token,
      };

      try {
        const response = await fetch('http://127.0.0.1:5000/admin/persons/list', { headers });
        const data = await response.json();
        const total = getCount(data);
        setCount(total);
      } catch (error) {
        console.error('Error fetching persons count:', error);
        setCount(0);
      } finally {
        setLoading(false);
      }
    };

    fetchCount();
  }, []);

  const optionscolumnchart = {
    chart: {
      type: 'area',
      fontFamily: "'Plus Jakarta Sans', sans-serif;",
      foreColor: '#adb0bb',
      toolbar: { show: false },
      height: 80,
      sparkline: { enabled: true },
      group: 'sparklines',
    },
    stroke: {
      curve: 'smooth',
      width: 2,
    },
    fill: {
      colors: [secondarylight],
      type: 'solid',
      opacity: 0.05,
    },
    markers: { size: 0 },
    tooltip: {
      theme: theme.palette.mode === 'dark' ? 'dark' : 'light',
      x: { show: false },
    },
  };

  const seriescolumnchart = [
    {
      name: '',
      color: secondary,
      data: [30, 25, 35, 20, 30, 40],
    },
  ];

  return (
    <DashboardCard
      footer={
        <Chart
          options={optionscolumnchart}
          series={seriescolumnchart}
          type="area"
          height="80px"
        />
      }
    >
      <>
        <Typography variant="subtitle2" color="textSecondary">
          Personas
        </Typography>
        <Typography variant="h4">
          {loading ? <CircularProgress size={24} /> : count?.toLocaleString() ?? 0}
        </Typography>
        <Stack direction="row" spacing={1} mt={1} alignItems="center">
          <Avatar sx={{ bgcolor: errorlight, width: 24, height: 24 }}>
            <IconArrowDownRight width={18} color="#FA896B" />
          </Avatar>
          <Typography variant="subtitle2" fontWeight="600">
            +9%
          </Typography>
        </Stack>
      </>
    </DashboardCard>
  );
};

export default Customers;
