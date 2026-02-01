
import React, { useState } from 'react';
import { Pet, CategoryType, CommunityMessage } from '../types';
import { PetCard } from '../components/PetCard';

interface HomeProps {
  pets: Pet[];
  onSelectPet: (pet: Pet) => void;
}

const CATEGORIES: { id: CategoryType; icon: string; label: string }[] = [
  { id: 'dog', icon: 'sound_detection_dog_barking', label: '狗狗' },
  { id: 'cat', icon: 'cruelty_free', label: '猫咪' },
  { id: 'rabbit', icon: 'pest_control_rodent', label: '兔子' },
  { id: 'all', icon: 'grid_view', label: '全部' }
];

const INITIAL_MESSAGES: CommunityMessage[] = [
  { id: '1', userName: '阿强', userAvatar: 'https://i.pravatar.cc/150?u=aq', text: '刚领养了汤圆，它超乖！', time: '刚刚', color: 'bg-blue-50' },
  { id: '2', userName: 'Lily', userAvatar: 'https://i.pravatar.cc/150?u=li', text: '求推荐适合新手养的狗狗～', time: '5分钟前', color: 'bg-purple-50' },
  { id: '3', userName: '宠物医生张', userAvatar: 'https://i.pravatar.cc/150?u=dr', text: '夏天注意防暑降温哦！', time: '10分钟前', color: 'bg-green-50' },
];

