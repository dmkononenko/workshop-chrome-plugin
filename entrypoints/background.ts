import { defineBackground } from 'wxt/sandbox';

export default defineBackground(() => {
  console.log('Background script запущен');

  // @ts-ignore
  chrome.action.onClicked.addListener(() => {
    console.log('Клик по иконке расширения');
    // @ts-ignore
    chrome.tabs.create({
      url: 'workspace.html',
    });
  });
});
