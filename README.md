# Instagram Video Downloader Bot

Telegram бот для скачивания видео из Instagram Reels и постов.

## Возможности

- 📹 Скачивание видео из Instagram Reels
- 📱 Скачивание видео из Instagram постов
- 🤖 Автоматическая обработка ссылок в чате
- 🧹 Автоматическая очистка временных файлов
- 📊 Статус бота и API
- ⚡ Быстрая обработка (10-30 секунд)

## Требования

- Node.js >= 18.0.0
- Telegram Bot Token (получить у @BotFather)
- RapidAPI ключ для Instagram API

## Установка

### 1. Клонирование репозитория

```bash
git clone <repository-url>
cd instaloader
```

### 2. Установка зависимостей

```bash
npm install
```

### 3. Настройка окружения

Скопируйте файл конфигурации:

```bash
cp env.example .env
```

Отредактируйте `.env` файл:

```env
# Telegram Bot Configuration
TELEGRAM_BOT_TOKEN=your_telegram_bot_token_here

# Rapid API Configuration
RAPID_API_KEY=your_rapid_api_key_here

# Application Configuration
NODE_ENV=development
PORT=3000

# Logging Configuration
LOG_LEVEL=info

# File Storage Configuration
TEMP_DIR=./temp
MAX_FILE_SIZE=50MB
CLEANUP_INTERVAL=3600000
```

### 4. Получение API ключей

#### Telegram Bot Token
1. Напишите @BotFather в Telegram
2. Отправьте команду `/newbot`
3. Следуйте инструкциям для создания бота
4. Скопируйте полученный токен в `.env` файл

#### RapidAPI ключ
1. Зарегистрируйтесь на [RapidAPI](https://rapidapi.com/)
2. Найдите Instagram Reels Downloader API
3. Подпишитесь на API
4. Скопируйте ключ в `.env` файл

## Запуск

### Локальная разработка

```bash
# Установка зависимостей
npm install

# Запуск в режиме разработки
npm run dev

# Или сборка и запуск
npm run build
npm start
```

### Продакшн

```bash
# Сборка проекта
npm run build

# Запуск
npm start
```

## Docker

### Сборка образа

```bash
docker build -t instaloader-bot .
```

### Запуск контейнера

```bash
docker run -d \
  --name instaloader-bot \
  --env-file .env \
  -v $(pwd)/temp:/app/temp \
  instaloader-bot
```

### Docker Compose

```bash
# Запуск с docker-compose
docker-compose up -d

# Остановка
docker-compose down
```

## Развертывание на сервере

### 1. Подготовка сервера

```bash
# Обновление системы
sudo apt update && sudo apt upgrade -y

# Установка Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Установка Docker (опционально)
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
```

### 2. Клонирование и настройка

```bash
# Клонирование репозитория
git clone <repository-url>
cd instaloader

# Установка зависимостей
npm install

# Настройка окружения
cp env.example .env
nano .env  # Отредактируйте файл
```

### 3. Настройка systemd сервиса

Создайте файл `/etc/systemd/system/instaloader-bot.service`:

```ini
[Unit]
Description=Instagram Video Downloader Bot
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/path/to/instaloader
ExecStart=/usr/bin/node dist/index.js
Restart=always
RestartSec=10
Environment=NODE_ENV=production

[Install]
WantedBy=multi-user.target
```

Активируйте сервис:

```bash
sudo systemctl daemon-reload
sudo systemctl enable instaloader-bot
sudo systemctl start instaloader-bot
```

### 4. Настройка Nginx (опционально)

Создайте файл `/etc/nginx/sites-available/instaloader-bot`:

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Активируйте конфигурацию:

```bash
sudo ln -s /etc/nginx/sites-available/instaloader-bot /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

## Мониторинг

### Логи

```bash
# Просмотр логов systemd
sudo journalctl -u instaloader-bot -f

# Просмотр логов Docker
docker logs -f instaloader-bot
```

### Статус сервиса

```bash
# Проверка статуса
sudo systemctl status instaloader-bot

# Перезапуск
sudo systemctl restart instaloader-bot

# Остановка
sudo systemctl stop instaloader-bot
```

## Разработка

### Структура проекта

```
src/
├── config/           # Конфигурация
├── constants/        # Константы и сообщения
├── services/         # Основные сервисы
│   ├── BotService.ts
│   └── InstagramService.ts
├── utils/            # Утилиты
│   ├── FileCleaner.ts
│   ├── InstagramUrlParser.ts
│   ├── Logger.ts
│   └── VideoDownloader.ts
├── types/            # TypeScript типы
└── index.ts          # Точка входа
```

### Тестирование

```bash
# Запуск тестов
npm test

# Запуск тестов с покрытием
npm run test:coverage

# Запуск тестов в режиме наблюдения
npm run test:watch
```

### Линтинг

```bash
# Проверка кода
npm run lint

# Автоматическое исправление
npm run lint:fix
```

## Конфигурация

### Переменные окружения

| Переменная | Описание | По умолчанию |
|------------|----------|--------------|
| `TELEGRAM_BOT_TOKEN` | Токен Telegram бота | - |
| `RAPID_API_KEY` | Ключ RapidAPI | - |
| `NODE_ENV` | Окружение | `development` |
| `PORT` | Порт приложения | `3000` |
| `LOG_LEVEL` | Уровень логирования | `info` |
| `TEMP_DIR` | Директория для временных файлов | `./temp` |
| `MAX_FILE_SIZE` | Максимальный размер файла | `50MB` |
| `CLEANUP_INTERVAL` | Интервал очистки (мс) | `3600000` |

### Поддерживаемые уровни логирования

- `error` - только ошибки
- `warn` - предупреждения и ошибки
- `info` - информационные сообщения (по умолчанию)
- `debug` - все сообщения

## Команды бота

- `/start` - Приветствие и инструкции
- `/help` - Подробная справка
- `/status` - Статус бота и API

## Ограничения

- Максимальный размер видео: 50MB
- Поддерживаются только публичные аккаунты
- Некоторые видео могут быть недоступны
- Instagram может блокировать автоматические запросы

## Устранение неполадок

### Бот не отвечает

1. Проверьте правильность токена бота
2. Убедитесь, что бот запущен
3. Проверьте логи на наличие ошибок

### Ошибки API

1. Проверьте правильность RapidAPI ключа
2. Убедитесь, что у вас есть активная подписка
3. Проверьте лимиты API

### Проблемы с файлами

1. Убедитесь, что директория `temp` существует
2. Проверьте права доступа к файлам
3. Проверьте свободное место на диске

## Лицензия

MIT License

## Поддержка

Если у вас возникли проблемы, создайте issue в репозитории или обратитесь к разработчику.