import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BottomNav } from './components/BottomNav';
import { CookingModeView } from './components/CookingModeView';
import { DailyGoalView } from './components/DailyGoalView';
import { DiscoverView } from './components/DiscoverView';
import { RecipeDetailView } from './components/RecipeDetailView';
import { SettingsModal } from './components/SettingsModal';
import { ShoppingListView } from './components/ShoppingListView';
import { Toast } from './components/Toast';
import { RECIPES } from './data/recipes';
import { useAppState } from './hooks/useAppState';
import { ActiveTab, Recipe, RecipeCategory } from './types/recipe';
import { getTodayKey } from './utils/dates';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export const App: React.FC = () => {
  const {
    goals,
    updateGoals,
    getDayLog,
    logRecipeMeal,
    logCustomMeal,
    removeLoggedMeal,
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
    fontScale,
    setFontScale,
    exportBackup,
    importBackup,
  } = useAppState();

  const [activeTab, setActiveTab] = useState<ActiveTab>('discover');
  const [selectedDate, setSelectedDate] = useState<string>(() => getTodayKey());
  const [selectedRecipeId, setSelectedRecipeId] = useState<string | null>(null);
  const [cookingState, setCookingState] = useState<{ recipe: Recipe; servings: number } | null>(
    null
  );
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [installPromptEvent, setInstallPromptEvent] = useState<BeforeInstallPromptEvent | null>(
    null
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  }, []);

  // Apply accessible font scale preference to root HTML element
  useEffect(() => {
    document.documentElement.style.fontSize = fontScale === 'large' ? '18px' : '16px';
  }, [fontScale]);

  // Listen for native PWA install prompt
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

  // Handle smartphone browser Back gesture cleanly for recipe detail & cooking mode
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

  const handleLogRecipe = (recipe: Recipe, servings: number) => {
    const targetDate = activeTab === 'daily' ? selectedDate : getTodayKey();
    logRecipeMeal(recipe, servings, targetDate);
    const proteinTotal = Math.round(recipe.nutrition.protein * servings);
    showToast(`Eingetragen: ${recipe.title} (+${proteinTotal} g Protein)`);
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
    <div className="min-h-screen bg-cream-100 text-ink-900">
      <main className="mx-auto max-w-2xl px-4 pt-4">
        {selectedRecipe ? (
          <RecipeDetailView
            recipe={selectedRecipe}
            isFavorite={favorites.includes(selectedRecipe.id)}
            onBack={() => setSelectedRecipeId(null)}
            onToggleFavorite={() => toggleFavorite(selectedRecipe.id)}
            onLogEaten={(servings) => handleLogRecipe(selectedRecipe, servings)}
            onAddToShoppingList={(servings) => handleAddToShopping(selectedRecipe, servings)}
            onStartCooking={(servings) => handleStartCooking(selectedRecipe, servings)}
          />
        ) : activeTab === 'discover' ? (
          <DiscoverView
            recipes={RECIPES}
            goals={goals}
            favorites={favorites}
            onToggleFavorite={toggleFavorite}
            onSelectRecipe={handleSelectRecipe}
            onAddPlanToShopping={handleAddPlanToShopping}
            onOpenSettings={() => setSettingsOpen(true)}
          />
        ) : activeTab === 'daily' ? (
          <DailyGoalView
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            goals={goals}
            onUpdateGoals={(next) => {
              updateGoals(next);
              showToast('Tagesziele gespeichert');
            }}
            getDayLog={getDayLog}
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
            onLogCustomMeal={handleLogCustomMeal}
            onRemoveMeal={(dateKey, mealId) => {
              removeLoggedMeal(dateKey, mealId);
              showToast('Mahlzeit entfernt');
            }}
            onSetWaterGlasses={setWaterGlasses}
            onOpenRecipeById={handleOpenRecipeById}
            onGoToDiscover={() => handleSelectTab('discover')}
            onOpenSettings={() => setSettingsOpen(true)}
          />
        ) : (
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
        )}
      </main>

      {cookingState && (
        <CookingModeView
          recipe={cookingState.recipe}
          servings={cookingState.servings}
          onClose={() => setCookingState(null)}
          onCompleteAndLog={() => {
            handleLogRecipe(cookingState.recipe, cookingState.servings);
            setCookingState(null);
            setSelectedRecipeId(null);
            setActiveTab('daily');
            setSelectedDate(getTodayKey());
          }}
        />
      )}

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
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

      <Toast message={toastMessage} />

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
