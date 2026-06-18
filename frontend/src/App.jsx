import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import MainLayout from './layout/user/MainLayout';
import Home from './page/user/Home';
import Account from './page/user/Account';
import CreateAuction from './page/user/CreateAuction';
import AdminLayout from './layout/admin/AdminLayout';
import Dashboard from './page/admin/Dashboard';
import UsersManagement from './page/admin/UsersManagement';
import CategoriesManagement from './page/admin/CategoriesManagement';
import AuctionsManagement from './page/admin/AuctionsManagement';
import ProtectedRoute from './common/ProtectedRoute';
// import About from './page/user/About';
import { ToastProvider } from './common/ToastContext';

function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <Routes>
          
          {/* Route dành cho Khách & Thành viên (Có Header) */}
          <Route 
            path="/" 
            element={
              <MainLayout>
                <Home />
              </MainLayout>
            } 
          />  
          <Route 
            path="/account" 
            element={
              <MainLayout>
                <Account />
              </MainLayout>
            } 
          />
          <Route 
            path="/create-auction" 
            element={
              <MainLayout>
                <CreateAuction />
              </MainLayout>
            } 
          />
          
          {/* Route trang About (Mở comment khi nào bạn làm trang này) */}
          {/* <Route 
            path="/about" 
            element={
              <MainLayout>
                <About />
              </MainLayout>
            } 
          /> */}

          {/* MẸO CHO TUẦN SAU: 
              Các trang Đăng nhập / Đăng ký thường không cần Header, 
              bạn có thể gọi Route trực tiếp không qua MainLayout như thế này:
              <Route path="/login" element={<Login />} /> 
          */}

          {/* ===================== ADMIN ROUTES ===================== */}
          <Route 
            path="/admin/dashboard" 
            element={
              <ProtectedRoute requiredRole="ADMIN">
                <AdminLayout>
                  <Dashboard />
                </AdminLayout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/users" 
            element={
              <ProtectedRoute allowedRoles={['ADMIN', 'admin']}>
                <AdminLayout>
                  <UsersManagement />
                </AdminLayout>
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/admin/auctions" 
            element={
              <ProtectedRoute allowedRoles={['ADMIN', 'admin']}>
                <AdminLayout>
                  <AuctionsManagement />
                </AdminLayout>
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/admin/categories" 
            element={
              <ProtectedRoute allowedRoles={['ADMIN', 'admin']}>
                <AdminLayout>
                  <CategoriesManagement />
                </AdminLayout>
              </ProtectedRoute>
            } 
          />

        </Routes>
      </BrowserRouter>
    </ToastProvider>
  );
}

export default App;