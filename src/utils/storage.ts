/**
 * Утилиты для работы с хранилищем расширения
 * Использует browser.storage.local API для работы с хранилищем
 */

import browser from 'webextension-polyfill';
import type { Settings, Task, TodoList } from '~/types';
import { STORAGE_KEY_SETTINGS, STORAGE_KEY_TASKS, STORAGE_KEY_LISTS, STORAGE_KEY_ACTIVE_LIST_ID, DEFAULT_LIST_ID } from '~/types';

/**
 * Значения настроек по умолчанию
 */
export const DEFAULT_SETTINGS: Settings = {
  enabled: true,
  theme: 'light',
};

/**
 * Получает настройки из хранилища
 */
export async function getSettings(): Promise<Settings> {
  try {
    const result = await browser.storage.local.get('settings');
    return (result.settings as Settings) || DEFAULT_SETTINGS;
  } catch (error) {
    console.error('[Storage] Ошибка получения настроек:', error);
    return DEFAULT_SETTINGS;
  }
}

/**
 * Сохраняет настройки в хранилище
 */
export async function saveSettings(settings: Settings): Promise<void> {
  try {
    await browser.storage.local.set({ settings });
  } catch (error) {
    console.error('[Storage] Ошибка сохранения настроек:', error);
    throw error;
  }
}

/**
 * Сбрасывает настройки к значениям по умолчанию
 */
export async function resetSettings(): Promise<void> {
  try {
    await browser.storage.local.set({ settings: DEFAULT_SETTINGS });
  } catch (error) {
    console.error('[Storage] Ошибка сброса настроек:', error);
    throw error;
  }
}

/**
 * Очищает всё хранилище
 */
export async function clearStorage(): Promise<void> {
  try {
    await browser.storage.local.clear();
  } catch (error) {
    console.error('[Storage] Ошибка очистки хранилища:', error);
    throw error;
  }
}

/**
 * Подписывается на изменения в хранилище
 * Использует browser.storage.onChanged.addListener для отслеживания изменений
 */
export function onSettingsChanged(
  callback: (newSettings: Settings, oldSettings?: Settings) => void
): () => void {
  const listener = (
    changes: { [key: string]: browser.storage.StorageChange },
    areaName: string
  ) => {
    if (areaName === 'local' && changes.settings) {
      const newSettings = changes.settings.newValue as Settings;
      const oldSettings = changes.settings.oldValue as Settings;
      callback(newSettings, oldSettings);
    }
  };

  browser.storage.onChanged.addListener(listener);

  // Возвращает функцию для отписки
  return () => {
    browser.storage.onChanged.removeListener(listener);
  };
}

// ============================================================================
// Функции для работы с задачами (Tasks)
// ============================================================================

/**
 * Получает все задачи из хранилища
 */
export async function getTasks(): Promise<Task[]> {
  try {
    const result = await browser.storage.local.get(STORAGE_KEY_TASKS);
    return (result[STORAGE_KEY_TASKS] as Task[]) || [];
  } catch (error) {
    console.error('[Storage] Ошибка получения задач:', error);
    return [];
  }
}

/**
 * Сохраняет все задачи в хранилище
 */
export async function saveTasks(tasks: Task[]): Promise<void> {
  try {
    await browser.storage.local.set({ [STORAGE_KEY_TASKS]: tasks });
  } catch (error) {
    console.error('[Storage] Ошибка сохранения задач:', error);
    throw error;
  }
}

/**
 * Добавляет новую задачу
 */
export async function addTask(task: Omit<Task, 'id' | 'createdAt'>): Promise<Task> {
  const tasks = await getTasks();
  const newTask: Task = {
    ...task,
    id: crypto.randomUUID(),
    createdAt: Date.now(),
  };
  await saveTasks([...tasks, newTask]);
  return newTask;
}

/**
 * Обновляет задачу по ID
 */
export async function updateTask(id: string, updates: Partial<Omit<Task, 'id' | 'createdAt'>>): Promise<void> {
  const tasks = await getTasks();
  const index = tasks.findIndex(t => t.id === id);
  if (index !== -1) {
    tasks[index] = { ...tasks[index], ...updates };
    await saveTasks(tasks);
  }
}

