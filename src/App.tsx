import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { LandingPage } from './modules/public/LandingPage';
import { FeaturePage } from './modules/public/FeaturePage';
import { PricingPage } from './modules/public/PricingPage';
import { PublicIntakePage } from './modules/public/PublicIntakePage';
import { TenantPublicSite } from './modules/public/TenantPublicSite';
import { PublicBookingPage } from './modules/public/PublicBookingPage';
import { OpenBookingRequestPage } from './modules/public/OpenBookingRequestPage';
import { PlatformDashboard } from './modules/platform/PlatformDashboard';
import { TenantShell } from './modules/tenant/TenantShell';
import { TenantDashboard } from './modules/tenant/TenantDashboard';
import { TenantHelpPage } from './modules/tenant/TenantHelpPage';
import { AgendaPage } from './modules/scheduling/AgendaPage';
import { ResourcesPage } from './modules/scheduling/ResourcesPage';
import { RecallCenterPage } from './modules/recalls/RecallCenterPage';
import { PatientsPage } from './modules/patients/PatientsPage';
import { PatientClinicalPage } from './modules/clinical/PatientClinicalPage';
import { PatientOdontogramPage } from './modules/clinical/PatientOdontogramPage';
import { PatientTreatmentPage } from './modules/clinical/PatientTreatmentPage';
import { ClinicalPhotosPage } from './modules/clinical-media/ClinicalPhotosPage';
import { LoginPage } from './modules/auth/LoginPage';
import { AuthRequired, PlatformOwnerRequired } from './modules/auth/AuthRoutes';
import { TenantAccessGate, TenantAccessProvider, TenantPermissionGate } from './modules/tenant/TenantContext';
import { CatalogsPage } from './modules/tenant/CatalogsPage';
import { IntakeReviewPage } from './modules/tenant/IntakeReviewPage';
import { BookingInvitesPage } from './modules/tenant/BookingInvitesPage';

const WorkflowLab = import.meta.env.VITE_ENABLE_WORKFLOW_LAB === 'true'
  ? lazy(() => import('./modules/lab/WorkflowLab').then(module => ({ default: module.WorkflowLab })))
  : null;

export function App() {
  return (
    <>
      <a className="skip-link" href="#app-content">Pular para o conteúdo principal</a>
      <div id="app-content" tabIndex={-1}>
        <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      {WorkflowLab && <Route path="/laboratorio" element={<Suspense fallback={<main className="state-page" role="status">Carregando treinamento…</main>}><WorkflowLab /></Suspense>} />}
      <Route path="/precos" element={<PricingPage />} />
      <Route path="/recursos/:feature" element={<FeaturePage />} />
      <Route path="/:tenantSlug" element={<TenantPublicSite />} />
      <Route path="/:tenantSlug/agendar" element={<PublicBookingPage />} />
      <Route path="/:tenantSlug/solicitar-agendamento" element={<OpenBookingRequestPage />} />
      <Route path="/:tenantSlug/cadastro" element={<PublicIntakePage />} />
      <Route element={<AuthRequired />}>
        <Route element={<PlatformOwnerRequired />}>
          <Route path="/platform" element={<PlatformDashboard />} />
        </Route>
        <Route path="/:tenantSlug/app" element={<TenantAccessProvider><TenantAccessGate /></TenantAccessProvider>}>
          <Route element={<TenantShell />}>
            <Route index element={<TenantDashboard />} />
            <Route path="ajuda" element={<TenantHelpPage />} />
            <Route element={<TenantPermissionGate permission="appointments.read" feature="agenda" />}><Route path="agenda" element={<AgendaPage />} /></Route>
            <Route element={<TenantPermissionGate permission="resources.read" feature="physical_resources" />}><Route path="recursos" element={<ResourcesPage />} /></Route>
            <Route element={<TenantPermissionGate anyOf={['professionals.read','procedures.read']} anyFeature={['professionals','procedures']} />}><Route path="cadastros" element={<CatalogsPage />} /></Route>
            <Route element={<TenantPermissionGate permission="recalls.read" feature="recall_center" />}><Route path="retornos" element={<RecallCenterPage />} /></Route>
            <Route element={<TenantPermissionGate permission="intake.read" feature="intake_link" />}><Route path="pre-cadastros" element={<IntakeReviewPage />} /></Route>
            <Route element={<TenantPermissionGate permission="appointments.manage" feature="agenda" />}><Route path="convites-agenda" element={<BookingInvitesPage />} /></Route>
            <Route element={<TenantPermissionGate permission="patients.read" feature="patients" />}><Route path="pacientes" element={<PatientsPage />} /></Route>
            <Route element={<TenantPermissionGate permission="clinical.read" feature="clinical_records" />}><Route path="pacientes/:patientId/clinico" element={<PatientClinicalPage />} /><Route path="pacientes/:patientId/odontograma" element={<PatientOdontogramPage />} /><Route path="pacientes/:patientId/tratamento" element={<PatientTreatmentPage />} /></Route>
            <Route element={<TenantPermissionGate permission="clinical.read" feature="clinical_photos" />}><Route path="pacientes/:patientId/fotos" element={import.meta.env.VITE_ENABLE_CLINICAL_MEDIA === 'true'
              ? <ClinicalPhotosPage />
              : <section className="state-page"><h1>Fotos clínicas indisponíveis</h1><p>Este ambiente não tem armazenamento privado de fotos habilitado. Os demais dados clínicos não são afetados.</p></section>} /></Route>
          </Route>
        </Route>
      </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </>
  );
}
