import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { AuthProvider } from './contexts/auth-context';
import { ProtectedRoute } from './components/shared/protected-route';
import { DashboardLayout } from './components/shared/dashboard-layout';
import { LoginPage } from './routes/login';
import { DashboardPage } from './routes/dashboard';
import { TasksPage } from './routes/tasks/index';
import { TaskDetailPage } from './routes/tasks/detail';
import { ModulesPage } from './routes/catalog/index';
import { ModuleDetailPage } from './routes/catalog/module-detail';
import { SubareaDetailPage } from './routes/catalog/subarea-detail';
import { ModuleFormPage } from './routes/catalog/module-form-page';
import { SubareaFormPage } from './routes/catalog/subarea-form-page';
import { RoutineFormPage } from './routes/catalog/routine-form-page';
import { SectorsPage } from './routes/sectors/index';
import { SectorFormPage } from './routes/sectors/form';

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 60_000, retry: 1 } },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route
              element={
                <ProtectedRoute>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/sectors" element={<SectorsPage />} />
              <Route path="/sectors/new" element={<SectorFormPage />} />
              <Route path="/sectors/:id/edit" element={<SectorFormPage />} />
              <Route path="/tasks" element={<TasksPage />} />
              <Route path="/tasks/:id" element={<TaskDetailPage />} />
              <Route path="/catalog" element={<ModulesPage />} />
              <Route path="/catalog/modules/new" element={<ModuleFormPage />} />
              <Route path="/catalog/modules/:id/edit" element={<ModuleFormPage />} />
              <Route path="/catalog/modules/:moduleId" element={<ModuleDetailPage />} />
              <Route path="/catalog/modules/:moduleId/subareas/new" element={<SubareaFormPage />} />
              <Route path="/catalog/subareas/:subareaId" element={<SubareaDetailPage />} />
              <Route path="/catalog/subareas/:id/edit" element={<SubareaFormPage />} />
              <Route path="/catalog/subareas/:subareaId/routines/new" element={<RoutineFormPage />} />
              <Route path="/catalog/routines/:id/edit" element={<RoutineFormPage />} />
            </Route>
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </BrowserRouter>
        <Toaster position="top-right" richColors />
      </AuthProvider>
    </QueryClientProvider>
  );
}
