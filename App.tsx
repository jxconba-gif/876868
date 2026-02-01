
import React, { useState, useEffect } from 'react';
import { Home } from './screens/Home';
import { PetDetails } from './screens/PetDetails';
import { Auth } from './screens/Auth';
import { PostPet } from './screens/PostPet';
import { Pet } from './types';
import { api } from './services/api';

type Screen = 'home' | 'details' | 'auth' | 'post';

const App: React.FC = () => {
  const [currentScreen, setCurrentScreen] = useState<Screen>('home');
  const [pets, setPets] = useState<Pet[]>([]);
  const [selectedPetId, setSelectedPetId] = useState<string | null>(null);
  const [appliedPetIds, setAppliedPetIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadPets();
  }, []);

  const loadPets = async () => {
    try {
      const data = await api.getPets();
      setPets(data);
    } catch (error) {
      console.error('Failed to load pets:', error);
    }
  };

  const selectedPet = pets.find(p => p.id === selectedPetId) || null;

  const handleSelectPet = (pet: Pet) => {
    // Increment view count real-time (optimistic)
    setPets(prevPets => prevPets.map(p =>
      p.id === pet.id ? { ...p, views: p.views + 1 } : p
    ));
    setSelectedPetId(pet.id);
    setCurrentScreen('details');
    window.scrollTo(0, 0);
  };

  const handleApply = (petId: string) => {
    setAppliedPetIds(prev => new Set(prev).add(petId));
  };

  const handleBack = () => {
    setCurrentScreen('home');
    setSelectedPetId(null);
  };

  const navigateTo = (screen: Screen) => {
    setCurrentScreen(screen);
    window.scrollTo(0, 0);
  };

  return (
    <div className="w-full max-w-md bg-background-light min-h-screen relative shadow-2xl flex flex-col">
      {currentScreen === 'home' && (
        <>
          <Home pets={pets} onSelectPet={handleSelectPet} />
          <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[calc(100%-48px)] max-w-[calc(448px-48px)] bg-white/90 backdrop-blur-xl border border-white/50 rounded-full shadow-2xl z-30 h-16 px-6">
            <div className="flex justify-between items-center h-full w-full">
              <button
                onClick={() => navigateTo('home')}
                className={`flex flex-col items-center justify-center w-12 h-12 rounded-full transition-all duration-300 ${currentScreen === 'home' ? 'bg-primary text-white shadow-lg shadow-primary/40 -translate-y-4 border-4 border-background-light' : 'text-text-sub'
                  }`}
              >
                <span className="material-symbols-outlined text-2xl">home</span>
              </button>

              <button className="flex flex-col items-center justify-center text-text-sub hover:text-primary transition-colors">
                <span className="material-symbols-outlined text-2xl">favorite_border</span>
              </button>

              <button
                onClick={() => navigateTo('post')}
                className="flex items-center justify-center w-10 h-10 rounded-full bg-orange-50 text-orange-600 hover:bg-orange-100 transition-colors"
                title="Register a Pet"
              >
                <span className="material-symbols-outlined font-bold">add</span>
              </button>

              <button className="flex flex-col items-center justify-center text-text-sub hover:text-primary transition-colors">
                <span className="material-symbols-outlined text-2xl">chat_bubble_outline</span>
              </button>

              <button
                onClick={() => navigateTo('auth')}
                className="flex flex-col items-center justify-center text-text-sub hover:text-primary transition-colors"
              >
                <span className="material-symbols-outlined text-2xl">perm_identity</span>
              </button>
            </div>
          </nav>
        </>
      )}

      {currentScreen === 'details' && selectedPet && (
        <PetDetails
          pet={selectedPet}
          onBack={handleBack}
          isApplied={appliedPetIds.has(selectedPet.id)}
          onApply={() => handleApply(selectedPet.id)}
        />
      )}

      {currentScreen === 'auth' && (
        <Auth onAuthSuccess={() => navigateTo('home')} onBack={handleBack} />
      )}

      {currentScreen === 'post' && (
        <PostPet onSubmit={() => {
          loadPets();
          navigateTo('home');
        }} onBack={handleBack} />
      )}
    </div>
  );
};

export default App;
