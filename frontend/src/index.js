import React from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider } from '@mui/material/styles';

import App from './components/App';
import client from './apis/client';
import store from './store';
import theme from './theme';
import { sessionExpired } from './store/authSlice';
import './index.css';

// If the server stops recognising the session, the store is told immediately so
// protected screens redirect instead of sitting on a permanent error.
client.interceptors.response.use(
  (response) => response,
  (err) => {
    if (err.status === 401) {
      store.dispatch(sessionExpired());
    }

    return Promise.reject(err);
  }
);

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </ThemeProvider>
    </Provider>
  </React.StrictMode>
);
