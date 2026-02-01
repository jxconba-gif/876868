
import React, { useState, useEffect, useRef } from 'react';
import { Pet, Comment } from '../types';
import { api } from '../services/api';

interface PetDetailsProps {
  pet: Pet;
  onBack: () => void;
  isApplied?: boolean;
  onApply?: () => void;
}

interface Message {
  id: string;
  sender: 'user' | 'shelter';
  text: string;
  time: string;
}

export const PetDetails: React.FC<PetDetailsProps> = ({ pet, onBack, isApplied, onApply }) => {
  const [activeImg, setActiveImg] = useState(0);
  const [comments, setComments] = useState<Comment[]>(pet.comments || []);
  const [newComment, setNewComment] = useState('');

  // Application Form State
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  // Chat State
  const [showChat, setShowChat] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', sender: 'shelter', text: `您好！我是${pet.shelterName}的志願者，很高興您對${pet.name}感興趣。有什麼我可以幫您的嗎？`, time: '剛剛' }
  ]);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    housing: 'rental',
    experience: 'none',
  });

  useEffect(() => {
    if (showChat) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, showChat]);

  const handleSendComment = async () => {
    if (!newComment.trim()) return;

    try {
      const commentLimit: Omit<Comment, 'id' | 'time'> = {
        userName: '您',
        userAvatar: 'https://i.pravatar.cc/150?u=you',
        text: newComment,
      };

      const savedComment = await api.addComment(pet.id, commentLimit);
      setComments([savedComment, ...comments]);
      setNewComment('');
    } catch (err) {
      console.error(err);
    }
  };

  const handleSendMessage = (text?: string) => {
    const msgText = text || chatMessage;
    if (!msgText.trim()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text: msgText,
      time: '剛剛'
    };

    setMessages(prev => [...prev, userMsg]);
    setChatMessage('');

    // Mock reply
    setTimeout(() => {
      const reply: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'shelter',
        text: '收到您的諮詢，工作人員會盡快回覆您！您也可以先提交領養申請，以便我們更好地了解您的情況。',
        time: '剛剛'
      };
      setMessages(prev => [...prev, reply]);
    }, 1000);
  };

  const startApplyFlow = () => {
    if (isApplied) return;
    setShowApplyModal(true);
  };

  const handleConfirmApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone) return;

    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 1800));
    setIsSubmitting(false);
    setShowApplyModal(false);
    setShowSuccess(true);
    if (onApply) onApply();
  };

  const isFormValid = formData.name.trim().length >= 2 && /^\d{11}$/.test(formData.phone);

  return (
    <div className="flex-1 flex flex-col bg-background-light min-h-screen relative pb-32">
      {/* Top Controls Overlay */}
      <div className="absolute top-0 left-0 w-full z-30 p-4 pt-10 flex justify-between items-center bg-gradient-to-b from-black/40 to-transparent">
        <button
          onClick={onBack}
          className="flex items-center justify-center w-10 h-10 rounded-full bg-white/20 backdrop-blur-md hover:bg-white/30 transition-colors border border-white/10 text-white"
        >
          <span className="material-symbols-outlined">arrow_back</span>
        </button>
        <button className="flex items-center justify-center w-10 h-10 rounded-full bg-white/20 backdrop-blur-md hover:bg-white/30 transition-colors border border-white/10 text-white">
          <span className="material-symbols-outlined">share</span>
        </button>
      </div>

      {/* Image Carousel */}
      <div className="relative w-full h-[50vh] shrink-0 bg-slate-200">
        <div className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar h-full w-full" onScroll={(e) => {
          const scrollLeft = (e.target as HTMLDivElement).scrollLeft;
          const width = (e.target as HTMLDivElement).clientWidth;
          setActiveImg(Math.round(scrollLeft / width));
        }}>
          {pet.images.map((img, idx) => (
            <div key={idx} className="snap-center shrink-0 w-full h-full relative">
              <img src={img} className="w-full h-full object-cover" alt={`${pet.name} ${idx}`} />
            </div>
          ))}
        </div>
        <div className="absolute bottom-10 left-0 w-full flex justify-center gap-2 z-20">
          {pet.images.map((_, idx) => (
            <div
              key={idx}
              className={`w-2 h-2 rounded-full transition-all ${activeImg === idx ? 'bg-white w-4' : 'bg-white/50'}`}
            />
          ))}
        </div>
      </div>

      {/* Info Sheet */}
      <div className="relative z-10 -mt-8 flex flex-col flex-1 rounded-t-3xl bg-white px-6 pt-8 shadow-[0_-4px_20px_rgba(0,0,0,0.1)]">
        <div className="absolute top-3 left-1/2 -translate-x-1/2 w-12 h-1.5 bg-gray-200 rounded-full"></div>

        <div className="flex items-start justify-between mb-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h1 className="text-text-main text-3xl font-extrabold tracking-tight">{pet.name}</h1>
              <div className="bg-gray-100 rounded-full px-2.5 py-0.5 flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px] text-text-sub">visibility</span>
                <span className="text-[11px] font-bold text-text-sub">{pet.views}</span>
              </div>
            </div>
            <p className="text-text-sub text-sm mt-1">发布于 {pet.publishedTime}</p>
          </div>
          <button className="flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 hover:bg-primary/20 transition-colors group">
            <span className="material-symbols-outlined text-primary group-hover:scale-110 transition-transform" style={{ fontVariationSettings: "'FILL' 1" }}>favorite</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-3 mb-6">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-100 bg-gray-50/50">
            <span className={`material-symbols-outlined text-lg ${pet.gender === 'male' ? 'text-blue-500' : 'text-pink-500'}`}>
              {pet.gender === 'male' ? 'male' : 'female'}
            </span>
            <span className="text-sm font-semibold text-gray-700">{pet.gender === 'male' ? '男孩' : '女孩'}</span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-100 bg-gray-50/50">
            <span className="material-symbols-outlined text-orange-500 text-lg">cake</span>
            <span className="text-sm font-semibold text-gray-700">{pet.age}</span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-100 bg-gray-50/50">
            <span className="material-symbols-outlined text-red-500 text-lg">location_on</span>
            <span className="text-sm font-semibold text-gray-700">{pet.location}</span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-100 bg-gray-50/50">
            <span className="material-symbols-outlined text-purple-500 text-lg">pets</span>
            <span className="text-sm font-semibold text-gray-700">{pet.breed}</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 mb-8">
          {pet.tags.map((tag, i) => (
            <div key={i} className="flex items-center justify-center px-4 py-2 rounded-xl bg-primary/10">
              <span className="material-symbols-outlined text-primary text-sm mr-1.5">
                {i === 0 ? 'medical_services' : i === 1 ? 'shield' : 'sentiment_satisfied'}
              </span>
              <p className="text-primary text-sm font-bold">{tag}</p>
            </div>
          ))}
        </div>

        <div className="flex items-center p-4 mb-8 bg-gray-50 rounded-2xl">
          <img src={pet.shelterAvatar} className="w-12 h-12 rounded-full object-cover mr-4" alt="Shelter" />
          <div className="flex-1">
            <h3 className="text-text-main font-bold text-base">{pet.shelterName}</h3>
            <div className="flex items-center text-text-sub text-xs mt-0.5">
              <span className="material-symbols-outlined text-[14px] mr-1 text-green-500">verified</span>
              <span>实名认证</span>
              <span className="mx-1.5">•</span>
              <span>信用极好</span>
            </div>
          </div>
          <button className="w-9 h-9 flex items-center justify-center rounded-full border border-gray-200 text-gray-600 hover:bg-gray-100">
            <span className="material-symbols-outlined text-xl">chevron_right</span>
          </button>
        </div>

        <div className="mb-8">
          <h2 className="text-text-main text-xl font-bold mb-3">关于我</h2>
          <p className="text-gray-600 text-base leading-relaxed">{pet.description}</p>
        </div>

        <div className="mb-8">
          <h2 className="text-text-main text-xl font-bold mb-3">健康状况</h2>
          <ul className="space-y-3">
            {pet.healthStatus.map((status, i) => (
              <li key={i} className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center shrink-0 mt-0.5">
                  <span className="material-symbols-outlined text-green-600 text-sm">check</span>
                </div>
                <span className="text-gray-600">{status}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-2 mb-8">
          <h2 className="text-text-main text-xl font-bold mb-3">位置</h2>
          <div className="w-full h-40 rounded-2xl bg-cover bg-center overflow-hidden relative shadow-inner bg-slate-200" style={{ backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuBHR0_dxUx1pDadRZVHW9hnG38e37muA6a9ZLrI_k5RSY_GR-8YrzBaSjv3OYjRsdSg_3vqWoqiGyWz2j5Ej23ZpYzdJxUYLCLFL0ii79zAtH_iI51uZeFVDmLltmwLQXP7GBtmTv7QN4YrpPGcSpfuHvfnKg3L_KR8cp3_NHg6zFtC8MC5Apqns2ljpGNn4zhGyrNvBUgm7Gbr3UoAbsbfgHA5N4UGskl_rqWN0lLSvVlXgRV28yQFD886RIhl5DF8wFifsSXNibMV')" }}>
            <div className="absolute inset-0 bg-black/5 flex items-center justify-center">
              <div className="bg-white/95 backdrop-blur px-4 py-2 rounded-lg shadow-md flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">location_on</span>
                <span className="text-xs font-bold text-text-main">{pet.location}公园附近</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 mb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-text-main text-xl font-bold">留言问答</h2>
            <span className="text-xs font-bold text-text-sub">{comments.length} 条评论</span>
          </div>

          <div className="flex items-center gap-3 mb-8">
            <img src="https://i.pravatar.cc/150?u=you" className="w-10 h-10 rounded-full border-2 border-primary/20" alt="Me" />
            <div className="flex-1 relative">
              <input
                type="text"
                placeholder="咨询一下关于它的问题..."
                className="w-full h-11 bg-gray-50 rounded-full px-5 pr-12 text-sm text-text-main focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all outline-none"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSendComment()}
              />
              <button onClick={handleSendComment} className={`absolute right-1 top-1 w-9 h-9 rounded-full flex items-center justify-center transition-colors ${newComment.trim() ? 'bg-primary text-white' : 'text-gray-300'}`}>
                <span className="material-symbols-outlined text-lg">send</span>
              </button>
            </div>
          </div>

          <div className="space-y-6">
            {comments.length > 0 ? (
              comments.map((comment) => (
                <div key={comment.id} className="flex gap-3 animate-in fade-in slide-in-from-top-2 duration-300">
                  <img src={comment.userAvatar} className="w-10 h-10 rounded-full object-cover shrink-0" alt={comment.userName} />
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold text-text-main">{comment.userName}</h4>
                      <span className="text-[10px] text-text-sub">{comment.time}</span>
                    </div>
                    <p className="text-sm text-gray-600 leading-relaxed">{comment.text}</p>
                    <div className="flex items-center gap-4 mt-1">
                      <button className="text-[10px] font-bold text-text-sub flex items-center gap-1 hover:text-primary transition-colors">
                        <span className="material-symbols-outlined text-sm">thumb_up</span> 赞
                      </button>
                      <button className="text-[10px] font-bold text-text-sub flex items-center gap-1 hover:text-primary transition-colors">
                        <span className="material-symbols-outlined text-sm">chat</span> 回复
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <span className="material-symbols-outlined text-gray-200 text-5xl mb-2">forum</span>
                <p className="text-text-sub text-sm">还没有人留言，快来问问吧</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Action Bar */}
      <div className="fixed bottom-0 w-full max-w-md bg-white/95 backdrop-blur-lg border-t border-gray-100 p-4 pb-8 z-40 flex items-center gap-4">
        <button
          onClick={() => setShowChat(true)}
          className="flex flex-col items-center justify-center gap-1 w-16 h-12 text-text-sub hover:text-primary transition-colors group"
        >
          <span className="material-symbols-outlined text-2xl group-hover:scale-110 transition-transform">chat_bubble</span>
          <span className="text-[10px] font-bold">咨询</span>
        </button>
        <button
          onClick={startApplyFlow}
          disabled={isApplied}
          className={`flex-1 h-12 active:scale-95 transition-all rounded-full flex items-center justify-center gap-2 text-white shadow-lg ${isApplied ? 'bg-gray-400 shadow-none cursor-not-allowed' : 'bg-primary hover:bg-red-600 shadow-red-200'
            }`}
        >
          <span className="text-base font-bold tracking-wide">
            {isApplied ? '已发送申请' : '立即申请'}
          </span>
          {!isApplied && <span className="material-symbols-outlined text-xl">arrow_forward</span>}
        </button>
      </div>

      {/* Chat Interface Modal */}
      {showChat && (
        <div className="fixed inset-0 z-[100] bg-white flex flex-col animate-in slide-in-from-bottom duration-300">
          <header className="px-4 pt-12 pb-4 flex items-center border-b border-gray-100 shrink-0 bg-white sticky top-0">
            <button onClick={() => setShowChat(false)} className="w-10 h-10 flex items-center justify-center text-text-main">
              <span className="material-symbols-outlined">arrow_back_ios</span>
            </button>
            <div className="flex-1 flex items-center gap-3 ml-2">
              <img src={pet.shelterAvatar} className="w-10 h-10 rounded-full border border-gray-100" alt="Shelter" />
              <div>
                <h3 className="text-sm font-bold text-text-main line-clamp-1">{pet.shelterName}</h3>
                <div className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-green-500"></span>
                  <span className="text-[10px] text-text-sub">在線回覆中</span>
                </div>
              </div>
            </div>
            <button className="w-10 h-10 flex items-center justify-center text-text-main">
              <span className="material-symbols-outlined">more_horiz</span>
            </button>
          </header>

          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50">
            <div className="text-center py-4">
              <span className="text-[10px] text-gray-400 font-bold bg-white px-3 py-1 rounded-full shadow-sm">對話受加密保護</span>
            </div>

            {messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}>
                <div className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm ${msg.sender === 'user'
                    ? 'bg-primary text-white rounded-tr-none'
                    : 'bg-white text-text-main shadow-sm border border-gray-100 rounded-tl-none'
                  }`}>
                  <p className="leading-relaxed font-medium">{msg.text}</p>
                  <p className={`text-[9px] mt-1 ${msg.sender === 'user' ? 'text-white/70' : 'text-text-sub'}`}>{msg.time}</p>
                </div>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          <div className="shrink-0 bg-white border-t border-gray-100 p-4 pb-8">
            <div className="flex gap-2 overflow-x-auto no-scrollbar mb-4">
              {[`它還在嗎？`, `領養流程是什麼？`, `需要什麼條件？`, `性格怎麼樣？`].map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(q)}
                  className="shrink-0 px-3 py-1.5 rounded-full bg-gray-100 text-[11px] font-bold text-text-main hover:bg-primary hover:text-white transition-colors border border-transparent"
                >
                  {q}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3">
              <button className="w-10 h-10 flex items-center justify-center text-text-sub">
                <span className="material-symbols-outlined">add_circle</span>
              </button>
              <div className="flex-1 h-11 bg-gray-100 rounded-2xl px-4 flex items-center">
                <input
                  type="text"
                  placeholder="輸入訊息..."
                  className="w-full bg-transparent border-none outline-none text-sm text-text-main"
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                />
              </div>
              <button
                onClick={() => handleSendMessage()}
                className={`w-10 h-10 flex items-center justify-center rounded-full transition-all ${chatMessage.trim() ? 'bg-primary text-white scale-100' : 'text-gray-300 scale-90'
                  }`}
              >
                <span className="material-symbols-outlined">send</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Application Form Modal */}
      {showApplyModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="w-full max-w-md bg-white rounded-t-[2.5rem] p-8 max-h-[90vh] overflow-y-auto no-scrollbar animate-in slide-in-from-bottom duration-500 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-black text-text-main">填写领养申请</h3>
              <button onClick={() => setShowApplyModal(false)} className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 text-text-sub">
                <span className="material-symbols-outlined text-lg">close</span>
              </button>
            </div>

            <form onSubmit={handleConfirmApply} className="space-y-6">
              {/* Basic Info */}
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-text-main ml-1">真实姓名</label>
                  <div className="h-12 bg-gray-50 rounded-2xl border border-transparent focus-within:border-primary/20 focus-within:bg-white transition-all px-4 flex items-center gap-3">
                    <span className="material-symbols-outlined text-text-sub text-lg">person</span>
                    <input
                      type="text"
                      placeholder="如何称呼您？"
                      className="bg-transparent border-none outline-none flex-1 text-text-main text-sm font-medium"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-text-main ml-1">联系电话</label>
                  <div className="h-12 bg-gray-50 rounded-2xl border border-transparent focus-within:border-primary/20 focus-within:bg-white transition-all px-4 flex items-center gap-3">
                    <span className="material-symbols-outlined text-text-sub text-lg">phone_iphone</span>
                    <input
                      type="tel"
                      placeholder="11 位手机号码"
                      className="bg-transparent border-none outline-none flex-1 text-text-main text-sm font-medium"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value.replace(/\D/g, '').slice(0, 11) })}
                      required
                    />
                  </div>
                  {formData.phone && !/^\d{11}$/.test(formData.phone) && (
                    <p className="text-[10px] text-primary font-bold ml-1">请输入正确的手机号</p>
                  )}
                </div>
              </div>

              {/* Background Info */}
              <div className="space-y-4 pt-2">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-text-main ml-1">住房情况</label>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, housing: 'owned' })}
                      className={`flex-1 h-10 rounded-xl text-xs font-bold border transition-all ${formData.housing === 'owned' ? 'bg-primary/5 border-primary text-primary' : 'bg-white border-gray-100 text-text-sub'}`}
                    >
                      自有住房
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, housing: 'rental' })}
                      className={`flex-1 h-10 rounded-xl text-xs font-bold border transition-all ${formData.housing === 'rental' ? 'bg-primary/5 border-primary text-primary' : 'bg-white border-gray-100 text-text-sub'}`}
                    >
                      租房住
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-text-main ml-1">养宠经验</label>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, experience: 'experienced' })}
                      className={`flex-1 h-10 rounded-xl text-xs font-bold border transition-all ${formData.experience === 'experienced' ? 'bg-primary/5 border-primary text-primary' : 'bg-white border-gray-100 text-text-sub'}`}
                    >
                      经验丰富
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, experience: 'none' })}
                      className={`flex-1 h-10 rounded-xl text-xs font-bold border transition-all ${formData.experience === 'none' ? 'bg-primary/5 border-primary text-primary' : 'bg-white border-gray-100 text-text-sub'}`}
                    >
                      我是新手
                    </button>
                  </div>
                </div>
              </div>

              <div className="pt-4 space-y-3">
                <button
                  type="submit"
                  disabled={isSubmitting || !isFormValid}
                  className={`w-full h-14 text-white rounded-2xl font-bold flex items-center justify-center gap-3 transition-all ${isSubmitting || !isFormValid ? 'bg-gray-300 shadow-none' : 'bg-primary hover:bg-red-600 shadow-lg shadow-red-100'
                    }`}
                >
                  {isSubmitting ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  ) : (
                    <>确认提交申请 <span className="material-symbols-outlined">send</span></>
                  )}
                </button>
                <p className="text-center text-[10px] text-text-sub font-medium px-4 leading-relaxed">
                  点击提交即表示您同意我们的领养政策，救助站将通过上述电话与您取得联系。
                </p>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Success Feedback Overlay */}
      {showSuccess && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-white animate-in zoom-in duration-300">
          <div className="text-center px-10">
            <div className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6 animate-in scale-in duration-500 delay-150">
              <span className="material-symbols-outlined text-6xl">check_circle</span>
            </div>
            <h2 className="text-2xl font-black text-text-main mb-3">申请已提交！</h2>
            <p className="text-text-sub text-sm mb-10 leading-relaxed">
              您的领养申请已成功发送给 <span className="font-bold">{pet.shelterName}</span>。请保持手机 <span className="text-primary font-bold">({formData.phone})</span> 暢通，祝您早日带 {pet.name} 回家！
            </p>
            <button
              onClick={() => setShowSuccess(false)}
              className="w-full h-14 bg-primary text-white rounded-2xl font-bold shadow-lg shadow-red-100 hover:scale-105 transition-all"
            >
              太棒了
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
