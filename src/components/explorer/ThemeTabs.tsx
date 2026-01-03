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
    <div className="border-b border-gray-700">
      <nav className="-mb-px flex space-x-8 px-6" aria-label="Theme tabs">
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
                    ? 'border-blue-500 text-blue-400'
                    : 'border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-600'
                }
              `}
              aria-current={isActive ? 'page' : undefined}
            >
              <span>{THEME_LABELS[theme]}</span>
              <span
                className={`ml-2 py-0.5 px-2 rounded-full text-xs ${
                  isActive
                    ? 'bg-blue-900 text-blue-300'
                    : 'bg-gray-700 text-gray-300'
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
