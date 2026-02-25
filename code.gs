/**
 * 爱丽丝庭院 Gallery - 最终完美版 Apps Script
 * 复制全部内容替换你原来的 Code.gs 即可
 */

const CONFIG = {
  ROOT_FOLDER_ID: "17_Xo8zrcpMT2yy24KdCNnfBjJKL4CMAO",
  SHEET_NAME: "images",
  SUPPORTED_EXTENSIONS: [".png", ".jpg", ".jpeg", ".webp"],
  THUMBNAIL_SIZE: "w800-h600-c",        // 前端缩略图清晰度
  BATCH_WRITE_SIZE: 500,
  REFRESH_TOKEN: "AliceGarden_8f3k9xL2mPqR7tVy2025!",   // 你的专属刷新密码
  CACHE_TTL_SECONDS: 60                                   // API 缓存时间，减轻表格压力
};

// ========= 主扫描函数 =========
function scanDrive() {
  const lock = LockService.getScriptLock();
  // Apps Script 建议等待时间不要太长，这里统一用 20 秒即可
  if (!lock.tryLock(20 * 1000)) {
    throw new Error("正在刷新中，请稍后再试");
  }

  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(CONFIG.SHEET_NAME);
    if (!sheet) sheet = ss.insertSheet(CONFIG.SHEET_NAME);
    else sheet.clear();

    // 表头（注意列名改了，更清晰）
    sheet.appendRow(["folder", "fileId", "fileName", "thumbLink", "directLink", "modifiedTime"]);

    const root = DriveApp.getFolderById(CONFIG.ROOT_FOLDER_ID);
    const allImages = [];

    collectFolderImages_(root, "", allImages);

    // 批量写入
    for (let i = 0; i < allImages.length; i += CONFIG.BATCH_WRITE_SIZE) {
      const batch = allImages.slice(i, i + CONFIG.BATCH_WRITE_SIZE);
      sheet.getRange(sheet.getLastRow() + 1, 1, batch.length, 6).setValues(batch);
    }

    // 按时间排序（最新最前）
    if (allImages.length > 0) {
      sheet.getRange(2, 1, allImages.length, 6).sort({ column: 6, ascending: false });
    }

    console.log(`扫描完成！共 ${allImages.length} 张图片`);
  } catch (e) {
    console.error(e);
    throw e;
  } finally {
    lock.releaseLock();
  }
}

// 递归收集指定文件夹下所有符合条件的图片
function collectFolderImages_(folder, path, allImages) {
  const folderName = path ? `${path}/${folder.getName()}` : folder.getName();

  // 扫描当前文件夹内的文件
  const files = folder.getFiles();
  while (files.hasNext()) {
    const file = files.next();
    const name = file.getName();
    const ext = "." + name.split(".").pop().toLowerCase();
    if (!CONFIG.SUPPORTED_EXTENSIONS.includes(ext)) continue;

    allImages.push([
      folderName,
      file.getId(),
      name,
      `https://drive.google.com/thumbnail?id=${file.getId()}&sz=${CONFIG.THUMBNAIL_SIZE}`, // 前端直接用的缩略图链接
      `https://drive.google.com/uc?export=view&id=${file.getId()}`,                        // 高清原图直链
      file.getLastUpdated()
    ]);
  }

  // 递归子文件夹
  const subs = folder.getFolders();
  while (subs.hasNext()) {
    collectFolderImages_(subs.next(), folderName, allImages);
  }
}

// ========= Web API =========
function doGet(e) {
  const p = e?.parameter || {};
  const action = (p.action || "").toLowerCase();

  // 刷新需要密码
  if (action === "refresh") {
    if (p.token !== CONFIG.REFRESH_TOKEN) {
      return ContentService.createTextOutput("Forbidden").setMimeType(ContentService.MimeType.TEXT);
    }
    scanDrive();
    // 刷新动作不缓存，直接返回结果
    return ContentService.createTextOutput(JSON.stringify({ success: true, message: "刷新成功" }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  // 非刷新请求增加轻量缓存，避免频繁读取表格
  const cache = CacheService.getScriptCache();
  const cacheKey = JSON.stringify(p || {});
  const cached = cache.get(cacheKey);
  if (cached) {
    return ContentService.createTextOutput(cached)
      .setMimeType(ContentService.MimeType.JSON);
  }

  // 支持搜索 ?search=某个文件夹名
  const search = p.search || null;
  const data = getImagesData(search);
  const json = JSON.stringify(data);
  cache.put(cacheKey, json, CONFIG.CACHE_TTL_SECONDS);

  return ContentService.createTextOutput(json)
    .setMimeType(ContentService.MimeType.JSON);
}

// ========= 获取数据（支持搜索）=========
function getImagesData(searchQuery = null) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(CONFIG.SHEET_NAME);
  if (!sheet || sheet.getLastRow() < 2) return { total: 0, images: [] };

  let rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, 6).getValues();

  if (searchQuery) {
    rows = rows.filter(r => r[0].toString().toLowerCase().includes(searchQuery.toLowerCase()));
  }

  const images = rows.map(r => ({
    folder: r[0],
    id: r[1],
    name: r[2],
    thumb: r[3],    // 缩略图直链
    direct: r[4],   // 高清原图直链
    time: r[5]
  }));

  return { total: images.length, images };
}

// ========= 菜单 =========
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu("图库管理")
    .addItem("立即刷新所有图片", "scanDrive")
    .addToUi();
}