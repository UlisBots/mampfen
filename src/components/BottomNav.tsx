import React from 'react';
import { BookOpen, ShoppingBasket, Target } from 'lucide-react';
import { ActiveTab } from '../types/recipe';

interface BottomNavProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  openShoppingCount: number;
  todayMealsCount: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onSelectTab,
  openShoppingCount,
  todayMealsCount,
}) => {
  const items: Array<{
    id: ActiveTab;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }> = [
    {
      id: 'discover',
      label: 'Entdecken',
      icon: <BookOpen className="h-6 w-6" strokeWidth={2} />,
    },
    {
      id: 'daily',
      label: 'Tagesziel',
      icon: <Target className="h-6 w-6" strokeWidth={2} />,
      badge: todayMealsCount > 0 ? todayMealsCount : undefined,
    },
    {
      id: 'shopping',
      label: 'Einkaufsliste',
      icon: <ShoppingBasket className="h-6 w-6" strokeWidth={2} />,
      badge: openShoppingCount > 0 ? openShoppingCount : undefined,
    },
  ];

  return (
    <nav
      aria-label="Hauptnavigation"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-cream-300 bg-white/95 backdrop-blur-md shadow-[0_-4px_16px_rgba(35,42,37,0.06)] safe-bottom"
    >
      <div className="mx-auto grid max-w-2xl grid-cols-3 px-2 pt-1.5">
        {items.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex min-h-[58px] flex-col items-center justify-center gap-1 rounded-2xl px-2 py-1.5 transition-colors ${
                isActive
                  ? 'bg-sage-50 text-sage-700 font-bold'
                  : 'text-ink-500 hover:bg-cream-100 hover:text-ink-900 font-medium'
              }`}
            >
              <div className="relative">
                {item.icon}
                {item.badge !== undefined && (
                  <span
                    className={`absolute -right-3 -top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full px-1 text-xs font-bold ${
                      isActive ? 'bg-sage-600 text-white' : 'bg-terracotta-500 text-white'
                    }`}
                  >
                    {item.badge > 99 ? '99+' : item.badge}
                  </span>
                )}
              </div>
              <span className="text-sm leading-tight">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
