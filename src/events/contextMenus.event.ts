
/**
 * Copyright (c) 2025-2099 GitCoffee All Rights Reserved.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
// postbotYC: cloud login check removed
import { getSelectionContent } from "~utils/content";

export const initContextMenusEvent = () => {

  chrome.runtime.onInstalled.addListener(() => {
    chrome.contextMenus.create({
      id: "syncMenuItem",
      title: "postbotYC - 提取内容并同步",
      contexts: ["all"],
    });
  });

  chrome.contextMenus.onClicked.addListener((info, tab) => {
    if (info.menuItemId === "syncMenuItem") {
      console.log("[postbotYC] 提取内容并同步");
      handelSyncData(info, tab);
    }
  });

  const handelSyncData = async (info, tab) => {
    // postbotYC: no login check needed, directly sync
    const url = info.linkUrl || info.frameUrl || info.pageUrl;

    chrome.tabs.sendMessage(tab.id, { action: "previewContent", tabTitle: tab.title, tabUrl: url }, (response) => {
      console.log(response.content);
    });
  }
}