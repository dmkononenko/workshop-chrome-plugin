// При открытии popup сразу открываем вкладку и закрываем popup
chrome.tabs.create({ url: '/workspace.html' }, () => {
  window.close();
});
