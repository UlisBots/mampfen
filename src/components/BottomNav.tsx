import React from 'react';
import { BookOpen, ShoppingBasket, SlidersHorizontal, Target, Utensils } from 'lucide-react';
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
    ariaLabel: string;
    icon: React.ReactNode;
    badge?: number;
  }> = [
    {
      id: 'daily',
      label: 'Ziel',
      ariaLabel: 'Tagesziel',
      icon: <Target className="h-[22px] w-[22px]" strokeWidth={1.9} />,
    },
    {
      id: 'meals',
      label: 'Essen',
      ariaLabel: 'Mahlzeiten',
      icon: <Utensils className="h-[22px] w-[22px]" strokeWidth={1.9} />,
      badge: todayMealsCount > 0 ? todayMealsCount : undefined,
    },
    {
      id: 'discover',
      label: 'Rezepte',
      ariaLabel: 'Rezepte entdecken',
      icon: <BookOpen className="h-[22px] w-[22px]" strokeWidth={1.9} />,
    },
    {
      id: 'shopping',
      label: 'Einkauf',
      ariaLabel: 'Einkaufsliste',
      icon: <ShoppingBasket className="h-[22px] w-[22px]" strokeWidth={1.9} />,
      badge: openShoppingCount > 0 ? openShoppingCount : undefined,
    },
    {
      id: 'settings',
      label: 'Mehr',
      ariaLabel: 'Einstellungen',
      icon: <SlidersHorizontal className="h-[22px] w-[22px]" strokeWidth={1.9} />,
    },
  ];

  return (
    <nav
      aria-label="Hauptnavigation"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-line bg-surface/95 backdrop-blur-md shadow-[0_-4px_16px_rgb(0_0_0/0.05)] safe-bottom"
    >
      <div className="mx-auto grid max-w-2xl grid-cols-5 px-1.5 pt-1.5">
        {items.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-label={item.ariaLabel}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex min-h-[54px] flex-col items-center justify-center gap-0.5 rounded-2xl px-1 py-1 transition-colors ${
                isActive
                  ? 'bg-accent-soft text-accent-text font-semibold'
                  : 'text-ink-500 hover:bg-subtle/60 hover:text-ink-900 font-medium'
              }`}
            >
              <div className="relative">
                {item.icon}
                {item.badge !== undefined && (
                  <span
                    className={`absolute -right-2.5 -top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1 text-[10px] font-bold ${
                      isActive
                        ? 'bg-accent text-accent-contrast'
                        : 'bg-clay text-white'
                    }`}
                  >
                    {item.badge > 99 ? '99+' : item.badge}
                  </span>
                )}
              </div>
              <span className="text-[11px] leading-tight tracking-tight">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
