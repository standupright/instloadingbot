# Руководство по развертыванию

## 🚀 Быстрый старт

### 1. Подготовка окружения

1. **Получите необходимые ключи:**
   - Telegram Bot Token от [@BotFather](https://t.me/BotFather)
   - Rapid API ключ для Instagram API

2. **Клонируйте репозиторий:**
```bash
git clone <repository-url>
cd instaloader
```

### 2. Локальная разработка

1. **Установите зависимости:**
```bash
npm install
```

2. **Настройте переменные окружения:**
```bash
cp env.example .env
# Отредактируйте .env файл
```

3. **Запустите в режиме разработки:**
```bash
npm run dev
```

### 3. Docker развертывание

1. **Создайте .env файл:**
```bash
cp env.example .env
# Заполните все необходимые переменные
```

2. **Запустите с Docker Compose:**
```bash
docker-compose up -d
```

3. **Проверьте статус:**
```bash
docker-compose ps
docker-compose logs -f
```

## 🔧 Конфигурация

### Переменные окружения

| Переменная | Описание | Обязательная | По умолчанию |
|------------|----------|--------------|--------------|
| `TELEGRAM_BOT_TOKEN` | Токен Telegram бота | ✅ | - |
| `RAPID_API_KEY` | Ключ Rapid API | ✅ | - |
| `NODE_ENV` | Режим работы | ❌ | `development` |
| `TEMP_DIR` | Директория для временных файлов | ❌ | `./temp` |
| `MAX_FILE_SIZE` | Максимальный размер файла | ❌ | `50MB` |
| `CLEANUP_INTERVAL` | Интервал очистки (мс) | ❌ | `3600000` |
| `LOG_LEVEL` | Уровень логирования | ❌ | `info` |

### Получение ключей

#### Telegram Bot Token
1. Откройте [@BotFather](https://t.me/BotFather) в Telegram
2. Отправьте команду `/newbot`
3. Следуйте инструкциям для создания бота
4. Скопируйте полученный токен

#### Rapid API ключ
1. Зарегистрируйтесь на [RapidAPI](https://rapidapi.com/)
2. Найдите Instagram API (например, "Instagram Reels Downloader API")
3. Подпишитесь на API
4. Скопируйте ваш Rapid API ключ

## 🐳 Docker развертывание

### Простое развертывание

```bash
# 1. Клонируйте репозиторий
git clone <repository-url>
cd instaloader

# 2. Создайте .env файл
cp env.example .env
# Отредактируйте .env файл с вашими ключами

# 3. Запустите
docker-compose up -d

# 4. Проверьте логи
docker-compose logs -f
```

### Продвинутое развертывание

```bash
# Сборка образа
docker-compose build

# Запуск с пересборкой
docker-compose up --build -d

# Остановка
docker-compose down

# Очистка
docker-compose down -v
```

## 🖥️ Ручное развертывание

### На сервере Ubuntu/Debian

```bash
# 1. Установите Node.js 18+
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# 2. Установите PM2 для управления процессами
sudo npm install -g pm2

# 3. Клонируйте репозиторий
git clone <repository-url>
cd instaloader

# 4. Установите зависимости
npm install

# 5. Соберите проект
npm run build

# 6. Настройте переменные окружения
cp env.example .env
# Отредактируйте .env файл

# 7. Запустите с PM2
pm2 start dist/index.js --name "instaloading-bot"
pm2 save
pm2 startup
```

### На сервере с systemd

```bash
# 1. Создайте systemd сервис
sudo nano /etc/systemd/system/instaloading-bot.service
```

Содержимое файла:
```ini
[Unit]
Description=Instaloading Bot
After=network.target

[Service]
Type=simple
User=botuser
WorkingDirectory=/path/to/instaloader
ExecStart=/usr/bin/node dist/index.js
Restart=always
RestartSec=10
Environment=NODE_ENV=production

[Install]
WantedBy=multi-user.target
```

```bash
# 2. Активируйте сервис
sudo systemctl daemon-reload
sudo systemctl enable instaloading-bot
sudo systemctl start instaloading-bot

# 3. Проверьте статус
sudo systemctl status instaloading-bot
```

## 🔍 Мониторинг

### Docker

```bash
# Просмотр логов
docker-compose logs -f

# Статус контейнеров
docker-compose ps

# Перезапуск
docker-compose restart

# Обновление
docker-compose pull
docker-compose up -d
```

### PM2

```bash
# Статус процессов
pm2 status

# Логи
pm2 logs instaloading-bot

# Перезапуск
pm2 restart instaloading-bot

# Мониторинг
pm2 monit
```

### systemd

```bash
# Статус сервиса
sudo systemctl status instaloading-bot

# Логи
sudo journalctl -u instaloading-bot -f

# Перезапуск
sudo systemctl restart instaloading-bot
```

## 🔄 Обновление

### Docker

```bash
# Остановите сервис
docker-compose down

# Обновите код
git pull

# Пересоберите и запустите
docker-compose up --build -d
```

### Ручное развертывание

```bash
# Остановите бота
pm2 stop instaloading-bot
# или
sudo systemctl stop instaloading-bot

# Обновите код
git pull

# Установите зависимости
npm install

# Соберите проект
npm run build

# Запустите бота
pm2 restart instaloading-bot
# или
sudo systemctl start instaloading-bot
```

## 🛠️ Отладка

### Проверка конфигурации

```bash
# Проверьте переменные окружения
docker-compose config

# Проверьте логи
docker-compose logs instaloading-bot
```

### Частые проблемы

1. **Бот не отвечает:**
   - Проверьте токен Telegram бота
   - Убедитесь, что бот добавлен в группу
   - Проверьте логи на ошибки

2. **Ошибки API:**
   - Проверьте Rapid API ключ
   - Убедитесь, что у вас есть подписка на API
   - Проверьте лимиты API

3. **Проблемы с файлами:**
   - Проверьте права доступа к директории temp
   - Убедитесь, что достаточно места на диске
   - Проверьте настройки MAX_FILE_SIZE

## 📊 Производительность

### Рекомендуемые настройки

- **CPU:** 1-2 ядра
- **RAM:** 512MB - 1GB
- **Диск:** 10GB+ (для временных файлов)
- **Сеть:** Стабильное подключение к интернету

### Оптимизация

```bash
# Увеличьте лимиты для Node.js
export NODE_OPTIONS="--max-old-space-size=1024"

# Настройте очистку файлов
CLEANUP_INTERVAL=1800000  # 30 минут
MAX_FILE_SIZE=25MB       # Ограничение размера
```

## 🔒 Безопасность

### Рекомендации

1. **Используйте отдельного пользователя:**
```bash
sudo useradd -m -s /bin/bash botuser
sudo chown -R botuser:botuser /path/to/instaloader
```

2. **Ограничьте права доступа:**
```bash
chmod 600 .env
chmod 755 temp/
```

3. **Настройте файрвол:**
```bash
# Разрешите только необходимые порты
sudo ufw allow 22    # SSH
sudo ufw enable
```

4. **Регулярно обновляйте:**
```bash
# Обновляйте систему
sudo apt update && sudo apt upgrade -y

# Обновляйте зависимости
npm audit fix
```

## 📝 Логирование

### Настройка логов

```bash
# Docker - ротация логов
docker-compose logs --tail=1000 > logs/bot.log

# PM2 - настройка логов
pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 7
```

### Анализ логов

```bash
# Поиск ошибок
grep -i error logs/bot.log

# Статистика использования
grep -c "Successfully sent video" logs/bot.log
```

## 🆘 Поддержка

### Полезные команды

```bash
# Проверка здоровья
curl -f http://localhost:3000/health || echo "Service is down"

# Очистка временных файлов
rm -rf temp/*

# Проверка места на диске
df -h

# Проверка процессов
ps aux | grep node
```

### Контакты

- Создайте Issue в репозитории для сообщения об ошибках
- Проверьте документацию API для Instagram
- Убедитесь, что все переменные окружения настроены правильно
