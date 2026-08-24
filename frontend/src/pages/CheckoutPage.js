import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import LockIcon from '@mui/icons-material/Lock';

import { loadCart, selectCart, submitCheckout } from '../store/cartSlice';
import { formatMoney } from '../utils/format';

const INITIAL_FORM = {
  cardholderName: '',
  cardNumber: '',
  expiry: '',
  cvv: ''
};

const CheckoutPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, total, pending, error, status } = useSelector(selectCart);

  const [form, setForm] = useState(INITIAL_FORM);
  const [validationErrors, setValidationErrors] = useState({});

  useEffect(() => {
    dispatch(loadCart());
  }, [dispatch]);

  const handleChange = (field) => (event) => {
    setForm((previous) => ({ ...previous, [field]: event.target.value }));
    setValidationErrors((previous) => ({ ...previous, [field]: undefined }));
  };

  const validate = () => {
    const errors = {};

    if (!form.cardholderName.trim()) {
      errors.cardholderName = 'Enter the name on the card';
    }

    if (!/^\d{13,19}$/.test(form.cardNumber.replace(/\s+/g, ''))) {
      errors.cardNumber = 'Enter a card number between 13 and 19 digits';
    }

    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(form.expiry.trim())) {
      errors.expiry = 'Use MM/YY';
    }

    if (!/^\d{3,4}$/.test(form.cvv.trim())) {
      errors.cvv = 'Enter 3 or 4 digits';
    }

    setValidationErrors(errors);

    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!validate()) {
      return;
    }

    const result = await dispatch(submitCheckout(form));

    if (result.meta.requestStatus === 'fulfilled') {
      // Land on the finished order so the purchase is immediately verifiable.
      navigate(`/orders/${result.payload.id}`, { state: { justPlaced: true }, replace: true });
    }
  };

  if (status === 'ready' && items.length === 0) {
    return (
      <Paper variant="outlined" sx={{ p: 5, textAlign: 'center', maxWidth: 520, mx: 'auto' }}>
        <Typography variant="h3" gutterBottom>
          There is nothing to check out
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>
          Add an item to your cart first.
        </Typography>
        <Button component={RouterLink} to="/" variant="contained">
          Go to the shop
        </Button>
      </Paper>
    );
  }

  return (
    <Box>
      <Typography variant="h1" gutterBottom>
        Checkout
      </Typography>

      <Alert severity="info" sx={{ mb: 3 }}>
        <AlertTitle>This is a demo checkout</AlertTitle>
        No payment is processed and no card details are stored. Any well-formed card
        number works, for example 4242&nbsp;4242&nbsp;4242&nbsp;4242.
      </Alert>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3}>
        <Grid item xs={12} md={7}>
          <Paper variant="outlined" sx={{ p: 3 }}>
            <Typography variant="h3" gutterBottom>
              Payment details
            </Typography>

            <Box component="form" onSubmit={handleSubmit} noValidate id="checkout-form">
              <Stack spacing={2.5} sx={{ mt: 2 }}>
                <TextField
                  label="Name on card"
                  value={form.cardholderName}
                  onChange={handleChange('cardholderName')}
                  error={Boolean(validationErrors.cardholderName)}
                  helperText={validationErrors.cardholderName}
                  autoComplete="cc-name"
                  required
                  fullWidth
                />
                <TextField
                  label="Card number"
                  value={form.cardNumber}
                  onChange={handleChange('cardNumber')}
                  error={Boolean(validationErrors.cardNumber)}
                  helperText={validationErrors.cardNumber}
                  inputProps={{ inputMode: 'numeric' }}
                  autoComplete="cc-number"
                  required
                  fullWidth
                />
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <TextField
                      label="Expiry (MM/YY)"
                      value={form.expiry}
                      onChange={handleChange('expiry')}
                      error={Boolean(validationErrors.expiry)}
                      helperText={validationErrors.expiry}
                      placeholder="12/29"
                      autoComplete="cc-exp"
                      required
                      fullWidth
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <TextField
                      label="CVV"
                      value={form.cvv}
                      onChange={handleChange('cvv')}
                      error={Boolean(validationErrors.cvv)}
                      helperText={validationErrors.cvv}
                      inputProps={{ inputMode: 'numeric' }}
                      autoComplete="cc-csc"
                      required
                      fullWidth
                    />
                  </Grid>
                </Grid>
              </Stack>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} md={5}>
          <Paper variant="outlined" sx={{ p: 3, position: { md: 'sticky' }, top: 88 }}>
            <Typography variant="h3" gutterBottom>
              Order summary
            </Typography>

            <Stack spacing={1.5} sx={{ my: 2 }}>
              {items.map((item) => (
                <Box key={item.cartItemId} sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                  <Typography variant="body2" color="text.secondary" sx={{ minWidth: 0 }}>
                    {item.qty} x {item.name}
                  </Typography>
                  <Typography variant="body2" fontWeight={600} sx={{ whiteSpace: 'nowrap' }}>
                    {formatMoney(item.price * item.qty)}
                  </Typography>
                </Box>
              ))}
            </Stack>

            <Divider sx={{ mb: 2 }} />

            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
              <Typography variant="h3">Total</Typography>
              <Typography variant="h3">{formatMoney(total)}</Typography>
            </Box>

            <Button
              type="submit"
              form="checkout-form"
              variant="contained"
              size="large"
              fullWidth
              startIcon={<LockIcon />}
              disabled={pending || items.length === 0}
            >
              {pending ? 'Placing order...' : `Pay ${formatMoney(total)}`}
            </Button>

            <Button component={RouterLink} to="/cart" fullWidth sx={{ mt: 1 }}>
              Back to cart
            </Button>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default CheckoutPage;
