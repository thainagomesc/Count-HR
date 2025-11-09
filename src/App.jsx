import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import DashboardLayout from '@/components/DashboardLayout';
import ProtectedRoute from '@/components/ProtectedRoute';
import Dashboard from '@/pages/Dashboard';
import Employees from '@/pages/Employees';
import Payroll from '@/pages/Payroll';
import Reports from '@/pages/Reports';
import Settings from '@/pages/Settings';
import CadastrarFuncionario from '@/pages/CadastrarFuncionario';
import PDI from '@/pages/PDI';
import Desligamento from '@/pages/Desligamento';
import TimeClock from '@/pages/TimeClock';
import Login from '@/pages/Login';

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route
          path="dashboard"
          element={
            <ProtectedRoute required={['dashboard']}>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="employees"
          element={
            <ProtectedRoute required={['employees']}>
              <Employees />
            </ProtectedRoute>
          }
        />
        <Route
          path="cadastrar-funcionario"
          element={
            <ProtectedRoute required={['hire']}>
              <CadastrarFuncionario />
            </ProtectedRoute>
          }
        />
        <Route
          path="pdi"
          element={
            <ProtectedRoute required={['pdi']}>
              <PDI />
            </ProtectedRoute>
          }
        />
        <Route
          path="time-clock"
          element={
            <ProtectedRoute required={['timekeeping']}>
              <TimeClock />
            </ProtectedRoute>
          }
        />
        <Route
          path="desligamento"
          element={
            <ProtectedRoute required={['offboarding']}>
              <Desligamento />
            </ProtectedRoute>
          }
        />
        <Route
          path="payroll"
          element={
            <ProtectedRoute required={['payroll']}>
              <Payroll />
            </ProtectedRoute>
          }
        />
        <Route
          path="reports"
          element={
            <ProtectedRoute required={['reports']}>
              <Reports />
            </ProtectedRoute>
          }
        />
        <Route
          path="settings"
          element={
            <ProtectedRoute required={['settings']}>
              <Settings />
            </ProtectedRoute>
          }
        />
      </Route>
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;
