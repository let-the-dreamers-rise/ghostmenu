import { createContext, useContext, useState, ReactNode } from 'react';
import type { MenuRecommendation } from '@workspace/api-client-react/src/generated/api.schemas';

interface AppContextType {
  recommendation: MenuRecommendation | null;
  setRecommendation: (rec: MenuRecommendation | null) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [recommendation, setRecommendation] = useState<MenuRecommendation | null>(null);

  return (
    <AppContext.Provider value={{ recommendation, setRecommendation }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppStore() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppStore must be used within an AppProvider');
  }
  return context;
}