export const Home: React.FC<HomeProps> = ({ pets, onSelectPet }) => {
  const [activeCategory, setActiveCategory] = useState<CategoryType>('all');
  const [messages, setMessages] = useState<CommunityMessage[]>([]);
  const [quickMsg, setQuickMsg] = useState('');

  useEffect(() => {
    loadMessages();
  }, []);

  const loadMessages = async () => {
    try {
      const data = await api.getMessages();
      setMessages(data);
    } catch (error) {
      console.error('Failed to load messages:', error);
    }
  };

  const handlePostQuickMsg = async () => {
    if (!quickMsg.trim()) return;

    try {
      const newMessage = {
        userName: '您',
        userAvatar: 'https://i.pravatar.cc/150?u=you',
        text: quickMsg,
        color: 'bg-orange-50'
      };

      const savedMessage = await api.createMessage(newMessage);
      setMessages([savedMessage, ...messages]);
      setQuickMsg('');
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  const filteredPets = activeCategory === 'all'
    ? pets
    : pets.filter(p => {
      if (activeCategory === 'dog') return p.breed.includes('犬') || p.breed.includes('比格');
      if (activeCategory === 'cat') return p.breed.includes('猫');
      if (activeCategory === 'rabbit') return p.breed.includes('兔');
      return true;
    });

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-background-light pb-24 overflow-x-hidden">
      {/* Hero Header */}
      <div className="relative w-full h-[340px] rounded-b-[2.5rem] overflow-hidden shadow-xl z-10 bg-slate-900">
        <img
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuD1_-BovZ6HimIW5n-VO4_hPeSTkLxiL4v8adLGCn0giWNO70Yn1-7TnuPQZpscsZdvgJtaHWgelF35JZn-uTl0LUaZGgNfOchXjsqyB9Z_UZ9x0uJugai1Z2_bwDXvkYpU7EpumRYVw3_YeqorVZ-F9DnN0VBC8zEyNMwLFo4A6wb4EuTLvIgI8Vp9JCjLhMhnVkUcOHA_0-7bi6Cee6QwrjjWLCwhb4Np7LzDDKKYBE622pV9F3nYHwjRQpzmVE-ykIrhJDk8_1Fz"
          className="absolute inset-0 w-full h-full object-cover opacity-80"
          alt="Hero background"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/30"></div>

        <header className="absolute top-0 left-0 w-full flex items-center justify-between px-6 pt-12 z-20">
          <div className="flex flex-col text-white">
            <button className="flex items-center gap-1 opacity-90 hover:opacity-100 transition-opacity">
              <span className="material-symbols-outlined text-primary text-xl">location_on</span>
              <span className="text-lg font-bold tracking-wide">北京市, 朝阳区</span>
              <span className="material-symbols-outlined text-white text-lg">expand_more</span>
            </button>
          </div>
          <button className="relative p-2 rounded-full bg-white/20 backdrop-blur-md hover:bg-white/30 transition-colors">
            <span className="material-symbols-outlined text-white">notifications</span>
            <span className="absolute top-2 right-2.5 w-2 h-2 bg-primary rounded-full border border-white/50"></span>
          </button>
        </header>

        <div className="absolute bottom-8 left-6 right-6 text-white z-20">
          <span className="inline-block px-3 py-1 mb-3 bg-white/20 backdrop-blur-md rounded-full text-xs font-bold tracking-wider">等待领养</span>
          <h1 className="text-3xl font-black mb-1 leading-tight tracking-tight">遇见你的<br />命中注定</h1>
          <p className="text-white/80 text-sm font-medium mt-1">每一个生命都值得被温柔以待</p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="px-6 -mt-7 relative z-20">
        <div className="flex items-center w-full h-14 rounded-2xl bg-white shadow-lg shadow-black/5 overflow-hidden transition-all focus-within:ring-2 focus-within:ring-primary/30">
          <div className="pl-4 pr-3 flex items-center justify-center">
            <span className="material-symbols-outlined text-text-sub text-2xl">search</span>
          </div>
          <input
            className="w-full h-full bg-transparent border-none outline-none text-text-main placeholder:text-text-sub/60 text-sm font-medium"
            placeholder="搜索品种、年龄、名字..."
            type="text"
          />
          <button className="mr-2 p-2 rounded-xl bg-primary/10 text-primary hover:bg-primary hover:text-white transition-colors">
            <span className="material-symbols-outlined text-xl">tune</span>
          </button>
        </div>
      </div>

      {/* Categories */}
      <div className="px-6 mt-8 mb-4">
        <div className="flex justify-between items-center px-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className="flex flex-col items-center gap-2 group"
            >
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center transform transition-all group-active:scale-95 shadow-sm ${activeCategory === cat.id
                  ? 'bg-primary text-white shadow-primary/30 shadow-lg'
                  : 'bg-white text-text-sub border border-gray-50 hover:border-primary/30'
                }`}>
                <span className="material-symbols-outlined text-3xl">{cat.icon}</span>
              </div>
              <span className={`text-xs font-bold ${activeCategory === cat.id ? 'text-text-main' : 'text-text-sub'}`}>
                {cat.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Community Message Board Section */}
      <div className="px-6 mt-4 mb-6">
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-50">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-orange-500">campaign</span>
              <h2 className="text-base font-bold text-text-main">社区交流</h2>
            </div>
            <button className="text-[10px] font-bold text-primary hover:underline">查看更多</button>
          </div>

          <div className="flex items-center gap-3 mb-5">
            <img src="https://i.pravatar.cc/150?u=you" className="w-8 h-8 rounded-full border border-primary/20" alt="Me" />
            <div className="flex-1 relative">
              <input
                type="text"
                placeholder="分享一下你的心情吧..."
                className="w-full h-9 bg-gray-50 rounded-full px-4 pr-10 text-xs text-text-main focus:ring-1 focus:ring-primary/20 focus:bg-white transition-all outline-none border border-transparent"
                value={quickMsg}
                onChange={(e) => setQuickMsg(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handlePostQuickMsg()}
              />
              <button
                onClick={handlePostQuickMsg}
                className={`absolute right-1 top-1 w-7 h-7 rounded-full flex items-center justify-center transition-colors ${quickMsg.trim() ? 'bg-primary text-white' : 'text-gray-300'}`}
              >
                <span className="material-symbols-outlined text-base">send</span>
              </button>
            </div>
          </div>

          <div className="flex gap-3 overflow-x-auto no-scrollbar py-1">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`shrink-0 w-48 p-3 rounded-2xl ${msg.color} border border-white shadow-sm transition-transform hover:scale-[1.02]`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <img src={msg.userAvatar} className="w-5 h-5 rounded-full object-cover" alt={msg.userName} />
                  <span className="text-[10px] font-bold text-text-main truncate">{msg.userName}</span>
                  <span className="text-[8px] text-text-sub ml-auto">{msg.time}</span>
                </div>
                <p className="text-[11px] text-gray-700 leading-tight line-clamp-2">
                  {msg.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Grid Content */}
      <div className="px-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-bold text-text-main">附近的伙伴</h2>
          <button className="text-xs font-bold text-text-sub hover:text-primary transition-colors flex items-center gap-0.5">
            查看全部 <span className="material-symbols-outlined text-sm">arrow_forward_ios</span>
          </button>
        </div>

        <div className="columns-2 gap-4">
          {filteredPets.map((pet) => (
            <PetCard key={pet.id} pet={pet} onClick={onSelectPet} />
          ))}
        </div>
      </div>
    </div>
  );
};
