/**
 * Утилиты для работы с сообщениями между компонентами расширения
 * Использует browser.runtime.sendMessage API для работы с сообщениями
 */

import browser from 'webextension-polyfill';
import type { Settings } from '~/types';

/**
 * Отправляет сообщение в background script для получения настроек
 */
export async function getSettings(): Promise<Settings> {
  const response = await browser.runtime.sendMessage({ type: 'getSettings' });
  return response as Settings;
}

/**
 * Отправляет сообщение в background script для обновления настроек
 */
export async function updateSettings(settings: Settings): Promise<{ success: boolean }> {
  const response = await browser.runtime.sendMessage({ type: 'updateSettings', data: settings });
  return response as { success: boolean };
}

/**
 * Подписывается на сообщения об изменении настроек
 */
export function onSettingsChanged(
  callback: (settings: Settings) => void
): () => void {
  const listener = (message: any) => {
    if (message.type === 'settingsChanged') {
      callback(message.data);
    }
  };

  browser.runtime.onMessage.addListener(listener);

  return () => {
    browser.runtime.onMessage.removeListener(listener);
  };
}

/**
 * Отправляет сообщение об изменении настроек конкретной вкладке
 */
export async function sendSettingsChangedToTab(tabId: number, settings: Settings): Promise<void> {
  await browser.tabs.sendMessage(tabId, { type: 'settingsChanged', data: settings });
}
