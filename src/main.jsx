import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from "react-router-dom"; // Unified import
import './index.css';
import App from './App.jsx';
import AdminPanel from './test.jsx';
import AdminLoginPage from './login.jsx';
import ProtectedRoute from './proteced.jsx';
import AppShow from './AppShow.jsx';

const router = createBrowserRouter([
  {
    path: "/",
    element: <AppShow />,
  },
  {
    path: "/editoraccess",
    element: <AdminLoginPage />,
  },
  {
    path: "/adminpanel",
    element: <ProtectedRoute>
        <AdminPanel />
      </ProtectedRoute>,
  }
]);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
);