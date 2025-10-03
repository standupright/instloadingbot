import { Telegraf, Context } from 'telegraf';
import { InstagramService } from './InstagramService';
import { Logger } from '../utils/Logger';
import { InstagramUrlParser } from '../utils/InstagramUrlParser';
import { VideoDownloader } from '../utils/VideoDownloader';
import { FileCleaner } from '../utils/FileCleaner';
import { BOT_MESSAGES, LOG_MESSAGES } from '../constants/Messages';
import { InstagramVideoData } from '../types';

export class BotService {
  private readonly logger = new Logger('BotService');
  private readonly instagramService: InstagramService;
  private readonly videoDownloader: VideoDownloader;
  private readonly fileCleaner: FileCleaner;
  private readonly urlParser: InstagramUrlParser;
  private isRunning = false;

  constructor(
    private readonly bot: Telegraf,
    instagramService: InstagramService
  ) {
    this.instagramService = instagramService;
    this.videoDownloader = new VideoDownloader();
    this.fileCleaner = new FileCleaner();
    this.urlParser = new InstagramUrlParser();
    
    this.setupHandlers();
    this.setupCleanup();
  }

  /**
   * Запускает бота
   */
  public async start(): Promise<void> {
    try {
      this.logger.info(LOG_MESSAGES.BOT_STARTING);
      
      await this.bot.launch();
      this.isRunning = true;
      
      this.logger.info(LOG_MESSAGES.BOT_STARTED);
    } catch (error) {
      this.logger.error('Failed to start bot:', error);
      throw error;
    }
  }

  /**
   * Останавливает бота
   */
  public async stop(): Promise<void> {
    try {
      if (this.isRunning) {
        this.logger.info(LOG_MESSAGES.BOT_STOPPING);
        await this.bot.stop();
        this.isRunning = false;
        this.logger.info(LOG_MESSAGES.BOT_STOPPED);
      }
    } catch (error) {
      this.logger.error('Error stopping bot:', error);
    }
  }

  /**
   * Настраивает обработчики сообщений
   */
  private setupHandlers(): void {
    // Обработчик текстовых сообщений
    this.bot.on('text', async (ctx: Context) => {
      try {
        await this.handleTextMessage(ctx);
      } catch (error) {
        this.logger.error('Error handling text message:', error);
        await this.sendErrorMessage(ctx, 'Произошла ошибка при обработке сообщения');
      }
    });

    // Обработчик команд
    this.bot.command('start', async (ctx: Context) => {
      await this.handleStartCommand(ctx);
    });

    this.bot.command('help', async (ctx: Context) => {
      await this.handleHelpCommand(ctx);
    });

    this.bot.command('status', async (ctx: Context) => {
      await this.handleStatusCommand(ctx);
    });

    // Обработчик ошибок
    this.bot.catch((err: any, ctx: Context) => {
      this.logger.error('Bot error:', err);
      this.sendErrorMessage(ctx, 'Произошла внутренняя ошибка бота');
    });
  }

  /**
   * Обрабатывает текстовые сообщения
   */
  private async handleTextMessage(ctx: Context): Promise<void> {
    const message = ctx.message;
    if (!message || !('text' in message)) return;

    const text = message.text;
    const chatId = ctx.chat?.id;

    if (!chatId) {
      this.logger.warn('No chat ID found in message');
      return;
    }

    // Проверяем, содержит ли сообщение Instagram ссылку
    const instagramUrl = InstagramUrlParser.extractInstagramUrl(text);
    if (!instagramUrl) {
      return; // Игнорируем сообщения без Instagram ссылок
    }


    // Отправляем сообщение о начале обработки
    const processingMessage = await ctx.reply(BOT_MESSAGES.PROCESSING);

    try {
      // Получаем информацию о видео
      const videoData = await this.instagramService.getVideoInfo(instagramUrl);
      if (!videoData) {
        await ctx.telegram.editMessageText(
          chatId,
          processingMessage.message_id,
          undefined,
          BOT_MESSAGES.VIDEO_INFO_ERROR
        );
        return;
      }

      // Получаем URL видео
      const videoUrl = this.instagramService.getVideoUrl(videoData);
      if (!videoUrl) {
        await ctx.telegram.editMessageText(
          chatId,
          processingMessage.message_id,
          undefined,
          BOT_MESSAGES.VIDEO_UNAVAILABLE
        );
        return;
      }

      // Скачиваем видео
      const downloadResult = await this.videoDownloader.downloadVideo(videoUrl, videoData);
      if (!downloadResult.success || !downloadResult.filePath) {
        await ctx.telegram.editMessageText(
          chatId,
          processingMessage.message_id,
          undefined,
          `❌ Ошибка скачивания: ${downloadResult.error || 'Неизвестная ошибка'}`
        );
        return;
      }

      // Отправляем видео
      await this.sendVideoToChat(ctx, downloadResult.filePath, videoData, processingMessage);

    } catch (error) {
      this.logger.error('Error processing video:', error);
        await ctx.telegram.editMessageText(
          chatId,
          processingMessage.message_id,
          undefined,
          BOT_MESSAGES.GENERAL_ERROR
        );
    }
  }

