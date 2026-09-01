import React, { useState } from 'react';
import {
  Settings,
  Building,
  Save,
  RotateCcw,
  Download,
  Database,
  Code2,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  Globe
} from 'lucide-react';
import { apiService } from '../services/apiService';
import { ClinicSettings } from '../types';

interface SettingsViewProps {
  settings: ClinicSettings;
  onUpdateSettings: (newSettings: ClinicSettings) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onUpdateSettings
}) => {
  const [formData, setFormData] = useState<ClinicSettings>({ ...settings });
  const [isSaved, setIsSaved] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    apiService.settings.update(formData);
    onUpdateSettings(formData);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  const handleResetData = () => {
    if (window.confirm('Voulez-vous réinitialiser toutes les données de démonstration de MediCare Connect ?')) {
      apiService.resetAllData();
      window.location.reload();
    }
  };

  const handleExportJSON = () => {
    const data = {
      patients: apiService.patients.getAll(),
      appointments: apiService.appointments.getAll(),
      consultations: apiService.consultations.getAll(),
      prescriptions: apiService.prescriptions.getAll(),
      medications: apiService.medications.getAll(),
      invoices: apiService.billing.getInvoices(),
      settings: formData
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `medicare_backup_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-1">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight font-['Josefin_Sans']">
            Paramètres Généraux du Centre Médical
          </h1>
          <p className="text-xs text-slate-500">
            Coordonnées légales, en-tête des documents médicaux, devise et maintenance des données
          </p>
        </div>

        {isSaved && (
          <div className="px-4 py-2 bg-emerald-100 text-emerald-800 rounded-xl font-bold text-xs flex items-center gap-1.5 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Paramètres enregistrés avec succès !</span>
          </div>
        )}
      </div>

      {/* Main Settings Form */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Form Left 2 Cols */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-6">
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            
            <div className="flex items-center gap-2 text-slate-800 font-bold text-sm pb-2 border-b border-slate-100">
              <Building className="w-4 h-4 text-teal-600" />
              <span>Identité & Coordonnées du Centre</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Nom de l'Établissement *</label>
                <input
                  type="text"
                  required
                  value={formData.nom}
                  onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg font-bold text-slate-900"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Slogan / Sous-titre</label>
                <input
                  type="text"
                  value={formData.slogan}
                  onChange={(e) => setFormData({ ...formData, slogan: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">N° d'Agrément Ministère Santé *</label>
                <input
                  type="text"
                  required
                  value={formData.numero_agrement}
                  onChange={(e) => setFormData({ ...formData, numero_agrement: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg font-mono font-bold text-teal-800"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Devise Monétaire *</label>
                <input
                  type="text"
                  required
                  value={formData.devise}
                  onChange={(e) => setFormData({ ...formData, devise: e.target.value })}
                  placeholder="EUR, USD, FCFA, MAD..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg font-bold"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="font-semibold text-slate-700 block mb-1">Adresse Géographique</label>
                <input
                  type="text"
                  value={formData.adresse}
                  onChange={(e) => setFormData({ ...formData, adresse: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Ville</label>
                <input
                  type="text"
                  value={formData.ville}
                  onChange={(e) => setFormData({ ...formData, ville: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Téléphone Standard</label>
                <input
                  type="text"
                  value={formData.telephone}
                  onChange={(e) => setFormData({ ...formData, telephone: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Email Officiel</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <button
                type="submit"
                className="px-6 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-bold flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Enregistrer les Modifications</span>
              </button>
            </div>

          </form>
        </div>

        {/* Right 1 Col: Data Management & Backend Switch Info */}
        <div className="space-y-6">
          
          {/* Data Maintenance */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4 text-xs">
            <div className="flex items-center gap-2 text-slate-800 font-bold text-sm">
              <Database className="w-4 h-4 text-teal-600" />
              <span>Gestion des Données & Sauvegarde</span>
            </div>

            <p className="text-slate-500 leading-relaxed">
              Toutes les données sont synchronisées en local dans votre navigateur via le service de simulation médicale.
            </p>

            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={handleExportJSON}
                className="w-full py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4 text-teal-600" />
                <span>Exporter Sauvegarde (JSON)</span>
              </button>

              <button
                type="button"
                onClick={handleResetData}
                className="w-full py-2.5 px-4 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Réinitialiser les Données Démo</span>
              </button>
            </div>
          </div>

          {/* Backend Integration Note for the developer */}
          <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 shadow-xs space-y-3 text-xs">
            <div className="flex items-center gap-2 text-teal-400 font-bold text-sm">
              <Code2 className="w-4 h-4" />
              <span>Connecteur Backend Django / REST</span>
            </div>

            <p className="text-slate-300 leading-relaxed">
              Pour brancher vos véritables APIs Django REST Framework / FastApi :
            </p>

            <div className="p-3 bg-slate-800 rounded-xl font-mono text-[11px] text-teal-300">
              Modifiez simplement le fichier <br />
              <strong className="text-white">src/services/apiService.ts</strong> <br />
              en remplaçant le localStorage par vos requêtes <strong className="text-teal-400">fetch()</strong> ou <strong className="text-teal-400">axios</strong>.
            </div>

            <span className="text-[10px] text-slate-400 block">
              Tous les composants consomment l’interface normalisée <code className="text-teal-400">apiService.*</code>.
            </span>
          </div>

        </div>

      </div>

    </div>
  );
};
