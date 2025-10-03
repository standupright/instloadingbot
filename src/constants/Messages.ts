export const BOT_MESSAGES = {
  // Welcome messages
  WELCOME: '👋 Привет! Я бот для скачивания видео из Instagram.\n\n📝 <b>Как использовать:</b>\n• Просто отправьте ссылку на Instagram Reels или пост\n• Я скачаю и отправлю вам видео\n\n🔗 <b>Поддерживаемые ссылки:</b>\n• Instagram Reels\n• Instagram Posts\n\n💡 <b>Команды:</b>\n/help - Показать справку\n/status - Статус бота',
  
  // Help messages
  HELP: `📖 <b>Справка по использованию бота</b>\n\n🎯 <b>Основные функции:</b>\n• Скачивание видео из Instagram Reels\n• Скачивание видео из Instagram постов\n• Автоматическая обработка ссылок в чате\n\n📱 <b>Как использовать:</b>\n1. Отправьте ссылку на Instagram видео\n2. Дождитесь обработки (обычно 10-30 секунд)\n3. Получите скачанное видео\n\n⚠️ <b>Ограничения:</b>\n• Максимальный размер видео: 50MB\n• Поддерживаются только публичные аккаунты\n• Некоторые видео могут быть недоступны\n\n🆘 <b>Проблемы?</b>\nЕсли бот не отвечает, попробуйте:\n• Проверить правильность ссылки\n• Убедиться, что видео публичное\n• Повторить запрос через несколько минут`,

  // Processing messages
  PROCESSING: '🎬 Обрабатываю видео...',
  
  // Success messages
  VIDEO_DOWNLOADED: '✅ Видео успешно скачано!',
  
  // Error messages
  GENERAL_ERROR: '❌ Произошла ошибка при обработке сообщения',
  INTERNAL_ERROR: '❌ Произошла внутренняя ошибка',
  DOWNLOAD_FAILED: '❌ Не удалось скачать видео. Проверьте ссылку и попробуйте снова.',
  DOWNLOAD_FAILED_RETRY: '❌ Не удалось скачать видео после нескольких попыток. Попробуйте позже.',
  URL_PROCESSING_ERROR: '❌ Не удалось обработать ссылку',
  INVALID_URL_FORMAT: '❌ Неверный формат ссылки Instagram',
  FAILED_TO_GET_VIDEO_INFO: '❌ Не удалось получить информацию о видео',
  COULD_NOT_EXTRACT_VIDEO_URL: '❌ Не удалось извлечь URL видео со страницы Instagram',
  FAILED_TO_FETCH_PAGE: '❌ Instagram заблокировал доступ к странице',
  DOWNLOAD_FAILED_GENERIC: '❌ Загрузка не удалась',
  UNKNOWN_ERROR: '❌ Неизвестная ошибка',
  INSTAGRAM_BLOCKED: `🚫 Instagram заблокировал доступ к контенту

🔄 Возможные решения:
1️⃣ Попробуйте позже (блокировка временная)
2️⃣ Убедитесь, что видео публичное
3️⃣ Используйте другую ссылку на то же видео

💡 Альтернативы:
• Скачайте видео вручную через браузер
• Используйте официальные функции Instagram

⚠️ Instagram активно борется с автоматическим скачиванием контента для защиты авторских прав.`,
  CONNECTION_ISSUES: `🌐 Проблемы с подключением к Instagram

🔄 Что можно попробовать:
1️⃣ Проверьте интернет-соединение
2️⃣ Попробуйте через несколько минут
3️⃣ Убедитесь, что ссылка корректная

ℹ️ Instagram может временно ограничивать доступ для защиты от автоматических запросов.`,
  
  // Status messages
  STATUS_ACTIVE: '🟢 Активен',
  STATUS_INACTIVE: '🔴 Неактивен',
  STATUS_WORKING: '✅ Работает',
  STATUS_UNAVAILABLE: '❌ Недоступен',
  STATUS_ERROR: '❌ Ошибка получения статуса',
  
  // File size messages
  FILE_TOO_LARGE: (currentSize: string, maxSize: string) => 
    `❌ Файл слишком большой: ${currentSize} (максимум: ${maxSize})`,
  VIDEO_UNAVAILABLE: '❌ Видео недоступно для скачивания',
  VIDEO_INFO_ERROR: '❌ Не удалось получить информацию о видео. Проверьте ссылку.',
  SEND_ERROR: '❌ Ошибка отправки видео'
} as const;

export const LOG_MESSAGES = {
  // Bot lifecycle
  BOT_STARTED: 'Bot launched successfully',
  BOT_STARTING: 'Starting InstaloadingBot...',
  BOT_STOPPING: 'Stopping bot...',
  BOT_STOPPED: 'Bot stopped successfully',
  
  // URL processing
  URL_PROCESSING: (url: string) => `Processing URL: ${url}`,
  URL_PROCESSED: (url: string) => `Successfully processed URL: ${url}`,
  
  // Instagram operations
  DOWNLOAD_STARTED: (url: string) => `Starting download for URL: ${url}`,
  VIDEO_INFO_ERROR: 'Error getting video info:',
  DOWNLOAD_ERROR: 'Error downloading video:',
  
  // File operations
  FILE_CLEANED: (filePath: string) => `Cleaned up file: ${filePath}`,
  FILE_CLEANUP_FAILED: (filePath: string) => `Failed to cleanup file ${filePath}:`,
  TEMP_DIR_FAILED: 'Failed to create temp directory:',
  CLEANUP_ERROR: 'Error during cleanup:',
  
  // Messages processing
  URLS_FOUND: (count: number) => `Found ${count} Instagram URL(s) in message`,
  MESSAGE_ERROR: 'Error handling text message:',
  URL_ERROR: 'Error handling Instagram URL:',
  DELETE_MESSAGE_WARNING: 'Could not delete processing message:',
  ERROR_MESSAGE_FAILED: 'Failed to send error message:',
  
  // Errors
  BOT_LAUNCH_FAILED: 'Failed to launch bot:',
  BOT_STOP_ERROR: 'Error stopping bot:'
} as const;

export const CONFIG = {
  // Timeouts
  HTTP_TIMEOUT: 15000,
  
  // Cleanup settings
  CLEANUP_DELAY: 5000,
  CLEANUP_INTERVAL: 60 * 60 * 1000 // 1 hour
} as const;

export type BotMessage = typeof BOT_MESSAGES[keyof typeof BOT_MESSAGES];
export type LogMessage = typeof LOG_MESSAGES[keyof typeof LOG_MESSAGES];
export type ConfigValue = typeof CONFIG[keyof typeof CONFIG];
