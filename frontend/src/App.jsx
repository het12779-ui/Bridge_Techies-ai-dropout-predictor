import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
import { AppStateProvider } from '@/context/AppStateContext';
import AppRouter from '@/router/AppRouter';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppStateProvider>
          <AppRouter />
        </AppStateProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
