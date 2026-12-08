export type ThemePreference = 'dark';

export const themeStorage = {
  async getThemePreference(): Promise<ThemePreference> {
    return 'dark';
  },

  async setThemePreference(_pref: ThemePreference): Promise<void> {
    // Dark-only mode; preference is fixed.
  },
};
