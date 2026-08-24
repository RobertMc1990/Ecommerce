import React from 'react';
import { useSelector } from 'react-redux';
import { Navigate, useLocation } from 'react-router-dom';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';

import { selectAuthReady, selectIsAuthenticated } from '../store/authSlice';

/**
 * Gate for pages that require a login. Unauthenticated visitors are sent to the
 * login page, and the location they were trying to reach travels along in router
 * state so they land there after signing in.
 */
const RequireAuth = ({ children }) => {
  const isReady = useSelector(selectAuthReady);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const location = useLocation();

  // The initial session lookup has to finish first, otherwise a refresh on a
  // protected page would redirect a user who is in fact signed in.
  if (!isReady) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return children;
};

export default RequireAuth;
