import dotenv from 'dotenv';
import { Telegraf } from 'telegraf';
import { BotService } from './services/BotService';
import { InstagramService } from './services/InstagramService';
import { Logger } from './utils/Logger';
import { LOG_MESSAGES } from './constants/Messages';

// Load environment variables
dotenv.config();

const logger = new Logger('Main');

class Application {
  private botService?: BotService;

  public async start(): Promise<void> {
    try {
      this.validateEnvironment();
      logger.info(LOG_MESSAGES.BOT_STARTING);

      const botService = this.initializeServices();
      await this.startServices(botService);

      this.setupGracefulShutdown();
      logger.info('InstaloadingBot started successfully');

    } catch (error) {
      logger.error('Failed to start bot:', error);
      process.exit(1);
    }
  }

  private validateEnvironment(): void {
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    if (!botToken) {
      throw new Error('TELEGRAM_BOT_TOKEN is required');
    }
  }

  private initializeServices() {
    const bot = new Telegraf(process.env.TELEGRAM_BOT_TOKEN!);
    const instagramService = new InstagramService();
    const botService = new BotService(bot, instagramService);

    this.botService = botService;

    return botService;
  }

  private async startServices(botService: BotService): Promise<void> {
    await botService.start();
  }

  private setupGracefulShutdown(): void {
    const shutdown = async () => {
      if (this.botService) {
        await this.botService.stop();
      }
    };

    process.once('SIGINT', shutdown);
    process.once('SIGTERM', shutdown);
  }
}

const app = new Application();

app.start().catch((error) => {
  console.error('Unhandled error:', error);
  process.exit(1);
});
