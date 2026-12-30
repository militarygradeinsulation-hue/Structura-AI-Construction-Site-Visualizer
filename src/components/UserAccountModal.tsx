import React, { useState } from 'react';
import { X, ShieldCheck, UserCheck, Key, Database, RefreshCw, CheckCircle2 } from 'lucide-react';
import { UserProfile } from '../types';

interface UserAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile;
  onUpdateUser: (user: UserProfile) => void;
}

export function UserAccountModal({
  isOpen,
  onClose,
  user,
  onUpdateUser,
}: UserAccountModalProps) {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [role, setRole] = useState<UserProfile['role']>(user.role);
  const [savedSuccess, setSavedSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateUser({
      ...user,
      name,
      email,
      role,
      isLoggedIn: true,
    });
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 900);
  };

  const handleQuickSwitch = (newRole: UserProfile['role'], newName: string) => {
    setName(newName);
    setRole(newRole);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl max-w-md w-full shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800 bg-zinc-950">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-zinc-100">User Profile & Access</h3>
              <p className="text-xs text-zinc-400">Workspace identity & role authentication</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-md text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSave} className="p-5 space-y-4">
          <div className="bg-zinc-950 border border-zinc-800/80 rounded-lg p-3 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-400 flex items-center gap-1.5 font-mono">
                <Database className="w-3.5 h-3.5 text-amber-400" />
                Local Session Storage
              </span>
              <span className="text-emerald-400 font-mono text-[11px] bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                Active & Persistent
              </span>
            </div>
            <p className="text-[11px] text-zinc-400">
              Projects, blueprint takeoffs, videos, and chat history are securely stored in your browser's persistent cache.
            </p>
          </div>

          {/* Quick Role Switcher */}
          <div>
            <label className="text-xs font-medium text-zinc-300 mb-2 block">Quick Persona Select</label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { role: 'Lead Architect' as const, name: 'Elena Vance (Architect)' },
                { role: 'Chief Estimator' as const, name: 'Marcus Brody (Estimator)' },
                { role: 'Safety Inspector' as const, name: 'Sarah Jenkins (OSHA Lead)' },
                { role: 'General Contractor' as const, name: 'David Miller (Site GC)' },
              ].map((p) => (
                <button
                  type="button"
                  key={p.role}
                  onClick={() => handleQuickSwitch(p.role, p.name)}
                  className={`text-left p-2 rounded-lg border text-xs transition ${
                    role === p.role
                      ? 'border-amber-500/50 bg-amber-500/10 text-amber-300'
                      : 'border-zinc-800 bg-zinc-950 hover:bg-zinc-850 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <p className="font-semibold truncate">{p.role}</p>
                  <p className="text-[10px] text-zinc-400 truncate">{p.name.split(' ')[0]}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-xs text-zinc-300 font-medium block mb-1">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-100 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="text-xs text-zinc-300 font-medium block mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-100 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="text-xs text-zinc-300 font-medium block mb-1">Role Title</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as any)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-100 focus:outline-none focus:border-amber-500"
              >
                <option value="Lead Architect">Lead Architect</option>
                <option value="Chief Estimator">Chief Estimator</option>
                <option value="Safety Inspector">Safety Inspector</option>
                <option value="General Contractor">General Contractor</option>
              </select>
            </div>
          </div>

          {/* Footer actions */}
          <div className="pt-3 border-t border-zinc-800 flex items-center justify-between">
            <button
              type="button"
              onClick={onClose}
              className="text-xs text-zinc-400 hover:text-zinc-200 px-3 py-2"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold text-xs px-4 py-2 rounded-lg transition shadow-md shadow-amber-500/20"
            >
              {savedSuccess ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-zinc-950" />
                  Saved!
                </>
              ) : (
                <>
                  <UserCheck className="w-3.5 h-3.5" />
                  Save Identity
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
