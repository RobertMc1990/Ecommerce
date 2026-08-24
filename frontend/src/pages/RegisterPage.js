import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link as RouterLink, Navigate, useLocation, useNavigate } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import Link from '@mui/material/Link';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import OAuthButtons from '../components/OAuthButtons';
import { clearAuthError, registerUser, selectAuth } from '../store/authSlice';

const MIN_PASSWORD_LENGTH = 8;

const RegisterPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const { isAuthenticated, submitting, error } = useSelector(selectAuth);

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [validationErrors, setValidationErrors] = useState({});

  const redirectTo = location.state?.from || '/';

  useEffect(() => () => dispatch(clearAuthError()), [dispatch]);

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleChange = (field) => (event) => {
    setForm((previous) => ({ ...previous, [field]: event.target.value }));
    setValidationErrors((previous) => ({ ...previous, [field]: undefined }));
  };

  // Checked here purely for fast feedback; the API enforces the same rules.
  const validate = () => {
    const errors = {};

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      errors.email = 'Enter a valid email address';
    }

    if (form.password.length < MIN_PASSWORD_LENGTH) {
      errors.password = `Use at least ${MIN_PASSWORD_LENGTH} characters`;
    }

    if (form.confirmPassword !== form.password) {
      errors.confirmPassword = 'The passwords do not match';
    }

    setValidationErrors(errors);

    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!validate()) {
      return;
    }

    const { confirmPassword, ...details } = form;
    const result = await dispatch(registerUser(details));

    if (result.meta.requestStatus === 'fulfilled') {
      navigate(redirectTo, { replace: true });
    }
  };

  return (
    <Box sx={{ maxWidth: 520, mx: 'auto', py: { xs: 2, md: 6 } }}>
      <Paper variant="outlined" sx={{ p: { xs: 3, md: 4 } }}>
        <Typography variant="h2" gutterBottom>
          Create your account
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>
          Registering gives you a cart that follows you between visits.
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit} noValidate>
          <Stack spacing={2.5}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="First name"
                  value={form.firstName}
                  onChange={handleChange('firstName')}
                  autoComplete="given-name"
                  fullWidth
                  autoFocus
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Last name"
                  value={form.lastName}
                  onChange={handleChange('lastName')}
                  autoComplete="family-name"
                  fullWidth
                />
              </Grid>
            </Grid>

            <TextField
              label="Email"
              type="email"
              value={form.email}
              onChange={handleChange('email')}
              autoComplete="email"
              error={Boolean(validationErrors.email)}
              helperText={validationErrors.email}
              required
              fullWidth
            />
            <TextField
              label="Password"
              type="password"
              value={form.password}
              onChange={handleChange('password')}
              autoComplete="new-password"
              error={Boolean(validationErrors.password)}
              helperText={validationErrors.password || `At least ${MIN_PASSWORD_LENGTH} characters`}
              required
              fullWidth
            />
            <TextField
              label="Confirm password"
              type="password"
              value={form.confirmPassword}
              onChange={handleChange('confirmPassword')}
              autoComplete="new-password"
              error={Boolean(validationErrors.confirmPassword)}
              helperText={validationErrors.confirmPassword}
              required
              fullWidth
            />

            <Button type="submit" variant="contained" size="large" disabled={submitting}>
              {submitting ? 'Creating account...' : 'Create account'}
            </Button>
          </Stack>
        </Box>

        <Divider sx={{ my: 3 }}>or</Divider>

        <OAuthButtons />

        <Typography variant="body2" sx={{ mt: 3, textAlign: 'center' }}>
          Already have an account?{' '}
          <Link component={RouterLink} to="/login" state={location.state} underline="hover">
            Log in
          </Link>
        </Typography>
      </Paper>
    </Box>
  );
};

export default RegisterPage;