  /**
   * Отправляет видео в чат
   */
  private async sendVideoToChat(
    ctx: Context,
    filePath: string,
    videoData: InstagramVideoData,
    processingMessage: any
  ): Promise<void> {
    const chatId = ctx.chat?.id;
    if (!chatId) return;

    try {
      // Отправляем видео без подписи
      const video = { source: filePath };
      await ctx.telegram.sendVideo(chatId, video, {
        supports_streaming: true
      });

      // Удаляем сообщение о обработке
      await ctx.telegram.deleteMessage(chatId, processingMessage.message_id);


    } catch (error) {
      this.logger.error('Error sending video:', error);
      await ctx.telegram.editMessageText(
        chatId,
        processingMessage.message_id,
        undefined,
        BOT_MESSAGES.SEND_ERROR
      );
    } finally {
      // Очищаем временный файл
      await this.videoDownloader.cleanupFile(filePath);
    }
  }


  /**
   * Обрабатывает команду /start
   */
  private async handleStartCommand(ctx: Context): Promise<void> {
    await ctx.reply(BOT_MESSAGES.WELCOME, { parse_mode: 'HTML' });
  }

  /**
   * Обрабатывает команду /help
   */
  private async handleHelpCommand(ctx: Context): Promise<void> {
    await ctx.reply(BOT_MESSAGES.HELP, { parse_mode: 'HTML' });
  }

  /**
   * Обрабатывает команду /status
   */
  private async handleStatusCommand(ctx: Context): Promise<void> {
    try {
      const apiHealth = await this.instagramService.checkApiHealth();
      const status = apiHealth ? BOT_MESSAGES.STATUS_WORKING : BOT_MESSAGES.STATUS_UNAVAILABLE;
      const botStatus = this.isRunning ? BOT_MESSAGES.STATUS_ACTIVE : BOT_MESSAGES.STATUS_INACTIVE;
      
      const message = `🤖 <b>Статус бота</b>\n\n` +
                     `📊 <b>Состояние:</b> ${botStatus}\n` +
                     `🌐 <b>Instagram API:</b> ${status}\n` +
                     `💾 <b>Временные файлы:</b> ${await this.fileCleaner.getTempFilesCount()} файлов\n` +
                     `🕐 <b>Время работы:</b> ${this.getUptime()}`;

      await ctx.reply(message, { parse_mode: 'HTML' });
    } catch (error) {
      this.logger.error('Error getting status:', error);
      await ctx.reply(BOT_MESSAGES.STATUS_ERROR);
    }
  }

  /**
   * Отправляет сообщение об ошибке
   */
  private async sendErrorMessage(ctx: Context, message: string): Promise<void> {
    try {
      await ctx.reply(`❌ ${message}`);
    } catch (error) {
      this.logger.error('Error sending error message:', error);
    }
  }

  /**
   * Настраивает автоматическую очистку файлов
   */
  private setupCleanup(): void {
    const cleanupInterval = parseInt(process.env.CLEANUP_INTERVAL || '3600000'); // 1 час по умолчанию
    
    setInterval(async () => {
      try {
        await this.fileCleaner.cleanupOldFiles();
      } catch (error) {
        this.logger.error('Cleanup error:', error);
      }
    }, cleanupInterval);
  }

  /**
   * Получает время работы бота
   */
  private getUptime(): string {
    const uptime = process.uptime();
    const hours = Math.floor(uptime / 3600);
    const minutes = Math.floor((uptime % 3600) / 60);
    const seconds = Math.floor(uptime % 60);
    
    return `${hours}ч ${minutes}м ${seconds}с`;
  }
}