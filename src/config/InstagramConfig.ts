// Конфигурация Instagram API сервисов
export interface InstagramApiConfig {
  // Основные настройки
  maxRetries: number;
  timeout: number;
  userAgent: string;
  
  // API сервисы
  apiServices: {
    enabled: boolean;
    maxConcurrent: number;
    rateLimitWindow: number; // в миллисекундах
  };
  
  // Rapid API настройки
  rapidApi: {
    enabled: boolean;
    apiKey: string;
    host: string;
    endpoint: string;
    timeout: number;
    maxRetries: number;
  };
  
  // Мониторинг
  monitoring: {
    enabled: boolean;
    logLevel: 'debug' | 'info' | 'warn' | 'error';
    statsInterval: number; // в миллисекундах
  };
}

export const DEFAULT_CONFIG: InstagramApiConfig = {
  maxRetries: 3,
  timeout: 30000,
  userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  
  apiServices: {
    enabled: true,
    maxConcurrent: 5,
    rateLimitWindow: 60000 // 1 минута
  },
  
  rapidApi: {
    enabled: true,
    apiKey: process.env.RAPIDAPI_KEY || '',
    host: 'instagram-reels-downloader-api.p.rapidapi.com',
    endpoint: 'https://instagram-reels-downloader-api.p.rapidapi.com/download',
    timeout: 30000,
    maxRetries: 3
  },
  
  monitoring: {
    enabled: true,
    logLevel: 'info',
    statsInterval: 300000 // 5 минут
  }
};

// Загрузка конфигурации из переменных окружения
export function loadConfig(): InstagramApiConfig {
  const config = { ...DEFAULT_CONFIG };
  
  // Переопределение из переменных окружения
  if (process.env.INSTAGRAM_MAX_RETRIES) {
    config.maxRetries = parseInt(process.env.INSTAGRAM_MAX_RETRIES);
  }
  
  if (process.env.INSTAGRAM_TIMEOUT) {
    config.timeout = parseInt(process.env.INSTAGRAM_TIMEOUT);
  }
  
  if (process.env.API_SERVICES_ENABLED) {
    config.apiServices.enabled = process.env.API_SERVICES_ENABLED === 'true';
  }
  
  if (process.env.MONITORING_ENABLED) {
    config.monitoring.enabled = process.env.MONITORING_ENABLED === 'true';
  }
  
  if (process.env.LOG_LEVEL) {
    config.monitoring.logLevel = process.env.LOG_LEVEL as any;
  }
  
  return config;
}

// Валидация конфигурации
export function validateConfig(config: InstagramApiConfig): string[] {
  const errors: string[] = [];
  
  if (config.maxRetries < 1 || config.maxRetries > 10) {
    errors.push('maxRetries must be between 1 and 10');
  }
  
  if (config.timeout < 5000 || config.timeout > 60000) {
    errors.push('timeout must be between 5000 and 60000 milliseconds');
  }
  
  if (config.apiServices.maxConcurrent < 1 || config.apiServices.maxConcurrent > 20) {
    errors.push('maxConcurrent must be between 1 and 20');
  }
  
  if (config.apiServices.rateLimitWindow < 30000 || config.apiServices.rateLimitWindow > 300000) {
    errors.push('rateLimitWindow must be between 30000 and 300000 milliseconds');
  }
  
  return errors;
}

// Получение конфигурации с валидацией
export function getConfig(): InstagramApiConfig {
  const config = loadConfig();
  const errors = validateConfig(config);
  
  if (errors.length > 0) {
    console.warn('Instagram API Config validation errors:', errors);
    console.warn('Using default configuration');
    return DEFAULT_CONFIG;
  }
  
  return config;
}
