import React, { useEffect, useState } from 'react';
import { Box, CardContent, Grid, Typography, CircularProgress } from '@mui/material';

import icon1 from '../../../assets/images/svgs/money.svg';
import icon2 from '../../../assets/images/svgs/icon-user-male.svg';
import icon3 from '../../../assets/images/svgs/Doctor.svg';
import icon4 from '../../../assets/images/svgs/personalmedic.svg';
import icon5 from '../../../assets/images/svgs/product.svg';
import icon6 from '../../../assets/images/svgs/promotion.svg';

const cardConfig = [
  {
    icon: icon2,
    title: 'Personas',
    color: 'primary',
    endpoint: 'http://127.0.0.1:5000/admin/persons/list',
    getCount: (data) =>
      Array.isArray(data?.data?.data)
        ? data.data.data.length
        : Array.isArray(data?.data)
        ? data.data.length
        : 0,
  },
  {
    icon: icon3,
    title: 'Pacientes',
    color: 'warning',
    endpoint: 'http://127.0.0.1:5000/admin/patients/list',
    getCount: (data) =>
      Array.isArray(data?.data)
        ? data.data.length
        : Array.isArray(data?.data?.data)
        ? data.data.data.length
        : 0,
  },
  {
    icon: icon4,
    title: 'Personal Médico',
    color: 'secondary',
    endpoint: 'http://127.0.0.1:5000/admin/MedicalStaff/list',
    getCount: (data) => (Array.isArray(data?.data?.data) ? data.data.data.length : 0),
  },
  {
    icon: icon5,
    title: 'Productos',
    color: 'error',
    endpoint: 'http://127.0.0.1:5000/admin/products/list',
    getCount: (data) =>
      Array.isArray(data?.data)
        ? data.data.length
        : Array.isArray(data?.data?.data)
        ? data.data.data.length
        : 0,
  },
  {
    icon: icon6,
    title: 'Promociones',
    color: 'success',
    endpoint: 'http://127.0.0.1:5000/admin/promotions',
    getCount: (data) =>
      Array.isArray(data?.data) ? data.data.filter((promo) => promo.ppr_state === true).length : 0,
  },
  {
    icon: icon1,
    title: 'Ingresos',
    color: 'info',
    endpoint: 'http://127.0.0.1:5000/admin/invoice/payment/total_income',
    getCount: (data) => {
      const ingreso = data?.data?.total_income;
      return typeof ingreso === 'number' ? ingreso.toFixed(2) : 0;
    },
  },
];

const TopCards = () => {
  const [counts, setCounts] = useState(Array(cardConfig.length).fill(null));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const headers = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      tokenapp: token,
    };

    Promise.all(
      cardConfig.map((card) =>
        card.endpoint
          ? fetch(card.endpoint, { headers })
              .then((res) => res.json())
              .then((data) => card.getCount(data))
              .catch(() => '!')
          : Promise.resolve('-'),
      ),
    ).then((results) => {
      setCounts(results);
      setLoading(false);
    });
  }, []);

  return (
    <Grid container spacing={3} mt={3}>
      {cardConfig.map((card, i) => (
        <Grid item xs={12} sm={4} lg={2} key={i}>
          <Box bgcolor={card.color + '.light'} textAlign="center">
            <CardContent>
              <img src={card.icon} alt={card.title} width="50" />
              <Typography color={card.color + '.main'} mt={1} variant="subtitle1" fontWeight={600}>
                {card.title}
              </Typography>
              <Typography color={card.color + '.main'} variant="h4" fontWeight={600}>
                {loading && card.endpoint ? <CircularProgress size={24} /> : counts[i]}
              </Typography>
            </CardContent>
          </Box>
        </Grid>
      ))}
    </Grid>
  );
};

export default TopCards;
