import React from 'react';
import { useSelector } from 'react-redux';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import FacebookIcon from '@mui/icons-material/Facebook';
import GoogleIcon from '@mui/icons-material/Google';

import { selectAuth } from '../store/authSlice';

const PROVIDERS = [
  { key: 'google', label: 'Continue with Google', icon: <GoogleIcon /> },
  { key: 'facebook', label: 'Continue with Facebook', icon: <FacebookIcon /> }
];

/**
 * Third-party sign-in buttons.
 *
 * These are plain links rather than fetch calls on purpose: OAuth needs a
 * top-level browser navigation so the provider can show its consent screen and
 * redirect back. Buttons for providers the server has no credentials for are
 * disabled rather than hidden, so it is obvious what is available.
 */
const OAuthButtons = () => {
  const { providers } = useSelector(selectAuth);
  const anyConfigured = PROVIDERS.some(({ key }) => providers[key]);

  return (
    <Stack spacing={1.5}>
      {PROVIDERS.map(({ key, label, icon }) =>
        providers[key] ? (
          <Button key={key} variant="outlined" size="large" startIcon={icon} href={`/api/auth/${key}`}>
            {label}
          </Button>
        ) : (
          <Tooltip key={key} title="This server has no credentials configured for this provider yet">
            <span>
              <Button variant="outlined" size="large" startIcon={icon} disabled fullWidth>
                {label}
              </Button>
            </span>
          </Tooltip>
        )
      )}

      {!anyConfigured && (
        <Typography variant="caption" color="text.secondary">
          Third-party login activates automatically once OAuth credentials are added
          to the server environment.
        </Typography>
      )}
    </Stack>
  );
};

export default OAuthButtons;
