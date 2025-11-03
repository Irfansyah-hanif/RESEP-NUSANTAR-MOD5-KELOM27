// src/pages/ProfilePage.jsx
import { useState, useEffect } from 'react';
import { User, Camera, Save, Loader, Edit, X, CheckCircle, AlertCircle } from 'lucide-react';
import userService from '../services/userService';
import FavoriteRecipesSection from '../components/profile/FavoriteRecipesSection'; // Komponen baru

// Komponen terpisah untuk Form Profile
function ProfileForm({ profile, onSave, isLoading, isEditing, onToggleEdit, onAvatarChange }) {
  const [username, setUsername] = useState(profile.username);
  const [bio, setBio] = useState(profile.bio);
  const [avatarPreview, setAvatarPreview] = useState(profile.avatar);
  const [error, setError] = useState('');

  useEffect(() => {
    setUsername(profile.username);
    setBio(profile.bio);
    setAvatarPreview(profile.avatar);
  }, [profile]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) { // Batas 2MB
        setError('Ukuran file avatar maksimal 2MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result);
        onAvatarChange(reader.result); 
      };
      reader.readAsDataURL(file);
      setError('');
    }
  };
  
  const handleRemoveAvatar = () => {
    setAvatarPreview(null);
    onAvatarChange(null);
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!username.trim()) {
      setError('Nama pengguna tidak boleh kosong');
      return;
    }
    setError('');
    onSave({ 
      username: username.trim(), 
      bio: bio.trim(), 
      avatar: avatarPreview 
    });
  };

  const isChanged = username.trim() !== (profile.username || 'Pengguna') || 
                    bio.trim() !== (profile.bio || '') || 
                    avatarPreview !== profile.avatar;

  return (
    <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-6 md:p-8 shadow-xl border border-white/40 mb-8">
      <div className="flex items-center justify-between mb-6 border-b pb-4 border-slate-200">
        <h2 className="text-2xl font-bold text-slate-800">Informasi Profile</h2>
        <button 
          onClick={onToggleEdit}
          className={`flex items-center gap-2 px-4 py-2 text-white rounded-xl transition-colors font-medium text-sm ${isEditing ? 'bg-red-500 hover:bg-red-600' : 'bg-blue-500 hover:bg-blue-600'}`}
          disabled={isLoading}
        >
          {isEditing ? (
            <><X className="w-4 h-4" />Batal</>
          ) : (
            <><Edit className="w-4 h-4" />Edit Profile</>
          )}
        </button>
      </div>

      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 rounded-xl p-3 text-sm text-red-600">
          <AlertCircle className="w-4 h-4 inline mr-2" />{error}
        </div>
      )}
      
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Avatar Section */}
        <div className="flex flex-col items-center">
          <div className="relative w-32 h-32 rounded-full bg-slate-200 flex items-center justify-center overflow-hidden mb-4 border-4 border-white shadow-lg">
            {avatarPreview ? (
              <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              <User className="w-16 h-16 text-slate-500" />
            )}
            {isEditing && (
              <label htmlFor="avatar-upload" className="absolute inset-0 bg-black/40 flex items-center justify-center cursor-pointer opacity-0 hover:opacity-100 transition-opacity" title="Ganti Avatar">
                <Camera className="w-6 h-6 text-white" />
                <input type="file" id="avatar-upload" accept="image/jpeg,image/jpg,image/png,image/webp" onChange={handleFileChange} className="hidden" />
              </label>
            )}
          </div>
          {isEditing && avatarPreview && (
            <button type="button" onClick={handleRemoveAvatar} className="text-sm text-red-500 hover:text-red-700 font-medium transition-colors">
              Hapus Avatar
            </button>
          )}
        </div>

        {/* User ID (Read Only) */}
        <div className="bg-slate-50 p-4 rounded-xl">
          <p className="text-xs font-medium text-slate-500">ID Pengguna (Non-editable)</p>
          <p className="text-sm font-mono text-slate-700 break-all">{profile.userId}</p>
        </div>

        {/* Username */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Nama Pengguna</label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            disabled={!isEditing || isLoading}
            className={`w-full px-4 py-3 border rounded-xl focus:ring-2 ${isEditing ? 'border-slate-300 focus:ring-blue-500 focus:border-blue-500' : 'border-transparent bg-white/70 text-slate-700 cursor-default shadow-inner'}`}
          />
        </div>

        {/* Bio */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Bio/Deskripsi Singkat</label>
          <textarea
            value={bio || ''}
            onChange={(e) => setBio(e.target.value)}
            disabled={!isEditing || isLoading}
            rows={3}
            maxLength={150}
            className={`w-full px-4 py-3 border rounded-xl focus:ring-2 resize-none ${isEditing ? 'border-slate-300 focus:ring-blue-500 focus:border-blue-500' : 'border-transparent bg-white/70 text-slate-700 cursor-default shadow-inner'}`}
          />
          <p className="text-xs text-slate-500 mt-1 text-right">{(bio || '').length}/150</p>
        </div>
        
        {isEditing && (
          <button
            type="submit"
            className="w-full py-3 bg-green-600 text-white font-semibold rounded-xl hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            disabled={isLoading || !isChanged}
          >
            {isLoading ? (
              <><Loader className="w-5 h-5 animate-spin" /><span>Menyimpan...</span></>
            ) : (
              <><Save className="w-5 h-5" /><span>Simpan Perubahan</span></>
            )}
          </button>
        )}
      </form>
    </div>
  );
}

// Komponen Utama ProfilePage
export default function ProfilePage({ onRecipeClick }) {
  const [profile, setProfile] = useState(userService.getUserProfile());
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  
  const handleSaveProfile = async (updatedData) => {
    setLoading(true);
    setMessage({ type: '', text: '' });
    
    try {
        const result = userService.saveUserProfile(updatedData); // Simpan semua data
        if (result.success) {
          setProfile(result.data);
          setMessage({ type: 'success', text: 'Profile berhasil diperbarui!' });
          setIsEditing(false); // Keluar dari mode edit
        } else {
          throw new Error(result.message);
        }
    } catch (e) {
        setMessage({ type: 'error', text: e.message || 'Gagal memperbarui profile.' });
    }

    setLoading(false);
    setTimeout(() => setMessage({ type: '', text: '' }), 5000);
  };

  const handleToggleEdit = () => {
    setIsEditing(prev => !prev);
    if (isEditing) {
      setProfile(userService.getUserProfile()); // Reset perubahan jika "Batal"
      setMessage({ type: '', text: '' });
    }
  }

  const handleAvatarChange = (newAvatar) => {
    setProfile(prev => ({ ...prev, avatar: newAvatar }));
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 pb-20 md:pb-8">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-3xl md:text-4xl font-bold text-slate-800 mb-8">
          Profile Saya
        </h1>

        {/* Notifikasi Sukses/Error */}
        {message.text && (
          <div className={`mb-6 p-4 rounded-xl border ${
            message.type === 'success' ? 'bg-green-50 border-green-200 text-green-700' : 'bg-red-50 border-red-200 text-red-700'
          }`}>
            <p className="flex items-center gap-2 font-medium">
              {message.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
              {message.text}
            </p>
          </div>
        )}

        {/* Form Profile */}
        <ProfileForm 
          profile={profile} 
          onSave={handleSaveProfile} 
          isLoading={loading} 
          isEditing={isEditing}
          onToggleEdit={handleToggleEdit}
          onAvatarChange={handleAvatarChange}
        />

        {/* Bagian Resep Favorit */}
        <FavoriteRecipesSection
          onRecipeClick={onRecipeClick}
        />
      </div>
    </div>
  );
}