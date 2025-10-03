# Используем официальный Node.js образ
FROM node:18-alpine

# Устанавливаем рабочую директорию
WORKDIR /app

# Копируем package.json и package-lock.json
COPY package*.json ./

# Устанавливаем ВСЕ зависимости (включая dev для сборки)
RUN npm ci

# Копируем исходный код
COPY . .

# Собираем TypeScript
RUN npm run build

# Удаляем dev зависимости и node_modules
RUN npm prune --production

# Создаем директорию для временных файлов
RUN mkdir -p temp

# Устанавливаем права на директорию temp
RUN chmod 755 temp

# Открываем порт (если нужен)
EXPOSE 3000

# Запускаем приложение
CMD ["npm", "start"]
