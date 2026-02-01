
import React, { useState, useRef } from 'react';
import { CategoryType } from '../types';
import { api } from '../services/api';

interface PostPetProps {
  onBack: () => void;
  onSubmit: () => void;
}

export const PostPet: React.FC<PostPetProps> = ({ onBack, onSubmit }) => {
  const [step, setStep] = useState(1);
  const [images, setImages] = useState<string[]>([]);
  const [files, setFiles] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [petData, setPetData] = useState({
    name: '',
    category: 'dog' as CategoryType,
    breed: '',
    age: '',
    gender: 'male' as 'male' | 'female',
    description: '',
  });

  const handleNext = () => setStep(step + 1);
  const handleBack = () => step > 1 ? setStep(step - 1) : onBack();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (fileList && fileList.length > 0) {
      const newFiles = Array.from(fileList);
      const newImages = newFiles.map((file: File) => URL.createObjectURL(file));
      setImages(prev => [...prev, ...newImages].slice(0, 4));
      setFiles(prev => [...prev, ...newFiles].slice(0, 4));
    }
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const triggerUpload = () => {
    fileInputRef.current?.click();
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      await api.createPet({
        ...petData,
        location: '北京市 朝阳区', // Mock location
        tags: [],
        shelterName: '个人送养',
        shelterAvatar: 'https://i.pravatar.cc/150?u=me',
        healthStatus: [],
        coordinates: { lat: 39.9, lng: 116.4 }
      }, files);
      onSubmit();
    } catch (error) {
      console.error('Failed to create pet:', error);
      alert('发布失败，请重试');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-background-light">
      <header className="px-6 pt-12 pb-6 flex items-center justify-between bg-white shadow-sm sticky top-0 z-20">
        <button onClick={handleBack} className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-50 text-text-main">
          <span className="material-symbols-outlined">arrow_back</span>
        </button>
        <h1 className="text-lg font-bold text-text-main">登记宠物</h1>
        <div className="w-10 h-10"></div> {/* Spacer */}
      </header>

      <div className="px-6 py-8 flex-1">
        {/* Progress Indicator */}
        <div className="flex items-center gap-2 mb-8 px-2">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`flex-1 h-1.5 rounded-full transition-all duration-500 ${step >= s ? 'bg-primary' : 'bg-gray-200'}`}
            />
          ))}
        </div>

        {step === 1 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h2 className="text-2xl font-black text-text-main">基本信息</h2>

            <div className="space-y-2">
              <label className="text-sm font-bold text-text-main">宠物名称</label>
              <input
                type="text"
                placeholder="给你的小可爱起个名字"
                className="w-full h-14 bg-white rounded-2xl border-none shadow-sm px-4 text-text-main font-medium focus:ring-2 focus:ring-primary/20 outline-none"
                value={petData.name}
                onChange={(e) => setPetData({ ...petData, name: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-text-main">宠物类别</label>
              <div className="grid grid-cols-3 gap-3">
                {['dog', 'cat', 'rabbit'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setPetData({ ...petData, category: cat as CategoryType })}
                    className={`h-12 rounded-xl font-bold text-sm flex items-center justify-center transition-all ${petData.category === cat ? 'bg-primary text-white shadow-md shadow-primary/20' : 'bg-white text-text-sub'
                      }`}
                  >
                    {cat === 'dog' ? '狗狗' : cat === 'cat' ? '猫咪' : '兔子'}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-bold text-text-main">性别</label>
                <div className="flex h-12 bg-white rounded-xl overflow-hidden p-1 shadow-sm">
                  <button
                    onClick={() => setPetData({ ...petData, gender: 'male' })}
                    className={`flex-1 rounded-lg text-xs font-bold transition-all ${petData.gender === 'male' ? 'bg-blue-50 text-blue-600' : 'text-text-sub'}`}
                  >
                    公
                  </button>
                  <button
                    onClick={() => setPetData({ ...petData, gender: 'female' })}
                    className={`flex-1 rounded-lg text-xs font-bold transition-all ${petData.gender === 'female' ? 'bg-pink-50 text-pink-600' : 'text-text-sub'}`}
                  >
                    母
                  </button>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-text-main">年龄</label>
                <input
                  type="text"
                  placeholder="如：2个月"
                  className="w-full h-12 bg-white rounded-xl border-none shadow-sm px-4 text-text-main text-xs font-medium outline-none"
                  value={petData.age}
                  onChange={(e) => setPetData({ ...petData, age: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-text-main">品种</label>
              <input
                type="text"
                placeholder="如：金毛、英短..."
                className="w-full h-14 bg-white rounded-2xl border-none shadow-sm px-4 text-text-main font-medium focus:ring-2 focus:ring-primary/20 outline-none"
                value={petData.breed}
                onChange={(e) => setPetData({ ...petData, breed: e.target.value })}
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
            <h2 className="text-2xl font-black text-text-main">上传照片</h2>
            <input
              type="file"
              multiple
              accept="image/*"
              className="hidden"
              ref={fileInputRef}
              onChange={handleFileChange}
            />

            <div className="grid grid-cols-2 gap-4">
              {/* Existing Previews */}
              {images.map((url, idx) => (
                <div key={idx} className="aspect-square rounded-2xl bg-white overflow-hidden relative group shadow-sm border border-gray-100">
                  <img src={url} className="w-full h-full object-cover" alt="Preview" />
                  <button
                    onClick={() => removeImage(idx)}
                    className="absolute top-2 right-2 w-7 h-7 bg-black/40 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-primary transition-colors"
                  >
                    <span className="material-symbols-outlined text-sm">close</span>
                  </button>
                  {idx === 0 && (
                    <div className="absolute bottom-2 left-2 px-2 py-0.5 bg-primary text-white text-[8px] font-bold rounded-md">
                      主图
                    </div>
                  )}
                </div>
              ))}

              {/* Upload Slot */}
              {images.length < 4 && (
                <div
                  onClick={triggerUpload}
                  className="aspect-square rounded-2xl border-2 border-dashed border-gray-200 bg-white flex flex-col items-center justify-center gap-2 group cursor-pointer hover:border-primary/40 transition-all hover:bg-gray-50/50"
                >
                  <span className="material-symbols-outlined text-text-sub group-hover:text-primary text-3xl transition-transform group-hover:scale-110">
                    {images.length === 0 ? 'add_a_photo' : 'add'}
                  </span>
                  <span className="text-[10px] font-bold text-text-sub">
                    {images.length === 0 ? '添加主图' : '添加更多'}
                  </span>
                </div>
              )}
            </div>

            <p className="text-xs text-text-sub leading-relaxed bg-orange-50 p-3 rounded-lg border border-orange-100">
              提示：清晰的宠物照片可以提高 70% 的领养成功率。建议包含正面、侧面及生活照。最多上传 4 张。
            </p>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
            <h2 className="text-2xl font-black text-text-main">关于它</h2>
            <div className="space-y-2">
              <label className="text-sm font-bold text-text-main">宠物描述</label>
              <textarea
                rows={6}
                placeholder="分享它的故事，性格爱好，以及对领养人的期待..."
                className="w-full bg-white rounded-2xl border-none shadow-sm p-4 text-text-main font-medium focus:ring-2 focus:ring-primary/20 outline-none resize-none"
                value={petData.description}
                onChange={(e) => setPetData({ ...petData, description: e.target.value })}
              ></textarea>
            </div>
          </div>
        )}
      </div>

      <div className="p-6 bg-white border-t border-gray-100 flex gap-4">
        <button
          onClick={step === 3 ? handleSubmit : handleNext}
          disabled={(step === 2 && images.length === 0) || isSubmitting}
          className={`flex-1 h-14 text-white rounded-2xl font-bold text-base shadow-lg transition-all active:scale-[0.98] ${(step === 2 && images.length === 0) || isSubmitting ? 'bg-gray-300 shadow-none' : 'bg-primary hover:bg-red-600 shadow-red-100'
            }`}
        >
          {step === 3 ? (isSubmitting ? '发 布 中...' : '确 定 登 记') : '下 一 步'}
        </button>
      </div>
    </div>
  );
};
