
import React, { useState } from 'react';

interface AuthProps {
  onAuthSuccess: () => void;
  onBack: () => void;
}

export const Auth: React.FC<AuthProps> = ({ onAuthSuccess, onBack }) => {
  const [isLogin, setIsLogin] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate auth logic
    onAuthSuccess();
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-white relative overflow-hidden">
      {/* Background Decoration */}
      <div className="absolute -top-20 -right-20 w-64 h-64 bg-primary/5 rounded-full blur-3xl"></div>
      <div className="absolute top-40 -left-20 w-80 h-80 bg-orange-100/30 rounded-full blur-3xl"></div>

      <header className="px-6 pt-12 pb-8 flex items-center justify-between relative z-10">
        <button onClick={onBack} className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-50 text-text-main">
          <span className="material-symbols-outlined">close</span>
        </button>
      </header>

      <div className="px-8 pt-4 relative z-10">
        <div className="mb-10">
          <h1 className="text-4xl font-black text-text-main mb-3">
            {isLogin ? '欢迎回来' : '创建账号'}
          </h1>
          <p className="text-text-sub text-base font-medium">
            {isLogin ? '登录以继续寻找你的完美伙伴' : '加入 PetLove，开启温暖的领养之旅'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <label className="text-sm font-bold text-text-main ml-1">电子邮箱</label>
            <div className="relative h-14 bg-gray-50 rounded-2xl border border-transparent focus-within:border-primary/20 focus-within:bg-white transition-all px-4 flex items-center gap-3">
              <span className="material-symbols-outlined text-text-sub text-xl">mail</span>
              <input 
                type="email" 
                placeholder="example@mail.com"
                className="bg-transparent border-none outline-none flex-1 text-text-main text-sm font-medium"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-bold text-text-main ml-1">密码</label>
            <div className="relative h-14 bg-gray-50 rounded-2xl border border-transparent focus-within:border-primary/20 focus-within:bg-white transition-all px-4 flex items-center gap-3">
              <span className="material-symbols-outlined text-text-sub text-xl">lock</span>
              <input 
                type="password" 
                placeholder="至少 8 位字符"
                className="bg-transparent border-none outline-none flex-1 text-text-main text-sm font-medium"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          {isLogin && (
            <div className="flex justify-end">
              <button type="button" className="text-xs font-bold text-primary">忘记密码？</button>
            </div>
          )}

          <button 
            type="submit"
            className="w-full h-14 bg-primary hover:bg-red-600 text-white rounded-2xl font-bold text-base shadow-lg shadow-red-100 transition-all active:scale-[0.98] mt-4"
          >
            {isLogin ? '登 录' : '注 册'}
          </button>
        </form>

        <div className="mt-8 flex items-center gap-4">
          <div className="flex-1 h-[1px] bg-gray-100"></div>
          <span className="text-xs font-bold text-gray-400">其他方式</span>
          <div className="flex-1 h-[1px] bg-gray-100"></div>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4">
          <button className="h-14 rounded-2xl border border-gray-100 flex items-center justify-center gap-2 hover:bg-gray-50 transition-colors">
            <img src="https://www.google.com/favicon.ico" className="w-5 h-5" alt="Google" />
            <span className="text-sm font-bold text-text-main">Google</span>
          </button>
          <button className="h-14 rounded-2xl border border-gray-100 flex items-center justify-center gap-2 hover:bg-gray-50 transition-colors">
            <span className="material-symbols-outlined text-blue-500">facebook</span>
            <span className="text-sm font-bold text-text-main">Facebook</span>
          </button>
        </div>

        <div className="mt-12 text-center pb-10">
          <p className="text-sm text-text-sub font-medium">
            {isLogin ? '还没有账号？' : '已经有账号了？'}
            <button 
              onClick={() => setIsLogin(!isLogin)}
              className="ml-2 text-primary font-bold hover:underline"
            >
              {isLogin ? '立即注册' : '立即登录'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};
