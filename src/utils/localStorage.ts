const USER_KEY = 'music-voting-user';
const ROOM_KEY = 'music-voting-room';
const THEME_KEY = 'music-voting-theme';

export const getStoredUser = () => {
  try {
    const stored = localStorage.getItem(USER_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
};

export const setStoredUser = (user: { id: string; name: string; isAdmin?: boolean }) => {
  try {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch (error) {
    console.error('Failed to save user to localStorage:', error);
  }
};

export const getStoredRoom = () => {
  try {
    const stored = localStorage.getItem(ROOM_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
};

export const setStoredRoom = (room: { id: string; code: string }) => {
  try {
    localStorage.setItem(ROOM_KEY, JSON.stringify(room));
  } catch (error) {
    console.error('Failed to save room to localStorage:', error);
  }
};

export const getStoredTheme = (): 'light' | 'dark' => {
  try {
    const stored = localStorage.getItem(THEME_KEY);
    return stored === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
};

export const setStoredTheme = (theme: 'light' | 'dark') => {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch (error) {
    console.error('Failed to save theme to localStorage:', error);
  }
};