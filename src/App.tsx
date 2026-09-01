import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/layout/Sidebar';
import { Navbar } from './components/layout/Navbar';
import { PatientJourneyBar } from './components/layout/PatientJourneyBar';
import { PrintableDocumentModal } from './components/common/PrintableDocumentModal';

// Pages
import { DashboardView } from './pages/DashboardView';
import { PatientsView } from './pages/PatientsView';
import { AppointmentsView } from './pages/AppointmentsView';
import { ConsultationsView } from './pages/ConsultationsView';
import { PrescriptionsView } from './pages/PrescriptionsView';
import { LaboratoryView } from './pages/LaboratoryView';
import { PharmacyView } from './pages/PharmacyView';
import { BillingView } from './pages/BillingView';
import { DoctorsView } from './pages/DoctorsView';
import { ReportsView } from './pages/ReportsView';
import { UsersView } from './pages/UsersView';
import { SettingsView } from './pages/SettingsView';

import { apiService } from './services/apiService';
import { User, ClinicSettings, PrintDocumentType } from './types';

export default function App() {
  const [currentView, setCurrentView] = useState<string>('dashboard');
  const [currentUser, setCurrentUser] = useState<User>(() => apiService.users.getCurrentUser());
  const [clinicSettings, setClinicSettings] = useState<ClinicSettings>(() => apiService.settings.get());
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);

  // Printing Modal State
  const [printModal, setPrintModal] = useState<{
    isOpen: boolean;
    type: PrintDocumentType;
    data: any;
    title: string;
  }>({
    isOpen: false,
    type: 'prescription',
    data: null,
    title: ''
  });

  useEffect(() => {
    // Keep settings and user updated
    const handleUpdate = () => {
      setClinicSettings(apiService.settings.get());
    };
    window.addEventListener('medicare_data_updated', handleUpdate);
    return () => window.removeEventListener('medicare_data_updated', handleUpdate);
  }, []);

  const handlePrintDocument = (type: PrintDocumentType, data: any, title: string) => {
    setPrintModal({
      isOpen: true,
      type,
      data,
      title
    });
  };

  const handleSelectPatient = (patientId: string) => {
    setSelectedPatientId(patientId);
    setCurrentView('patients');
  };

  const handleSwitchUser = (user: User) => {
    apiService.users.setCurrentUser(user);
    setCurrentUser(user);
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-['Josefin_Sans'] text-slate-800 antialiased selection:bg-blue-500 selection:text-white">
      
      {/* Primary Sidebar */}
      <Sidebar
        currentView={currentView}
        onNavigate={(view) => {
          setCurrentView(view);
          if (view !== 'patients') {
            setSelectedPatientId(null);
          }
        }}
        currentUser={currentUser}
        settings={clinicSettings}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        
        {/* Top Navbar */}
        <Navbar
          currentView={currentView}
          currentUser={currentUser}
          settings={clinicSettings}
          onSelectPatient={handleSelectPatient}
          onOpenSettings={() => setCurrentView('settings')}
          onSwitchUser={handleSwitchUser}
        />

        {/* Dynamic Medical Journey Bar */}
        <PatientJourneyBar
          currentView={currentView}
          onNavigate={(view) => setCurrentView(view)}
        />

        {/* Dynamic Viewport */}
        <main className="flex-1 overflow-y-auto p-5 lg:p-2 w-full">
          <div className="max-w-7xl mx-auto pb-8">
            {currentView === 'dashboard' && (
              <DashboardView
                onNavigate={setCurrentView}
                onSelectPatient={handleSelectPatient}
                settings={clinicSettings}
              />
            )}

            {currentView === 'patients' && (
              <PatientsView
                onNavigate={setCurrentView}
                initialSelectedPatientId={selectedPatientId}
                onPrintDocument={handlePrintDocument}
                settings={clinicSettings}
              />
            )}

            {currentView === 'appointments' && (
              <AppointmentsView
                onNavigate={setCurrentView}
                settings={clinicSettings}
              />
            )}

            {currentView === 'consultations' && (
              <ConsultationsView
                onNavigate={setCurrentView}
                onPrintDocument={handlePrintDocument}
                settings={clinicSettings}
              />
            )}

            {currentView === 'prescriptions' && (
              <PrescriptionsView
                onNavigate={setCurrentView}
                onPrintDocument={handlePrintDocument}
                settings={clinicSettings}
              />
            )}

            {currentView === 'lab' && (
              <LaboratoryView
                onPrintDocument={handlePrintDocument}
                settings={clinicSettings}
              />
            )}

            {currentView === 'pharmacy' && (
              <PharmacyView
                settings={clinicSettings}
              />
            )}

            {currentView === 'billing' && (
              <BillingView
                onPrintDocument={handlePrintDocument}
                settings={clinicSettings}
              />
            )}

            {currentView === 'doctors' && (
              <DoctorsView
                settings={clinicSettings}
              />
            )}

            {currentView === 'reports' && (
              <ReportsView
                settings={clinicSettings}
              />
            )}

            {currentView === 'users' && (
              <UsersView
                currentUser={currentUser}
                onSwitchUser={handleSwitchUser}
                settings={clinicSettings}
              />
            )}

            {currentView === 'settings' && (
              <SettingsView
                settings={clinicSettings}
                onUpdateSettings={(newS) => setClinicSettings(newS)}
              />
            )}
          </div>
        </main>

        {/* Clean Utility Minimal Footer */}
        <footer className="h-10 px-8 flex items-center justify-between text-[11px] text-slate-400 border-t border-slate-200 bg-white shrink-0 select-none">
          <div>
            MediCare Connect v1.0 • {clinicSettings?.nom || 'Centre Médical'} • Système de Gestion
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="font-medium text-slate-600">Statut Système: Opérationnel</span>
          </div>
        </footer>
      </div>

      {/* Standardized Medical Document Print Modal */}
      {printModal.isOpen && (
        <PrintableDocumentModal
          isOpen={printModal.isOpen}
          onClose={() => setPrintModal(prev => ({ ...prev, isOpen: false }))}
          type={printModal.type}
          data={printModal.data}
          settings={clinicSettings}
          title={printModal.title}
        />
      )}

    </div>
  );
}

