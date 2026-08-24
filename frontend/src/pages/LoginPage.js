import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Link as RouterLink,
  Navigate,
  useLocation,
  useNavigate,
  useSearchParams
} from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Link from '@mui/material/Link';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import OAuthButtons from '../components/OAuthButtons';
import { clearAuthError, loginUser, selectAuth } from '../store/authSlice';

const LoginPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const { isAuthenticated, submitting, error } = useSelector(selectAuth);

  const [form, setForm] = useState({ email: '', password: '' });

  // Set when a guard or an action bounced the visitor here.
  const redirectTo = location.state?.from || '/';
  const reason = location.state?.reason;
  const oauthFailed = searchParams.get('error') === 'oauth';

  useEffect(() => () => dispatch(clearAuthError()), [dispatch]);

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleChange = (field) => (event) =>
    setForm((previous) => ({ ...previous, [field]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();

    const result = await dispatch(loginUser(form));

    if (result.meta.requestStatus === 'fulfilled') {
      navigate(redirectTo, { replace: true });
    }
  };

  return (
    <Box sx={{ maxWidth: 440, mx: 'auto', py: { xs: 2, md: 6 } }}>
      <Paper variant="outlined" sx={{ p: { xs: 3, md: 4 } }}>
        <Typography variant="h2" gutterBottom>
          Welcome back
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>
          Log in to reach your cart and order history.
        </Typography>

        {reason && (
          <Alert severity="info" sx={{ mb: 2 }}>
            {reason}
          </Alert>
        )}

        {oauthFailed && (
          <Alert severity="error" sx={{ mb: 2 }}>
            That third-party sign-in did not complete. Please try again.
          </Alert>
        )}

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit} noValidate>
          <Stack spacing={2.5}>
            <TextField
              label="Email"
              type="email"
              value={form.email}
              onChange={handleChange('email')}
              autoComplete="email"
              required
              fullWidth
              autoFocus
            />
            <TextField
              label="Password"
              type="password"
              value={form.password}
              onChange={handleChange('password')}
              autoComplete="current-password"
              required
              fullWidth
            />
            <Button type="submit" variant="contained" size="large" disabled={submitting}>
              {submitting ? 'Logging in...' : 'Log in'}
            </Button>
          </Stack>
        </Box>

        <Divider sx={{ my: 3 }}>or</Divider>

        <OAuthButtons />

        <Typography variant="body2" sx={{ mt: 3, textAlign: 'center' }}>
          No account yet?{' '}
          <Link component={RouterLink} to="/register" state={location.state} underline="hover">
            Create one
          </Link>
        </Typography>
      </Paper>
    </Box>
  );
};

export default LoginPage;
