import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BottomNav } from './components/BottomNav';
import { CookingModeView } from './components/CookingModeView';
import { DailyGoalView } from './components/DailyGoalView';
import { DiscoverView } from './components/DiscoverView';
import { MealsView } from './components/MealsView';
import { RecipeDetailView } from './components/RecipeDetailView';
import { SettingsView } from './components/SettingsView';
import { ShoppingListView } from './components/ShoppingListView';
import { Toast, ToastState } from './components/Toast';
import { RECIPES } from './data/recipes';
import { useAppState } from './hooks/useAppState';
import { ActiveTab, ColorScheme, Recipe, RecipeCategory } from './types/recipe';
import { formatFriendlyDate, getTodayKey } from './utils/dates';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const THEME_META_COLORS: Record<ColorScheme, { light: string; dark: string }> = {
  sage: { light: '#F7F6F2', dark: '#141715' },
  sand: { light: '#F8F5F0', dark: '#171412' },
  slate: { light: '#F4F6F8', dark: '#13161A' },
};

const SCHEME_LABELS: Record<ColorScheme, string> = {
  sage: 'Salbei & Stein',
  sand: 'Sand & Espresso',
  slate: 'Schiefer & Nebel',
};

export const App: React.FC = () => {
  const {
    goals,
    updateGoals,
    getDayLog,
    logRecipeMeal,
    logCustomMeal,
    removeLoggedMeal,
    restoreLoggedMeal,
    setWaterGlasses,
    favorites,
    toggleFavorite,
    shoppingList,
    addRecipeToShoppingList,
    addRecipesToShoppingList,
    addStandardShoppingItem,
    addCustomShoppingItem,
    toggleShoppingItem,
    removeShoppingItem,
    clearCheckedShoppingItems,
    quickExtras,
    addQuickExtra,
    updateQuickExtra,
    removeQuickExtra,
    resetQuickExtras,
    mealPlan,
    setMealPlan,
    fontScale,
    setFontScale,
    colorScheme,
    setColorScheme,
    appearanceMode,
    setAppearanceMode,
    exportBackup,
    importBackup,
  } = useAppState();

  const [activeTab, setActiveTab] = useState<ActiveTab>('daily');
  const [selectedDate, setSelectedDate] = useState<string>(() => getTodayKey());
  const [selectedRecipeId, setSelectedRecipeId] = useState<string | null>(null);
  const [cookingState, setCookingState] = useState<{ recipe: Recipe; servings: number } | null>(
    null
  );
  const [installPromptEvent, setInstallPromptEvent] = useState<BeforeInstallPromptEvent | null>(
    null
  );
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback(
    (
      message: string,
      options?: { actionLabel?: string; onAction?: () => void; durationMs?: number }
    ) => {
      setToast({
        message,
        actionLabel: options?.actionLabel,
        onAction: options?.onAction,
      });
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
      }, options?.durationMs ?? 2800);
    },
    []
  );

  useEffect(() => {
    document.documentElement.style.fontSize = fontScale === 'large' ? '18px' : '16px';
  }, [fontScale]);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const applyTheme = () => {
      const resolvedMode: 'light' | 'dark' =
        appearanceMode === 'system' ? (mediaQuery.matches ? 'dark' : 'light') : appearanceMode;

      document.documentElement.dataset.theme = colorScheme;
      document.documentElement.dataset.mode = resolvedMode;

      const metaTheme = document.querySelector('meta[name="theme-color"]');
      if (metaTheme) {
        metaTheme.setAttribute('content', THEME_META_COLORS[colorScheme][resolvedMode]);
      }
    };

    applyTheme();
    if (appearanceMode === 'system') {
      mediaQuery.addEventListener('change', applyTheme);
      return () => mediaQuery.removeEventListener('change', applyTheme);
    }
    return undefined;
  }, [colorScheme, appearanceMode]);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setInstallPromptEvent(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      if (cookingState) {
        setCookingState(null);
      } else if (selectedRecipeId) {
        setSelectedRecipeId(null);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [cookingState, selectedRecipeId]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const selectedRecipe = useMemo(
    () => (selectedRecipeId ? RECIPES.find((r) => r.id === selectedRecipeId) ?? null : null),
    [selectedRecipeId]
  );

  const openShoppingCount = useMemo(
    () => shoppingList.filter((item) => !item.checked).length,
    [shoppingList]
  );

  const todayMealsCount = getDayLog(getTodayKey()).meals.length;

  const handleSelectTab = (tab: ActiveTab) => {
    setActiveTab(tab);
    setSelectedRecipeId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectRecipe = (recipe: Recipe) => {
    window.history.pushState({ view: 'recipe', id: recipe.id }, '');
    setSelectedRecipeId(recipe.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenRecipeById = (recipeId: string) => {
    const exists = RECIPES.some((r) => r.id === recipeId);
    if (exists) {
      window.history.pushState({ view: 'recipe', id: recipeId }, '');
      setActiveTab('discover');
      setSelectedRecipeId(recipeId);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleStartCooking = (recipe: Recipe, servings: number) => {
    window.history.pushState({ view: 'cooking', id: recipe.id }, '');
    setCookingState({ recipe, servings });
  };

  const handleLogRecipe = (recipe: Recipe, servings: number, dateKey: string = selectedDate) => {
    logRecipeMeal(recipe, servings, dateKey);
    const proteinTotal = Math.round(recipe.nutrition.protein * servings);
    const dayPrefix = dateKey === getTodayKey() ? '' : `${formatFriendlyDate(dateKey)}: `;
    showToast(`${dayPrefix}${recipe.title} (+${proteinTotal} g Protein)`);
  };

  const handleLogCustomMeal = (
    entry: {
      title: string;
      category: RecipeCategory;
      calories: number;
      protein: number;
      fiber: number;
    },
    dateKey: string
  ) => {
    logCustomMeal(entry, dateKey);
    showToast(`Eingetragen: ${entry.title}`);
  };

  const handleRemoveMealWithUndo = (dateKey: string, mealId: string) => {
    const removed = removeLoggedMeal(dateKey, mealId);
    if (!removed) return;
    showToast(`Entfernt: ${removed.meal.title}`, {
      actionLabel: 'Rückgängig',
      durationMs: 4500,
      onAction: () => {
        restoreLoggedMeal(dateKey, removed.meal, removed.index);
        showToast(`Wiederhergestellt: ${removed.meal.title}`);
      },
    });
  };

  const handleAddToShopping = (recipe: Recipe, servings: number) => {
    const { addedCount, updatedCount } = addRecipeToShoppingList(recipe, servings);
    if (updatedCount > 0 && addedCount > 0) {
      showToast(`${addedCount} neue Zutaten ergänzt, ${updatedCount} Mengen erhöht`);
    } else if (updatedCount > 0) {
      showToast(`Mengen für ${updatedCount} Zutaten auf der Liste erhöht`);
    } else {
      showToast(`${addedCount} Zutaten auf die Einkaufsliste gesetzt`);
    }
  };

  const handleAddPlanToShopping = (planRecipes: Recipe[], dayCount: number) => {
    const { addedCount, updatedCount } = addRecipesToShoppingList(planRecipes, 1);
    const label = dayCount === 1 ? 'Tagesplan' : `${dayCount}-Tage-Plan`;
    showToast(
      `${label} übernommen: ${addedCount} neue Zutaten${
        updatedCount > 0 ? `, ${updatedCount} Mengen erhöht` : ''
      }`
    );
  };

  const handleInstallApp = async () => {
    if (!installPromptEvent) return;
    await installPromptEvent.prompt();
    const { outcome } = await installPromptEvent.userChoice;
    if (outcome === 'accepted') {
      showToast('App wird installiert!');
    }
    setInstallPromptEvent(null);
  };

  return (
    <div className="min-h-screen bg-canvas text-ink-900 transition-colors duration-200">
      <main className="mx-auto max-w-2xl px-4 pt-3.5">
        {selectedRecipe ? (
          <RecipeDetailView
            recipe={selectedRecipe}
            isFavorite={favorites.includes(selectedRecipe.id)}
            defaultLogDate={selectedDate}
            onBack={() => setSelectedRecipeId(null)}
            onToggleFavorite={() => toggleFavorite(selectedRecipe.id)}
            onLogEaten={(servings, dateKey) => handleLogRecipe(selectedRecipe, servings, dateKey)}
            onAddToShoppingList={(servings) => handleAddToShopping(selectedRecipe, servings)}
            onStartCooking={(servings) => handleStartCooking(selectedRecipe, servings)}
          />
        ) : activeTab === 'daily' ? (
          <DailyGoalView
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            goals={goals}
            getDayLog={getDayLog}
            onSetWaterGlasses={setWaterGlasses}
            onGoToMeals={() => handleSelectTab('meals')}
            onGoToSettings={() => handleSelectTab('settings')}
          />
        ) : activeTab === 'meals' ? (
          <MealsView
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            getDayLog={getDayLog}
            recipes={RECIPES}
            quickExtras={quickExtras}
            onAddQuickExtra={(preset) => {
              addQuickExtra(preset);
              showToast(`1-Tap-Extra „${preset.title}“ gespeichert`);
            }}
            onUpdateQuickExtra={(id, preset) => {
              updateQuickExtra(id, preset);
              showToast(`1-Tap-Extra „${preset.title}“ aktualisiert`);
            }}
            onRemoveQuickExtra={(id) => {
              removeQuickExtra(id);
              showToast('1-Tap-Extra entfernt');
            }}
            onResetQuickExtras={() => {
              resetQuickExtras();
              showToast('Standard-Extras wiederhergestellt');
            }}
            onLogRecipe={(recipe, servings, dateKey) => handleLogRecipe(recipe, servings, dateKey)}
            onLogCustomMeal={handleLogCustomMeal}
            onRemoveMeal={handleRemoveMealWithUndo}
            onOpenRecipeById={handleOpenRecipeById}
            onGoToDiscover={() => handleSelectTab('discover')}
          />
        ) : activeTab === 'discover' ? (
          <DiscoverView
            recipes={RECIPES}
            goals={goals}
            favorites={favorites}
            storedPlan={mealPlan}
            onSavePlan={setMealPlan}
            onToggleFavorite={toggleFavorite}
            onSelectRecipe={handleSelectRecipe}
            onLogPlannedRecipe={(recipe, dateKey) => handleLogRecipe(recipe, 1, dateKey)}
            onAddPlanToShopping={handleAddPlanToShopping}
          />
        ) : activeTab === 'shopping' ? (
          <ShoppingListView
            items={shoppingList}
            onToggleItem={toggleShoppingItem}
            onRemoveItem={removeShoppingItem}
            onClearChecked={() => {
              clearCheckedShoppingItems();
              showToast('Abgehakte Artikel gelöscht');
            }}
            onAddStandardItem={(name, amount, unit, category) => {
              const { updatedCount } = addStandardShoppingItem(name, amount, unit, category);
              showToast(
                updatedCount > 0
                  ? `Menge für „${name}“ erhöht`
                  : `„${name}“ auf die Einkaufsliste gesetzt`
              );
            }}
            onAddCustomItem={(name, category, amountText) => {
              addCustomShoppingItem(name, category, amountText);
              showToast(`„${name.trim()}“ hinzugefügt`);
            }}
            onGoToDiscover={() => handleSelectTab('discover')}
          />
        ) : (
          <SettingsView
            goals={goals}
            onUpdateGoals={(next) => {
              updateGoals(next);
              showToast('Tagesziele gespeichert');
            }}
            colorScheme={colorScheme}
            onChangeColorScheme={(scheme) => {
              setColorScheme(scheme);
              showToast(`Farbschema: ${SCHEME_LABELS[scheme]}`);
            }}
            appearanceMode={appearanceMode}
            onChangeAppearanceMode={(mode) => {
              setAppearanceMode(mode);
              const label = mode === 'dark' ? 'Dunkel' : mode === 'light' ? 'Hell' : 'System';
              showToast(`Darstellung: ${label}`);
            }}
            fontScale={fontScale}
            onChangeFontScale={(scale) => {
              setFontScale(scale);
              showToast(scale === 'large' ? 'Schriftgröße: Extra groß' : 'Schriftgröße: Normal');
            }}
            installPromptEvent={installPromptEvent}
            onInstallApp={() => void handleInstallApp()}
            onExportBackup={exportBackup}
            onImportBackup={importBackup}
            onNotify={showToast}
          />
        )}
      </main>

      {cookingState && (
        <CookingModeView
          recipe={cookingState.recipe}
          servings={cookingState.servings}
          onClose={() => setCookingState(null)}
          onCompleteAndLog={() => {
            handleLogRecipe(cookingState.recipe, cookingState.servings, getTodayKey());
            setCookingState(null);
            setSelectedRecipeId(null);
            setActiveTab('daily');
            setSelectedDate(getTodayKey());
          }}
        />
      )}

      <Toast toast={toast} />

      <BottomNav
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        openShoppingCount={openShoppingCount}
        todayMealsCount={todayMealsCount}
      />
    </div>
  );
};

export default App;
