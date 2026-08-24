import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Snackbar from '@mui/material/Snackbar';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import LogoutIcon from '@mui/icons-material/Logout';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';

import { logoutUser, selectAuth, updateProfile } from '../store/authSlice';

const AccountPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, submitting, error } = useSelector(selectAuth);

  const [form, setForm] = useState({ firstName: '', lastName: '', email: '' });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email || ''
      });
    }
  }, [user]);

  const handleChange = (field) => (event) =>
    setForm((previous) => ({ ...previous, [field]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();

    const result = await dispatch(updateProfile({ userId: user.id, details: form }));

    if (result.meta.requestStatus === 'fulfilled') {
      setSaved(true);
    }
  };

  const handleLogout = async () => {
    const result = await dispatch(logoutUser());

    if (result.meta.requestStatus === 'fulfilled') {
      navigate('/');
    }
  };

  return (
    <Box>
      <Typography variant="h1" gutterBottom>
        Your account
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3}>
        <Grid item xs={12} md={7}>
          <Paper variant="outlined" sx={{ p: 3 }}>
            <Typography variant="h3" gutterBottom>
              Profile
            </Typography>

            <Box component="form" onSubmit={handleSubmit} noValidate sx={{ mt: 2 }}>
              <Stack spacing={2.5}>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      label="First name"
                      value={form.firstName}
                      onChange={handleChange('firstName')}
                      fullWidth
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      label="Last name"
                      value={form.lastName}
                      onChange={handleChange('lastName')}
                      fullWidth
                    />
                  </Grid>
                </Grid>

                <TextField
                  label="Email"
                  type="email"
                  value={form.email}
                  onChange={handleChange('email')}
                  fullWidth
                  helperText={
                    user?.email
                      ? undefined
                      : 'Accounts created through a third-party provider may not have an email yet.'
                  }
                />

                <Box>
                  <Button type="submit" variant="contained" disabled={submitting}>
                    {submitting ? 'Saving...' : 'Save changes'}
                  </Button>
                </Box>
              </Stack>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} md={5}>
          <Paper variant="outlined" sx={{ p: 3 }}>
            <Typography variant="h3" gutterBottom>
              Shortcuts
            </Typography>

            <Stack spacing={1.5} sx={{ mt: 2 }}>
              <Button
                component={RouterLink}
                to="/orders"
                variant="outlined"
                startIcon={<ReceiptLongIcon />}
                fullWidth
              >
                Order history
              </Button>
              <Button
                onClick={handleLogout}
                variant="outlined"
                color="error"
                startIcon={<LogoutIcon />}
                disabled={submitting}
                fullWidth
              >
                Log out
              </Button>
            </Stack>
          </Paper>
        </Grid>
      </Grid>

      <Snackbar
        open={saved}
        autoHideDuration={3000}
        onClose={() => setSaved(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity="success" onClose={() => setSaved(false)}>
          Profile updated.
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default AccountPage;
