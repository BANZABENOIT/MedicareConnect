import React, { useState, useEffect } from 'react';
import {
  Users,
  ShieldCheck,
  Plus,
  Search,
  Lock,
  Mail,
  Phone,
  KeyRound,
  History,
  CheckCircle2,
  AlertTriangle,
  UserCheck
} from 'lucide-react';
import { apiService } from '../services/apiService';
import { User, AuditLog, UserRole, ClinicSettings } from '../types';

interface UsersViewProps {
  currentUser: User;
  onSwitchUser?: (user: User) => void;
  settings: ClinicSettings;
}

export const UsersView: React.FC<UsersViewProps> = ({
  currentUser,
  onSwitchUser,
  settings
}) => {
  const [users, setUsers] = useState<User[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [activeTab, setActiveTab] = useState<'users' | 'audit'>('users');
  const [searchTerm, setSearchTerm] = useState('');

  // New User Modal
  const [isCreatingUser, setIsCreatingUser] = useState(false);
  const [newUserData, setNewUserData] = useState({
    nom: '',
    prenom: '',
    email: '',
    role: 'medecin' as UserRole,
    specialite: '',
    telephone: '+33 1 00 00 00 00'
  });

  const loadData = () => {
    setUsers(apiService.users.getAll());
    setAuditLogs(apiService.audit.getAll());
  };

  useEffect(() => {
    loadData();
    const handleUpdate = () => loadData();
    window.addEventListener('medicare_data_updated', handleUpdate);
    return () => window.removeEventListener('medicare_data_updated', handleUpdate);
  }, []);

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserData.nom || !newUserData.prenom || !newUserData.email) {
      alert('Veuillez renseigner le nom, le prénom et l’email.');
      return;
    }

    apiService.users.create({
      nom: newUserData.nom.toUpperCase(),
      prenom: newUserData.prenom,
      email: newUserData.email,
      role: newUserData.role,
      specialite: newUserData.specialite,
      telephone: newUserData.telephone,
      actif: true
    });

    setIsCreatingUser(false);
  };

  const getRoleBadge = (role: UserRole) => {
    switch (role) {
      case 'admin':
        return <span className="px-2.5 py-0.5 rounded-full font-bold text-[10px] bg-purple-100 text-purple-800">Administrateur</span>;
      case 'medecin':
        return <span className="px-2.5 py-0.5 rounded-full font-bold text-[10px] bg-teal-100 text-teal-800">Médecin Praticien</span>;
      case 'infirmier':
        return <span className="px-2.5 py-0.5 rounded-full font-bold text-[10px] bg-blue-100 text-blue-800">Infirmier(ère)</span>;
      case 'receptionniste':
        return <span className="px-2.5 py-0.5 rounded-full font-bold text-[10px] bg-amber-100 text-amber-800">Accueil & Admission</span>;
      case 'pharmacien':
        return <span className="px-2.5 py-0.5 rounded-full font-bold text-[10px] bg-emerald-100 text-emerald-800">Pharmacien</span>;
      case 'laborantin':
        return <span className="px-2.5 py-0.5 rounded-full font-bold text-[10px] bg-rose-100 text-rose-800">Laborantin</span>;
      case 'caissier':
        return <span className="px-2.5 py-0.5 rounded-full font-bold text-[10px] bg-indigo-100 text-indigo-800">Caissier</span>;
      default:
        return <span className="px-2.5 py-0.5 rounded-full font-bold text-[10px] bg-slate-100 text-slate-800">{role}</span>;
    }
  };

  const filteredUsers = users.filter((u) => {
    const q = searchTerm.toLowerCase();
    return (
      u.nom.toLowerCase().includes(q) ||
      u.prenom.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.role.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-1">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight font-['Josefin_Sans']">
            Comptes Utilisateurs, Rôles (RBAC) & Audit
          </h1>
          <p className="text-xs text-slate-500">
            Gestion des habilitations selon le profil de santé et traçabilité des opérations
          </p>
        </div>

        <button
          onClick={() => setIsCreatingUser(true)}
          className="flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-white bg-teal-600 hover:bg-teal-700 rounded-xl shadow-xs transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Créer un Compte</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200">
        <button
          onClick={() => setActiveTab('users')}
          className={`pb-3 px-4 font-bold text-xs border-b-2 transition-all flex items-center gap-1.5 ${
            activeTab === 'users' ? 'border-teal-600 text-teal-700' : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Utilisateurs & Profils ({users.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('audit')}
          className={`pb-3 px-4 font-bold text-xs border-b-2 transition-all flex items-center gap-1.5 ${
            activeTab === 'audit' ? 'border-teal-600 text-teal-700' : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <History className="w-4 h-4" />
          <span>Journal d’Audit & Sécurité ({auditLogs.length})</span>
        </button>
      </div>

      {/* TAB 1: USERS */}
      {activeTab === 'users' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200 text-xs">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Rechercher par nom, rôle, email..."
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 focus:bg-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredUsers.map((user) => (
              <div key={user.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-teal-100 text-teal-800 flex items-center justify-center font-bold text-sm">
                      {user.prenom.charAt(0)}{user.nom.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm">
                        {user.prenom} {user.nom}
                      </h3>
                      <span className="text-[11px] text-slate-400">{user.email}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-between">
                  {getRoleBadge(user.role)}
                  {user.specialite && (
                    <span className="text-xs text-slate-500 font-medium">{user.specialite}</span>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-400 text-[11px]">
                    Dernière connexion : {user.derniere_connexion || 'Aujourd’hui'}
                  </span>
                  {onSwitchUser && (
                    <button
                      onClick={() => onSwitchUser(user)}
                      className="text-teal-700 font-bold hover:underline"
                    >
                      Basculer
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: AUDIT LOG */}
      {activeTab === 'audit' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Date & Heure</th>
                  <th className="py-3 px-4">Utilisateur</th>
                  <th className="py-3 px-4">Module</th>
                  <th className="py-3 px-4">Action</th>
                  <th className="py-3 px-4">Description</th>
                  <th className="py-3 px-4">Adresse IP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-mono text-slate-500 whitespace-nowrap">
                      {log.date} • {log.heure}
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-900">
                      {log.user_nom}
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">
                        {log.module}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-teal-800">
                      {log.action}
                    </td>
                    <td className="py-3 px-4 text-slate-700">
                      {log.description}
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px] text-slate-400">
                      {log.adresse_ip || '127.0.0.1'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* NEW USER MODAL */}
      {isCreatingUser && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
              <div>
                <h3 className="text-base font-bold text-slate-900 font-['Josefin_Sans']">
                  Créer un Compte Utilisateur
                </h3>
                <p className="text-xs text-slate-500">Attribution des privilèges d'accès</p>
              </div>
              <button
                onClick={() => setIsCreatingUser(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="p-6 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Nom *</label>
                  <input
                    type="text"
                    required
                    value={newUserData.nom}
                    onChange={(e) => setNewUserData({ ...newUserData, nom: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Prénom *</label>
                  <input
                    type="text"
                    required
                    value={newUserData.prenom}
                    onChange={(e) => setNewUserData({ ...newUserData, prenom: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Email Professionnel *</label>
                <input
                  type="email"
                  required
                  value={newUserData.email}
                  onChange={(e) => setNewUserData({ ...newUserData, email: e.target.value })}
                  placeholder="nom.prenom@medicare.fr"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Rôle dans l’Établissement *</label>
                <select
                  value={newUserData.role}
                  onChange={(e) => setNewUserData({ ...newUserData, role: e.target.value as any })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg font-bold text-teal-800"
                >
                  <option value="medecin">Médecin Praticien</option>
                  <option value="infirmier">Infirmier(ère)</option>
                  <option value="receptionniste">Accueil / Admission</option>
                  <option value="pharmacien">Pharmacien</option>
                  <option value="laborantin">Laborantin</option>
                  <option value="caissier">Caissier / Facturation</option>
                  <option value="admin">Administrateur Système</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Spécialité (si médecin/soignant)</label>
                <input
                  type="text"
                  value={newUserData.specialite}
                  onChange={(e) => setNewUserData({ ...newUserData, specialite: e.target.value })}
                  placeholder="Ex: Cardiologie, Pédiatrie..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>

              <div className="pt-4 border-t border-slate-200 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsCreatingUser(false)}
                  className="px-4 py-2 text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl font-semibold"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-white bg-teal-600 hover:bg-teal-700 rounded-xl font-bold shadow-xs"
                >
                  Créer l'Utilisateur
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
