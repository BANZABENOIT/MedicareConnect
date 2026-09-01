import React, { useState } from 'react';
import {
  Activity,
  Bell,
  Search,
  UserCheck,
  RotateCcw,
  Plus,
  Shield,
  Stethoscope,
  FlaskConical,
  Pill,
  CreditCard,
  UserPlus
} from 'lucide-react';
import { User, UserRole, Patient, ClinicSettings } from '../../types';
import { apiService } from '../../services/apiService';

interface NavbarProps {
  currentUser: User;
  currentView?: string;
  settings?: ClinicSettings;
  onRoleSwitch?: (role: UserRole) => void;
  onSwitchUser?: (user: User) => void;
  onNavigate?: (view: string, data?: any) => void;
  onSelectPatient?: (patientId: string) => void;
  onOpenSettings?: () => void;
  onOpenNewPatientModal?: () => void;
  onOpenNewAppointmentModal?: () => void;
  onOpenNewConsultationModal?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  currentView,
  settings,
  onRoleSwitch,
  onSwitchUser,
  onNavigate,
  onSelectPatient,
  onOpenSettings,
  onOpenNewPatientModal,
  onOpenNewAppointmentModal,
  onOpenNewConsultationModal
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState<Patient[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [showQuickMenu, setShowQuickMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const rolesList: { role: UserRole; label: string; icon: any; color: string; desc: string }[] = [
    { role: 'admin', label: 'Administrateur', icon: Shield, color: 'text-purple-600 bg-purple-50', desc: 'Accès complet, rapports, utilisateurs' },
    { role: 'doctor', label: 'Médecin Soignant', icon: Stethoscope, color: 'text-blue-600 bg-blue-50', desc: 'Consultations, ordonnances, dossiers' },
    { role: 'receptionist', label: 'Réceptionniste', icon: UserCheck, color: 'text-indigo-600 bg-indigo-50', desc: 'Accueil, rendez-vous, patients' },
    { role: 'lab_tech', label: 'Laborantin / Biologiste', icon: FlaskConical, color: 'text-amber-600 bg-amber-50', desc: 'Analyses, résultats d’examens' },
    { role: 'pharmacist', label: 'Pharmacien', icon: Pill, color: 'text-emerald-600 bg-emerald-50', desc: 'Délivrance ordonnances, stocks' },
    { role: 'cashier', label: 'Caissier / Facturation', icon: CreditCard, color: 'text-sky-600 bg-sky-50', desc: 'Encaissements, factures, reçs' }
  ];

  const handleSearch = (term: string) => {
    setSearchTerm(term);
    if (!term.trim()) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }
    setIsSearching(true);
    const all = apiService.patients.getAll();
    const query = term.toLowerCase();
    const filtered = all.filter(
      p => p.nom.toLowerCase().includes(query) ||
           p.prenom.toLowerCase().includes(query) ||
           p.numero.toLowerCase().includes(query) ||
           p.telephone.includes(query)
    ).slice(0, 6);
    setSearchResults(filtered);
  };

  const handleResetData = () => {
    if (window.confirm('Voulez-vous réinitialiser toutes les données de démonstration de MediCare Connect ?')) {
      apiService.resetDatabase();
      window.location.reload();
    }
  };

  const handleRoleSelection = (role: UserRole) => {
    if (onRoleSwitch) {
      onRoleSwitch(role);
    }
    if (onSwitchUser) {
      const allUsers = apiService.users.getAll();
      const match = allUsers.find(u => u.role === role);
      if (match) {
        onSwitchUser(match);
      } else {
        onSwitchUser({
          ...currentUser,
          role
        });
      }
    }
    setShowRoleMenu(false);
  };

  const handlePatientSelect = (patientId: string) => {
    if (onSelectPatient) {
      onSelectPatient(patientId);
    } else if (onNavigate) {
      onNavigate('patients', { selectedPatientId: patientId });
    }
    setIsSearching(false);
    setSearchTerm('');
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 sm:px-8 z-30 shrink-0 select-none">
      {/* Search Input Bar */}
      <div className="relative w-72 sm:w-96">
        <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
          <Search className="w-4 h-4" />
        </span>
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => handleSearch(e.target.value)}
          onFocus={() => setIsSearching(!!searchTerm)}
          placeholder="Rechercher un patient, dossier..."
          className="w-full pl-10 pr-8 py-2 bg-slate-100 border-none rounded-full text-sm text-slate-800 placeholder:text-slate-400 focus:ring-2 focus:ring-blue-500/20 focus:bg-white outline-none transition-all"
        />
        {searchTerm && (
          <button
            onClick={() => { setSearchTerm(''); setSearchResults([]); setIsSearching(false); }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600 cursor-pointer"
          >
            ✕
          </button>
        )}

        {/* Quick Search Dropdown */}
        {isSearching && searchResults.length > 0 && (
          <div className="absolute left-0 right-0 mt-2 bg-white rounded-2xl shadow-xl border border-slate-200 py-2 z-50 overflow-hidden">
            <div className="px-4 py-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Patients trouvés ({searchResults.length})
            </div>
            {searchResults.map((p) => (
              <button
                key={p.id}
                onClick={() => handlePatientSelect(p.id)}
                className="w-full px-4 py-2.5 text-left hover:bg-slate-50 flex items-center justify-between transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-xs">
                    {p.nom.charAt(0)}{p.prenom.charAt(0)}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-slate-800">
                      {p.nom} {p.prenom}
                    </div>
                    <div className="text-xs text-slate-500 flex items-center gap-2">
                      <span className="font-mono text-blue-600 font-medium">{p.numero}</span>
                      <span>•</span>
                      <span>{p.telephone}</span>
                      {p.groupe_sanguin && (
                        <span className="px-1.5 py-0.2 bg-red-50 text-red-600 rounded-full text-[10px] font-bold">
                          {p.groupe_sanguin}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <span className="text-xs font-semibold text-blue-600">Voir dossier →</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Right Action Icons & Role Switcher */}
      <div className="flex items-center gap-3">
        {/* Reset Database Button */}
        <button
          onClick={handleResetData}
          title="Réinitialiser les données"
          className="w-10 h-10 rounded-full border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-50 hover:text-slate-800 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
        </button>

        {/* Notifications Toggle */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="w-10 h-10 rounded-full border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-50 hover:text-slate-800 transition-colors cursor-pointer relative"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-2 right-2 w-2 h-2 bg-blue-600 rounded-full ring-2 ring-white"></span>
          </button>

          {showNotifications && (
            <div 
              className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-slate-200 p-4 z-50 animate-in fade-in zoom-in-95"
              onMouseLeave={() => setShowNotifications(false)}
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <span className="text-xs font-bold text-slate-800 uppercase tracking-wide">Notifications Système</span>
                <span className="text-[10px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-bold">3 en attente</span>
              </div>
              <div className="divide-y divide-slate-100 text-xs">
                <div className="py-2.5">
                  <p className="font-semibold text-slate-800">Alerte Stock Pharmacie</p>
                  <p className="text-slate-500 mt-0.5">Amoxicilline 500mg sous le seuil d'alerte (8 restants)</p>
                </div>
                <div className="py-2.5">
                  <p className="font-semibold text-slate-800">Résultats Laboratoire</p>
                  <p className="text-slate-500 mt-0.5">Biochimie validée pour Jean Dupont (Urgent)</p>
                </div>
                <div className="py-2.5">
                  <p className="font-semibold text-slate-800">Facture en attente</p>
                  <p className="text-slate-500 mt-0.5">Facture FACT-2026-0003 prête pour encaissement</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Primary Action Button */}
        {/* <div className="relative">
          <button
            onClick={() => {
              if (onOpenNewPatientModal) {
                onOpenNewPatientModal();
              } else if (onNavigate) {
                onNavigate('patients');
              } else {
                setShowQuickMenu(!showQuickMenu);
              }
            }}
            className="bg-blue-600 text-white px-5 py-2 rounded-full text-sm font-semibold shadow-lg shadow-blue-600/20 hover:bg-blue-700 active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Nouveau Patient</span>
          </button>
        </div> */}

        {/* User Role Profile Switcher */}
        <div className="relative pl-1">
          <button
            onClick={() => setShowRoleMenu(!showRoleMenu)}
            className="flex items-center gap-2.5 p-1 pl-3 rounded-full border border-slate-200 hover:bg-slate-50 transition-all cursor-pointer"
          >
            <div className="text-right hidden md:block">
              <div className="text-xs font-semibold text-slate-800">
                {currentUser?.prenom || 'Dr.'} {currentUser?.nom || 'Sarah Miller'}
              </div>
              <div className="text-[10px] text-slate-500 capitalize">
                {rolesList.find(r => r.role === currentUser?.role)?.label || currentUser?.role || 'Médecin'}
              </div>
            </div>
            <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-xs">
              {currentUser?.prenom?.charAt(0) || 'D'}{currentUser?.nom?.charAt(0) || 'R'}
            </div>
          </button>

          {/* Role Switcher Menu */}
          {showRoleMenu && (
            <div 
              className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-2xl border border-slate-200 py-2 z-50 animate-in fade-in zoom-in-95"
              onMouseLeave={() => setShowRoleMenu(false)}
            >
              <div className="px-4 py-2 border-b border-slate-100">
                <p className="text-xs font-bold text-slate-900">Changer de Profil</p>
                <p className="text-[11px] text-slate-500">Testez les permissions par rôle</p>
              </div>
              
              <div className="py-1">
                {rolesList.map((item) => {
                  const Icon = item.icon;
                  const isCurrent = currentUser?.role === item.role;
                  return (
                    <button
                      key={item.role}
                      onClick={() => handleRoleSelection(item.role)}
                      className={`w-full px-4 py-2.5 text-left flex items-start gap-3 transition-colors cursor-pointer ${
                        isCurrent ? 'bg-blue-50 text-blue-900 font-semibold' : 'hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <div className={`p-1.5 rounded-lg shrink-0 ${item.color}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold">{item.label}</span>
                          {isCurrent && (
                            <span className="text-[10px] font-bold text-blue-700 bg-blue-200/60 px-2 py-0.5 rounded-full">
                              Actif
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-slate-500 truncate mt-0.5">{item.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

      </div>
    </header>
  );
};
