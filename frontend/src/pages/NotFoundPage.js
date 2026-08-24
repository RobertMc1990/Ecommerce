import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

const NotFoundPage = () => (
  <Box sx={{ textAlign: 'center', py: 10 }}>
    <Typography variant="h1" gutterBottom>
      Page not found
    </Typography>
    <Typography color="text.secondary" sx={{ mb: 3 }}>
      That link does not lead anywhere.
    </Typography>
    <Button component={RouterLink} to="/" variant="contained">
      Back to the shop
    </Button>
  </Box>
);

export default NotFoundPage;
