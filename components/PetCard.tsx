
import React from 'react';
import { Pet } from '../types';

interface PetCardProps {
  pet: Pet;
  onClick: (pet: Pet) => void;
}

export const PetCard: React.FC<PetCardProps> = ({ pet, onClick }) => {
  return (
    <div 
      onClick={() => onClick(pet)}
      className="bg-surface-light rounded-2xl p-2.5 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.07)] hover:shadow-lg transition-all duration-300 group cursor-pointer mb-4 break-inside-avoid"
    >
      <div className="relative w-full aspect-[4/5] rounded-xl overflow-hidden mb-3">
        <img 
          src={pet.images[0]} 
          alt={pet.name} 
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        <button 
          onClick={(e) => { e.stopPropagation(); }}
          className="absolute top-2 right-2 w-7 h-7 bg-black/20 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-primary transition-colors text-white"
        >
          <span className="material-symbols-outlined text-base">favorite</span>
        </button>
        <div className="absolute bottom-2 left-2 flex gap-1.5">
          <div className="bg-white/90 backdrop-blur-md px-2 py-0.5 rounded-md">
            <span className="text-[10px] font-bold text-text-main">{pet.distance}</span>
          </div>
          <div className="bg-black/40 backdrop-blur-sm px-2 py-0.5 rounded-md flex items-center gap-0.5">
            <span className="material-symbols-outlined text-white text-[10px]">visibility</span>
            <span className="text-[9px] font-bold text-white">{pet.views > 999 ? (pet.views / 1000).toFixed(1) + 'k' : pet.views}</span>
          </div>
        </div>
        {pet.tags.includes('紧急') && (
           <div className="absolute top-2 left-2 bg-primary text-white px-2 py-0.5 rounded-md shadow-md">
             <span className="text-[10px] font-bold tracking-wide">紧急</span>
           </div>
        )}
      </div>
      <div className="px-1 pb-1">
        <div className="flex justify-between items-center mb-1">
          <h3 className="text-base font-bold text-text-main">{pet.name}</h3>
          <span className={`material-symbols-outlined text-lg ${pet.gender === 'male' ? 'text-blue-400' : 'text-pink-400'}`} style={{fontVariationSettings: "'FILL' 1"}}>
            {pet.gender === 'male' ? 'male' : 'female'}
          </span>
        </div>
        <p className="text-xs text-text-sub mb-2">{pet.breed}</p>
        <div className="flex flex-wrap gap-1.5">
          <span className="text-[10px] font-bold px-2 py-1 rounded-lg bg-orange-50 text-orange-700">{pet.age}</span>
          {pet.tags.slice(0, 1).map((tag, i) => (
             <span key={i} className="text-[10px] font-bold px-2 py-1 rounded-lg bg-gray-100 text-gray-600">{tag}</span>
          ))}
        </div>
      </div>
    </div>
  );
};
