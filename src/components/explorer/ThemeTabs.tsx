/**
 * Theme Tabs Component
 *
 * Navigation tabs for switching between VS Code themes
 */

import { useAppContext } from '../../context/AppContext';
import type { ThemeTabsProps } from '../../types/ui.types';
import type { ThemeType } from '../../types/color.types';

const THEME_LABELS: Record<ThemeType, string> = {
  dark: 'Dark',
  light: 'Light',
  hcDark: 'HC Dark',
  hcLight: 'HC Light',
};

export function ThemeTabs({ availableThemes, colorCounts }: ThemeTabsProps) {
  const { selectedTheme, setSelectedTheme } = useAppContext();

  return (
    <div className="border-b border-gray-200">
      <nav className="-mb-px flex space-x-8" aria-label="Theme tabs">
        {availableThemes.map((theme) => {
          const isActive = selectedTheme === theme;
          const count = colorCounts[theme];

          return (
            <button
              key={theme}
              onClick={() => setSelectedTheme(theme)}
              className={`
                whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm
                transition-colors duration-200
                ${
                  isActive
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }
              `}
              aria-current={isActive ? 'page' : undefined}
            >
              <span>{THEME_LABELS[theme]}</span>
              <span
                className={`ml-2 py-0.5 px-2 rounded-full text-xs ${
                  isActive
                    ? 'bg-blue-100 text-blue-600'
                    : 'bg-gray-100 text-gray-600'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
