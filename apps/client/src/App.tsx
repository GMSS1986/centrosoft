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
import { ModuleFormPage } from './routes/catalog/module-form-page';
import { RoutineFormPage } from './routes/catalog/routine-form-page';
import { KnowledgeHubPage } from './routes/knowledge/index';
import { ModalitiesPage } from './routes/knowledge/modalities';
import { ModalityFormPage } from './routes/knowledge/modality-form-page';
import { QuestionsPage } from './routes/knowledge/questions';
import { QuestionFormPage } from './routes/knowledge/question-form-page';
import { QuestionnairesPage } from './routes/knowledge/questionnaires';
import { QuestionnaireFormPage } from './routes/knowledge/questionnaire-form-page';
import { CommercialHubPage } from './routes/commercial/index';
import { TemplatesPage } from './routes/commercial/templates';
import { TemplateFormPage } from './routes/commercial/template-form-page';
import { PricingPage } from './routes/commercial/pricing';
import { MultipliersPage } from './routes/commercial/multipliers';
import { MultiplierFormPage } from './routes/commercial/multiplier-form-page';
import { CrmBoardPage } from './routes/crm/index';
import { FunnelPage } from './routes/crm/funnel';
import { OpportunityFormPage } from './routes/crm/opportunity-form-page';
import { OpportunityDetailPage } from './routes/crm/opportunity-detail';
import { ScopeBuilderPage } from './routes/crm/scope-builder';
import { InterviewPage } from './routes/crm/interview';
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
              <Route path="/catalog/modules/:moduleId/routines/new" element={<RoutineFormPage />} />
              <Route path="/catalog/routines/:id/edit" element={<RoutineFormPage />} />
              <Route path="/knowledge" element={<KnowledgeHubPage />} />
              <Route path="/knowledge/modalities" element={<ModalitiesPage />} />
              <Route path="/knowledge/modalities/new" element={<ModalityFormPage />} />
              <Route path="/knowledge/modalities/:id/edit" element={<ModalityFormPage />} />
              <Route path="/knowledge/questions" element={<QuestionsPage />} />
              <Route path="/knowledge/questions/new" element={<QuestionFormPage />} />
              <Route path="/knowledge/questions/:id/edit" element={<QuestionFormPage />} />
              <Route path="/knowledge/questionnaires" element={<QuestionnairesPage />} />
              <Route path="/knowledge/questionnaires/new" element={<QuestionnaireFormPage />} />
              <Route path="/knowledge/questionnaires/:id/edit" element={<QuestionnaireFormPage />} />
              <Route path="/commercial" element={<CommercialHubPage />} />
              <Route path="/commercial/templates" element={<TemplatesPage />} />
              <Route path="/commercial/templates/new" element={<TemplateFormPage />} />
              <Route path="/commercial/templates/:id/edit" element={<TemplateFormPage />} />
              <Route path="/commercial/pricing" element={<PricingPage />} />
              <Route path="/commercial/multipliers" element={<MultipliersPage />} />
              <Route path="/commercial/multipliers/new" element={<MultiplierFormPage />} />
              <Route path="/commercial/multipliers/:id/edit" element={<MultiplierFormPage />} />
              <Route path="/crm" element={<CrmBoardPage />} />
              <Route path="/crm/funnel" element={<FunnelPage />} />
              <Route path="/crm/opportunities/new" element={<OpportunityFormPage />} />
              <Route path="/crm/opportunities/:id" element={<OpportunityDetailPage />} />
              <Route path="/crm/opportunities/:id/scope" element={<ScopeBuilderPage />} />
              <Route path="/crm/opportunities/:id/interview" element={<InterviewPage />} />
            </Route>
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </BrowserRouter>
        <Toaster position="top-right" richColors />
      </AuthProvider>
    </QueryClientProvider>
  );
}
