# Инструкция по развертыванию

## Подготовка сервера

1. Установите Docker и Docker Compose на сервер:
```bash
# Ubuntu/Debian
sudo apt update
sudo apt install docker.io docker-compose-plugin
sudo systemctl enable docker
sudo systemctl start docker

# Добавьте пользователя в группу docker
sudo usermod -aG docker $USER
```

2. Клонируйте репозиторий на сервер:
```bash
git clone <your-repo-url> /path/to/your/project
cd /path/to/your/project
```

## Настройка переменных окружения

1. Скопируйте файл с переменными окружения:
```bash
cp env.example .env
```

2. Отредактируйте `.env` файл и укажите ваши токены:
```bash
nano .env
```

## Настройка GitHub Actions

1. В настройках репозитория GitHub добавьте следующие секреты:
   - `SSH_PRIVATE_KEY` - приватный SSH ключ для доступа к серверу
   - `SSH_USER` - имя пользователя на сервере
   - `SSH_HOST` - IP адрес или домен сервера

2. Сгенерируйте SSH ключ для деплоя:
```bash
ssh-keygen -t rsa -b 4096 -C "github-actions"
```

3. Добавьте публичный ключ в `~/.ssh/authorized_keys` на сервере:
```bash
cat ~/.ssh/id_rsa.pub >> ~/.ssh/authorized_keys
```

## Запуск приложения

### Локальный запуск
```bash
# Сборка и запуск
docker-compose up -d --build

# Просмотр логов
docker-compose logs -f

# Остановка
docker-compose down
```

### Обновление приложения
```bash
# Получение обновлений
git pull origin master

# Пересборка и перезапуск
docker-compose up -d --build
```

## Мониторинг

```bash
# Статус контейнеров
docker-compose ps

# Логи приложения
docker-compose logs -f instaloader-bot

# Использование ресурсов
docker stats
```

## Резервное копирование

```bash
# Создание бэкапа
docker-compose exec instaloader-bot tar -czf /app/backup.tar.gz /app/temp

# Восстановление
docker-compose exec instaloader-bot tar -xzf /app/backup.tar.gz -C /
```
