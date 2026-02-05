/**
 * Общие константы расширения
 */

/**
 * Имя расширения
 */
export const EXTENSION_NAME = 'Workshop Chrome Plugin';

/**
 * Версия расширения
 */
export const EXTENSION_VERSION = '1.0.0';

/**
 * Идентификатор хранилища настроек
 */
export const STORAGE_KEY_SETTINGS = 'settings';

/**
 * CSS классы для элементов расширения
 */
export const CSS_CLASSES = {
  INDICATOR: 'workshop-indicator',
  INDICATOR_CONTENT: 'workshop-indicator-content',
  INDICATOR_ICON: 'workshop-indicator-icon',
  INDICATOR_TEXT: 'workshop-indicator-text',
  INDICATOR_DISABLED: 'disabled',
} as const;

/**
 * Сообщения логирования
 */
export const LOG_MESSAGES = {
  BACKGROUND_INIT: '[Background] Service Worker запущен',
  BACKGROUND_INSTALL: '[Background] Расширение установлено',
  BACKGROUND_UPDATE: '[Background] Расширение обновлено',
  BACKGROUND_MESSAGE: '[Background] Получено сообщение',
  BACKGROUND_SETTINGS_CHANGED: '[Background] Настройки изменены',

  CONTENT_INIT: '[Content] Content Script загружен',
  CONTENT_MESSAGE: '[Content] Получено сообщение',
  CONTENT_INDICATOR_CLICK: '[Content] Индикатор нажат',

  POPUP_INIT: '[Popup] Инициализация завершена',
  POPUP_ERROR: '[Popup] Ошибка инициализации',

  OPTIONS_INIT: '[Options] Инициализация завершена',
  OPTIONS_ERROR: '[Options] Ошибка инициализации',
  OPTIONS_SAVED: '[Options] Настройки сохранены',
  OPTIONS_RESET: '[Options] Настройки сброшены',

  STORAGE_ERROR: '[Storage] Ошибка',
  MESSAGING_ERROR: '[Messaging] Ошибка',
} as const;

/**
 * Цвета для тем
 */
export const THEME_COLORS = {
  light: {
    background: '#ffffff',
    text: '#333333',
    border: '#4a90e2',
    shadow: 'rgba(0, 0, 0, 0.1)',
  },
  dark: {
    background: '#2d2d2d',
    text: '#ffffff',
    border: '#4a90e2',
    shadow: 'rgba(0, 0, 0, 0.3)',
  },
} as const;

/**
 * Префиксы приоритетов для парсинга из названия задачи
 */
export const PRIORITY_PREFIXES = {
  HIGHEST: '!!',
  HIGH: '!',
} as const;

/**
 * Порядок приоритетов для циклического переключения
 */
export const PRIORITY_ORDER: Array<'medium' | 'high' | 'highest'> = ['medium', 'high', 'highest'];

/**
 * Цвета для приоритетов (в формате CSS border-left)
 */
export const PRIORITY_COLORS = {
  highest: '3px solid #ef4444',
  high: '3px solid #f59e0b',
  medium: 'none',
} as const;

/**
 * Парсит приоритет из названия задачи
 * @param title - название задачи
 * @returns объект с приоритетом и названием без префикса
 */
export function parsePriority(title: string): { priority: 'medium' | 'high' | 'highest'; cleanTitle: string } {
  const trimmed = title.trim();

  if (trimmed.startsWith(PRIORITY_PREFIXES.HIGHEST)) {
    return {
      priority: 'highest',
      cleanTitle: trimmed.slice(PRIORITY_PREFIXES.HIGHEST.length).trim(),
    };
  }

  if (trimmed.startsWith(PRIORITY_PREFIXES.HIGH)) {
    return {
      priority: 'high',
      cleanTitle: trimmed.slice(PRIORITY_PREFIXES.HIGH.length).trim(),
    };
  }

  return {
    priority: 'medium',
    cleanTitle: trimmed,
  };
}

/**
 * Добавляет префикс приоритета к названию задачи
 * @param title - название задачи
 * @param priority - приоритет
 * @returns название с префиксом приоритета
 */
export function addPriorityPrefix(title: string, priority: 'medium' | 'high' | 'highest'): string {
  switch (priority) {
    case 'highest':
      return `${PRIORITY_PREFIXES.HIGHEST} ${title}`;
    case 'high':
      return `${PRIORITY_PREFIXES.HIGH} ${title}`;
    case 'medium':
      return title;
  }
}
