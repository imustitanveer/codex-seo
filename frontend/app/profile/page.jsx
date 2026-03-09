'use client';

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Camera } from 'lucide-react';
import { AuthGuard } from '@/components/auth-guard';
import { useAuth } from '@/providers/auth-provider';
import { authApi } from '@/services/auth-api';
import { API_BASE_URL } from '@/lib/config';

export default function ProfilePage() {
  const { token, user, setUser, refreshUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [status, setStatus] = useState('');

  const updateMutation = useMutation({
    mutationFn: () => authApi.updateMe(token, { name, bio }),
    onSuccess: async (res) => {
      setUser(res?.data?.user || user);
      setStatus('Profile saved');
      await refreshUser();
    },
    onError: (err) => setStatus(err.message || 'Failed to update')
  });

  const uploadMutation = useMutation({
    mutationFn: (file) => authApi.uploadAvatar(token, file),
    onSuccess: async (res) => {
      setUser(res?.data?.user || user);
      setStatus('Profile picture updated');
      await refreshUser();
    },
    onError: (err) => setStatus(err.message || 'Failed to upload')
  });

  return (
    <AuthGuard>
      <div className="app-shell space-y-6 py-8">
        <h1 className="text-3xl font-semibold tracking-tight">Profile settings</h1>

        <div className="card p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            {user?.profilePicture ? (
              <img src={`${API_BASE_URL}${user.profilePicture}`} alt="avatar" className="h-20 w-20 rounded-full object-cover" />
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-slate-200 text-2xl font-semibold">
                {user?.name?.slice(0, 1)?.toUpperCase() || 'U'}
              </div>
            )}
            <div className="flex-1">
              <p className="text-lg font-semibold">{user?.name}</p>
              <p className="text-sm text-slate-500">{user?.email}</p>
            </div>
            <label className="btn-secondary cursor-pointer">
              <Camera className="mr-2 h-4 w-4" />
              Change avatar
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) uploadMutation.mutate(file);
                }}
              />
            </label>
          </div>
        </div>

        <div className="card p-6">
          <h2 className="text-xl font-semibold">Account details</h2>
          <div className="mt-4 space-y-3">
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" />
            <textarea className="input min-h-28" value={bio || ''} onChange={(e) => setBio(e.target.value)} placeholder="Bio" />
            <button className="btn-primary" onClick={() => updateMutation.mutate()} disabled={updateMutation.isPending}>
              {updateMutation.isPending ? 'Saving...' : 'Save profile'}
            </button>
            {status && <p className="text-sm text-slate-600">{status}</p>}
          </div>
        </div>
      </div>
    </AuthGuard>
  );
}