/**
 * Удаляет задачу по ID
 */
export async function deleteTask(id: string): Promise<void> {
  const tasks = await getTasks();
  const filtered = tasks.filter(t => t.id !== id);
  await saveTasks(filtered);
}

/**
 * Переключает статус выполнения задачи
 */
export async function toggleTaskComplete(id: string): Promise<void> {
  const tasks = await getTasks();
  const task = tasks.find(t => t.id === id);
  if (task) {
    await updateTask(id, { completed: !task.completed });
  }
}

/**
 * Получает задачи для конкретного списка
 */
export async function getTasksByListId(listId: string): Promise<Task[]> {
  const tasks = await getTasks();
  return tasks.filter(t => t.listId === listId);
}

// ============================================================================
// Функции для работы со списками (Todo Lists)
// ============================================================================

/**
 * Получает все списки из хранилища
 */
export async function getLists(): Promise<TodoList[]> {
  try {
    const result = await browser.storage.local.get(STORAGE_KEY_LISTS);
    let lists = (result[STORAGE_KEY_LISTS] as TodoList[]) || [];

    // Если списоков нет, создаем список по умолчанию
    if (lists.length === 0) {
      const defaultList: TodoList = {
        id: DEFAULT_LIST_ID,
        name: 'All Tasks',
        createdAt: Date.now(),
      };
      lists = [defaultList];
      await saveLists(lists);
    }

    return lists;
  } catch (error) {
    console.error('[Storage] Ошибка получения списков:', error);
    return [];
  }
}

/**
 * Сохраняет все списки в хранилище
 */
export async function saveLists(lists: TodoList[]): Promise<void> {
  try {
    await browser.storage.local.set({ [STORAGE_KEY_LISTS]: lists });
  } catch (error) {
    console.error('[Storage] Ошибка сохранения списков:', error);
    throw error;
  }
}

/**
 * Создает новый список
 */
export async function createList(name: string): Promise<TodoList> {
  const lists = await getLists();
  const newList: TodoList = {
    id: crypto.randomUUID(),
    name,
    createdAt: Date.now(),
  };
  await saveLists([...lists, newList]);
  return newList;
}

/**
 * Обновляет имя списка
 */
export async function updateList(id: string, name: string): Promise<void> {
  const lists = await getLists();
  const index = lists.findIndex(l => l.id === id);
  if (index !== -1) {
    lists[index].name = name;
    await saveLists(lists);
  }
}

/**
 * Удаляет список и все его задачи
 */
export async function deleteList(id: string): Promise<void> {
  // Удаляем список
  const lists = await getLists();
  const filtered = lists.filter(l => l.id !== id);
  await saveLists(filtered);

  // Удаляем все задачи из этого списка
  const tasks = await getTasks();
  const filteredTasks = tasks.filter(t => t.listId !== id);
  await saveTasks(filteredTasks);
}

/**
 * Получает ID активного списка
 */
export async function getActiveListId(): Promise<string> {
  try {
    const result = await browser.storage.local.get(STORAGE_KEY_ACTIVE_LIST_ID);
    return (result[STORAGE_KEY_ACTIVE_LIST_ID] as string) || DEFAULT_LIST_ID;
  } catch (error) {
    console.error('[Storage] Ошибка получения активного списка:', error);
    return DEFAULT_LIST_ID;
  }
}

/**
 * Устанавливает активный список
 */
export async function setActiveListId(listId: string): Promise<void> {
  try {
    await browser.storage.local.set({ [STORAGE_KEY_ACTIVE_LIST_ID]: listId });
  } catch (error) {
    console.error('[Storage] Ошибка установки активного списка:', error);
    throw error;
  }
}

/**
 * Переключает тему (light/dark)
 */
export async function toggleTheme(): Promise<'light' | 'dark'> {
  const settings = await getSettings();
  const newTheme: 'light' | 'dark' = settings.theme === 'light' ? 'dark' : 'light';
  await saveSettings({ ...settings, theme: newTheme });
  return newTheme;
}
