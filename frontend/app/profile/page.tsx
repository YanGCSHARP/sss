"use client";

import { useEffect, useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { users as usersApi, ApiError } from "@/lib/api";
import type { UserProfile, ChangePasswordRequest } from "@/lib/types";
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/components/Toast";
import ProtectedRoute from "@/components/ProtectedRoute";
import { User as UserIcon, Shield, Lock, CreditCard, LogOut, Mail, Clock, ShieldCheck, Key } from "lucide-react";
import { cn } from "@/lib/utils";

function ProfileContent() {
  const router = useRouter();
  const { logout, user } = useAuth();
  const { toast } = useToast();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"account" | "security">("account");

  const [pwdReq, setPwdReq] = useState<ChangePasswordRequest>({
    currentPassword: "",
    newPassword: "",
  });
  const [pwdLoading, setPwdLoading] = useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    setLoading(true);
    try {
      // Mock data bypass - replace when real API is ready
      // const data = await usersApi.getProfile();
      setTimeout(() => {
        setProfile({
          id: user?.id || "user-1",
          email: user?.email || "vip.guest@myhotel.com",
          username: user?.username || "VIP Guest",
          role: user?.role || "Guest",
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 365).toISOString(),
          loyaltyPoints: 12500,
        });
        setLoading(false);
      }, 600);
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Ошибка загрузки профиля", "error");
      setLoading(false);
    }
  }

  async function handlePasswordSubmit(e: FormEvent) {
    e.preventDefault();
    setPwdLoading(true);
    try {
      await usersApi.changePassword(pwdReq);
      toast("Пароль успешно изменен", "success");
      setPwdReq({ currentPassword: "", newPassword: "" });
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Ошибка при смене пароля", "error");
    } finally {
      setPwdLoading(false);
    }
  }

  function handleLogout() {
    logout();
    router.push("/auth/login");
  }

  if (loading || !profile) {
    return (
      <div className="min-h-screen pt-32 pb-24 px-4 bg-hotel-bg flex justify-center">
        <div className="animate-pulse bg-hotel-surface h-96 w-full max-w-4xl rounded-3xl border border-white/5" />
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-32 pb-24 px-4 sm:px-6 bg-hotel-bg selection:bg-hotel-gold/30">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
           <div>
             <h1 className="font-display text-4xl sm:text-5xl text-hotel-cream font-light tracking-tight mb-2">Мой профиль</h1>
             <p className="text-hotel-muted text-sm flex items-center gap-2">
               <ShieldCheck size={16} className="text-hotel-gold" /> Привилегированный гость
             </p>
           </div>
           
           <div className="flex bg-hotel-surface p-1.5 rounded-2xl border border-white/5">
             <button
               onClick={() => setActiveTab("account")}
               className={cn(
                 "px-6 py-2.5 rounded-xl text-sm font-medium transition-all flex items-center gap-2",
                 activeTab === "account" 
                   ? "bg-hotel-gold text-black shadow-lg shadow-hotel-gold/20" 
                   : "text-hotel-muted hover:text-hotel-cream hover:bg-white/5"
               )}
             >
               <UserIcon size={16} /> Данные
             </button>
             <button
               onClick={() => setActiveTab("security")}
               className={cn(
                 "px-6 py-2.5 rounded-xl text-sm font-medium transition-all flex items-center gap-2",
                 activeTab === "security" 
                   ? "bg-hotel-gold text-black shadow-lg shadow-hotel-gold/20" 
                   : "text-hotel-muted hover:text-hotel-cream hover:bg-white/5"
               )}
             >
               <Lock size={16} /> Безопасность
             </button>
           </div>
        </div>

        <div className="bg-hotel-surface border border-white/10 rounded-3xl p-6 sm:p-10 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-32 bg-hotel-gold/5 blur-[100px] rounded-full pointer-events-none" />
          
          {activeTab === "account" ? (
             <div className="space-y-8 relative z-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
               <div className="flex items-center gap-6 pb-8 border-b border-white/5">
                  <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-hotel-gold/20 to-hotel-gold/5 border border-hotel-gold/20 flex items-center justify-center text-hotel-gold text-3xl font-display uppercase">
                     {profile.email.charAt(0)}
                  </div>
                  <div>
                    <h2 className="text-2xl font-display text-hotel-cream mb-1">{profile.email.split('@')[0]}</h2>
                    <p className="text-hotel-muted text-sm">{profile.role === 'Admin' ? 'Администратор' : 'Гость'}</p>
                  </div>
               </div>

               <div className="grid sm:grid-cols-2 gap-8">
                  <div className="space-y-1">
                    <p className="text-xs uppercase tracking-widest text-hotel-muted flex items-center gap-2"><Mail size={14}/> Email адрес</p>
                    <p className="text-lg text-hotel-cream font-light">{profile.email}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs uppercase tracking-widest text-hotel-muted flex items-center gap-2"><Clock size={14}/> Дата регистрации</p>
                    <p className="text-lg text-hotel-cream font-light">{new Date(profile.createdAt).toLocaleDateString('ru-RU')}</p>
                  </div>
                  {profile.loyaltyPoints !== undefined && (
                    <div className="space-y-1">
                      <p className="text-xs uppercase tracking-widest text-hotel-muted flex items-center gap-2"><CreditCard size={14}/> Баллы лояльности</p>
                      <p className="text-2xl font-display text-hotel-gold">{profile.loyaltyPoints}</p>
                    </div>
                  )}
               </div>

               <div className="pt-8 border-t border-white/5 flex gap-4">
                 <button 
                   onClick={handleLogout}
                   className="flex items-center gap-2 px-6 py-3 rounded-xl border border-red-500/20 text-red-400 hover:bg-red-500/10 transition-colors"
                 >
                   <LogOut size={16} /> Выйти из аккаунта
                 </button>
               </div>
             </div>
          ) : (
             <div className="max-w-md relative z-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
               <div className="mb-8">
                 <h2 className="text-2xl font-display text-hotel-cream mb-2">Изменение пароля</h2>
                 <p className="text-hotel-muted text-sm">Убедитесь, что ваш новый пароль содержит не менее 6 символов.</p>
               </div>

               <form onSubmit={handlePasswordSubmit} className="space-y-6">
                 <div>
                    <label className="flex items-center gap-2 text-xs uppercase tracking-widest text-hotel-muted mb-2">
                       <Key size={14} /> Текущий пароль
                    </label>
                    <input 
                      type="password" 
                      required 
                      className="w-full bg-hotel-surface-2 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-hotel-gold transition-colors"
                      value={pwdReq.currentPassword}
                      onChange={(e) => setPwdReq({ ...pwdReq, currentPassword: e.target.value })}
                    />
                 </div>
                 <div>
                    <label className="flex items-center gap-2 text-xs uppercase tracking-widest text-hotel-muted mb-2">
                       <Shield size={14} /> Новый пароль
                    </label>
                    <input 
                      type="password" 
                      required 
                      className="w-full bg-hotel-surface-2 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-hotel-gold transition-colors"
                      value={pwdReq.newPassword}
                      onChange={(e) => setPwdReq({ ...pwdReq, newPassword: e.target.value })}
                    />
                 </div>

                 <button 
                   type="submit" 
                   disabled={pwdLoading}
                   className="w-full py-4 rounded-xl bg-hotel-gold text-black font-semibold hover:bg-hotel-gold-light active:scale-[0.98] transition-all disabled:opacity-50"
                 >
                   {pwdLoading ? "Обновление..." : "Обновить пароль"}
                 </button>
               </form>
             </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <ProtectedRoute>
      <ProfileContent />
    </ProtectedRoute>
  );
}