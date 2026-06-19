import React, { createContext, useContext, useState, useCallback } from 'react';

export type Screen = 'academy' | 'expeditions' | 'heroes' | 'laboratory' | 'museum' | 'treasury';
export type ModalType = 'transition' | 'levelUp' | 'artifactObtained' | 'heroUnlocked' | 'prestige' | null;

interface ModalData {
  level?: number;
  rewards?: { coins: number; gems: number };
  artifactId?: string;
  heroId?: string;
}

interface GameState {
  currentScreen: Screen;
  previousScreen: Screen | null;
  currentModal: ModalType;
  modalData: ModalData | null;
  isLoading: boolean;
  notification: { message: string; type: 'success' | 'error' | 'info' } | null;
}

interface GameContextType extends GameState {
  navigateTo: (screen: Screen) => void;
  goBack: () => void;
  openModal: (modal: ModalType, data?: ModalData) => void;
  closeModal: () => void;
  showNotification: (message: string, type: 'success' | 'error' | 'info', duration?: number) => void;
  clearNotification: () => void;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<GameState>({
    currentScreen: 'academy',
    previousScreen: null,
    currentModal: null,
    modalData: null,
    isLoading: false,
    notification: null,
  });

  const navigateTo = useCallback((screen: Screen) => {
    setState(prev => ({
      ...prev,
      previousScreen: prev.currentScreen,
      currentScreen: screen,
    }));
  }, []);

  const goBack = useCallback(() => {
    setState(prev => ({
      ...prev,
      currentScreen: prev.previousScreen || 'academy',
      previousScreen: null,
    }));
  }, []);

  const openModal = useCallback((modal: ModalType, data?: ModalData) => {
    setState(prev => ({
      ...prev,
      currentModal: modal,
      modalData: data || null,
    }));
  }, []);

  const closeModal = useCallback(() => {
    setState(prev => ({
      ...prev,
      currentModal: null,
      modalData: null,
    }));
  }, []);

  const showNotification = useCallback((message: string, type: 'success' | 'error' | 'info', duration = 3000) => {
    setState(prev => ({ ...prev, notification: { message, type } }));
    setTimeout(() => {
      setState(prev => ({ ...prev, notification: null }));
    }, duration);
  }, []);

  const clearNotification = useCallback(() => {
    setState(prev => ({ ...prev, notification: null }));
  }, []);

  return (
    <GameContext.Provider
      value={{
        ...state,
        navigateTo,
        goBack,
        openModal,
        closeModal,
        showNotification,
        clearNotification,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (context === undefined) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
}
