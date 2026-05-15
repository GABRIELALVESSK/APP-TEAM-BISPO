import { useState, useEffect } from 'react';
import { Camera, Save, Key, Shield, User, Bell } from 'lucide-react';
import Image from 'next/image';

export function PerfilPage() {
  const [successMessage, setSuccessMessage] = useState('');
  
  const [profileData, setProfileData] = useState({
    name: 'Gabriel Alves',
    email: 'gabriel@escola.com',
    phone: '(11) 99999-9999',
    role: 'Administrador',
    avatar: 'https://i.pravatar.cc/150?u=gabriel'
  });

  const [notificationSettings, setNotificationSettings] = useState({
    emailAlerts: true,
    pushNotifications: true,
    marketingEmails: false,
    newStudentAlerts: true
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: ''
  });

  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    // Load from local storage
    const savedProfile = localStorage.getItem('@teambispo:userProfile');
    if (savedProfile) {
      setProfileData(JSON.parse(savedProfile));
    }
    const savedNotifs = localStorage.getItem('@teambispo:userNotifications');
    if (savedNotifs) {
      setNotificationSettings(JSON.parse(savedNotifs));
    }
  }, []);

  const showSuccess = (msg: string) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  const showError = (msg: string) => {
    setErrorMessage(msg);
    setTimeout(() => setErrorMessage(''), 3000);
  };

  const handleSaveProfile = () => {
    localStorage.setItem('@teambispo:userProfile', JSON.stringify(profileData));
    
    // Dispatch an event just in case Sidebar wants to read the avatar/name
    window.dispatchEvent(new Event('userProfileUpdated'));
    
    showSuccess('Perfil atualizado com sucesso!');
  };

  const handleSaveNotifications = () => {
    localStorage.setItem('@teambispo:userNotifications', JSON.stringify(notificationSettings));
    showSuccess('Preferências de notificação salvas!');
  };

  const handleUpdatePassword = () => {
    if (!passwordData.currentPassword || !passwordData.newPassword) {
      showError('Preencha a senha atual e a nova senha.');
      return;
    }
    // Simulate password update
    setPasswordData({ currentPassword: '', newPassword: '' });
    showSuccess('Senha atualizada com segurança!');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {/* Toast de Sucesso */}
      {successMessage && (
        <div className="fixed top-6 right-6 z-50 bg-[#FFDE21] text-black px-6 py-3 rounded-2xl font-bold flex items-center gap-2 animate-in fade-in slide-in-from-top-4 duration-300 shadow-2xl">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
          {successMessage}
        </div>
      )}

      {/* Toast de Erro */}
      {errorMessage && (
        <div className="fixed top-6 right-6 z-50 bg-red-500 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 animate-in fade-in slide-in-from-top-4 duration-300 shadow-2xl">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="15" y1="9" x2="9" y2="15"></line>
            <line x1="9" y1="9" x2="15" y2="15"></line>
          </svg>
          {errorMessage}
        </div>
      )}

      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Meu Perfil</h1>
        <p className="text-zinc-400">Gerencie suas informações pessoais e credenciais de acesso.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Coluna Esquerda: Informações Principais */}
        <div className="md:col-span-2 space-y-6">
          <div className="bg-[#121214] border border-[#1C1C1F] rounded-3xl p-6 md:p-8">
            <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
              <User className="w-5 h-5 text-[#FFDE21]" />
              Dados Pessoais
            </h2>
            
            <div className="flex flex-col sm:flex-row gap-8 items-start mb-8">
              <div className="relative group">
                <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-[#1C1C1F] relative">
                  <Image src={profileData.avatar} alt="Avatar" fill className="object-cover" />
                  <label htmlFor="avatar-upload" className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                    <Camera className="w-6 h-6 text-white" />
                  </label>
                </div>
                <label 
                  htmlFor="avatar-upload"
                  className="absolute -bottom-2 right-0 bg-[#FFDE21] text-black w-8 h-8 rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform cursor-pointer"
                >
                  <Camera className="w-4 h-4" />
                </label>
                <input 
                  id="avatar-upload" 
                  type="file" 
                  accept="image/*" 
                  className="hidden" 
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onloadend = () => {
                        setProfileData({...profileData, avatar: reader.result as string});
                      };
                      reader.readAsDataURL(file);
                    }
                  }} 
                />
              </div>

              <div className="flex-1 w-full space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-zinc-400 mb-1.5">Nome Completo</label>
                    <input 
                      type="text"
                      className="w-full bg-[#0A0A0C] border border-[#27272A] rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-[#FFDE21] transition-colors"
                      value={profileData.name}
                      onChange={(e) => setProfileData({...profileData, name: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-400 mb-1.5">Cargo</label>
                    <input 
                      type="text"
                      disabled
                      className="w-full bg-[#1C1C1F] border border-[#27272A] rounded-xl px-4 py-2.5 text-zinc-500 cursor-not-allowed"
                      value={profileData.role}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-400 mb-1.5">E-mail Principal</label>
                    <input 
                      type="email"
                      className="w-full bg-[#0A0A0C] border border-[#27272A] rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-[#FFDE21] transition-colors"
                      value={profileData.email}
                      onChange={(e) => setProfileData({...profileData, email: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-400 mb-1.5">Telefone</label>
                    <input 
                      type="text"
                      className="w-full bg-[#0A0A0C] border border-[#27272A] rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-[#FFDE21] transition-colors"
                      value={profileData.phone}
                      onChange={(e) => setProfileData({...profileData, phone: e.target.value})}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-[#1C1C1F]">
              <button 
                onClick={handleSaveProfile}
                className="bg-[#FFDE21] text-black px-6 py-2.5 rounded-xl font-semibold hover:bg-[#d4ca50] transition-colors flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                Salvar Alterações
              </button>
            </div>
          </div>

          <div className="bg-[#121214] border border-[#1C1C1F] rounded-3xl p-6 md:p-8">
            <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
              <Key className="w-5 h-5 text-[#FFDE21]" />
              Segurança e Acesso
            </h2>
            
            <div className="space-y-4 max-w-md">
              <div>
                <label className="block text-sm font-medium text-zinc-400 mb-1.5">Senha Atual</label>
                <input 
                  type="password"
                  className="w-full bg-[#0A0A0C] border border-[#27272A] rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-[#FFDE21] transition-colors"
                  placeholder="••••••••"
                  value={passwordData.currentPassword}
                  onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-400 mb-1.5">Nova Senha</label>
                <input 
                  type="password"
                  className="w-full bg-[#0A0A0C] border border-[#27272A] rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-[#FFDE21] transition-colors"
                  placeholder="Deixe em branco para não alterar"
                  value={passwordData.newPassword}
                  onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                />
              </div>
              <div className="pt-4 flex justify-between items-center">
                <button className="text-zinc-400 hover:text-white text-sm transition-colors">
                  Esqueci minha senha
                </button>
                <button 
                  onClick={handleUpdatePassword}
                  className="bg-[#27272A] text-white px-5 py-2 rounded-xl font-medium hover:bg-[#3F3F46] transition-colors flex items-center gap-2"
                >
                  <Shield className="w-4 h-4" />
                  Atualizar Senha
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Coluna Direita: Notificações e Outros */}
        <div className="space-y-6">
          <div className="bg-[#121214] border border-[#1C1C1F] rounded-3xl p-6">
            <h2 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
              <Bell className="w-4 h-4 text-[#FFDE21]" />
              Notificações
            </h2>
            
            <div className="space-y-5">
              <label className="flex items-start justify-between cursor-pointer group">
                <div className="pr-4">
                  <div className="text-sm font-medium text-zinc-200 group-hover:text-white transition-colors">Alertas por E-mail</div>
                  <div className="text-xs text-zinc-500 mt-1 leading-relaxed">Receba comunicados e avisos importantes.</div>
                </div>
                <div className="relative inline-flex items-center cursor-pointer shrink-0 mt-1">
                  <input type="checkbox" className="sr-only peer" checked={notificationSettings.emailAlerts} onChange={() => setNotificationSettings({...notificationSettings, emailAlerts: !notificationSettings.emailAlerts})} />
                  <div className="w-11 h-6 bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#FFDE21]"></div>
                </div>
              </label>

              <label className="flex items-start justify-between cursor-pointer group">
                <div className="pr-4">
                  <div className="text-sm font-medium text-zinc-200 group-hover:text-white transition-colors">Notificações Push</div>
                  <div className="text-xs text-zinc-500 mt-1 leading-relaxed">Receba notificações no navegador.</div>
                </div>
                <div className="relative inline-flex items-center cursor-pointer shrink-0 mt-1">
                  <input type="checkbox" className="sr-only peer" checked={notificationSettings.pushNotifications} onChange={() => setNotificationSettings({...notificationSettings, pushNotifications: !notificationSettings.pushNotifications})} />
                  <div className="w-11 h-6 bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#FFDE21]"></div>
                </div>
              </label>

              <label className="flex items-start justify-between cursor-pointer group">
                <div className="pr-4">
                  <div className="text-sm font-medium text-zinc-200 group-hover:text-white transition-colors">Alertas de Novos Alunos</div>
                  <div className="text-xs text-zinc-500 mt-1 leading-relaxed">Avisos imediatos sobre novas matrículas.</div>
                </div>
                <div className="relative inline-flex items-center cursor-pointer shrink-0 mt-1">
                  <input type="checkbox" className="sr-only peer" checked={notificationSettings.newStudentAlerts} onChange={() => setNotificationSettings({...notificationSettings, newStudentAlerts: !notificationSettings.newStudentAlerts})} />
                  <div className="w-11 h-6 bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#FFDE21]"></div>
                </div>
              </label>
            </div>
            
            <button 
              onClick={handleSaveNotifications}
              className="mt-6 w-full py-2 bg-[#27272A] hover:bg-[#3F3F46] text-white rounded-xl text-sm font-medium transition-colors"
            >
              Salvar Preferências
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
