import { BotService } from '../BotService';
import { InstagramService } from '../InstagramService';
import { Telegraf } from 'telegraf';

// Mock Telegraf
jest.mock('telegraf');
const MockedTelegraf = Telegraf as jest.MockedClass<typeof Telegraf>;

// Mock InstagramService
jest.mock('../InstagramService');
const MockedInstagramService = InstagramService as jest.MockedClass<typeof InstagramService>;

// Mock other dependencies
jest.mock('../../utils/InstagramUrlParser');
jest.mock('../../utils/VideoDownloader');
jest.mock('../../utils/FileCleaner');

describe('BotService', () => {
  let botService: BotService;
  let mockBot: jest.Mocked<Telegraf>;
  let mockInstagramService: jest.Mocked<InstagramService>;

  beforeEach(() => {
    // Create mock bot
    mockBot = {
      launch: jest.fn().mockResolvedValue(undefined),
      stop: jest.fn().mockResolvedValue(undefined),
      on: jest.fn(),
      command: jest.fn(),
      catch: jest.fn()
    } as any;

    // Create mock Instagram service
    mockInstagramService = {
      getVideoInfo: jest.fn(),
      getVideoUrl: jest.fn(),
      checkApiHealth: jest.fn()
    } as any;

    MockedTelegraf.mockImplementation(() => mockBot);
    MockedInstagramService.mockImplementation(() => mockInstagramService);

    botService = new BotService(mockBot, mockInstagramService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('start', () => {
    it('should start the bot successfully', async () => {
      await botService.start();

      expect(mockBot.launch).toHaveBeenCalled();
    });

    it('should handle start errors', async () => {
      const error = new Error('Start failed');
      mockBot.launch.mockRejectedValueOnce(error);

      await expect(botService.start()).rejects.toThrow('Start failed');
    });
  });

  describe('stop', () => {
    it('should stop the bot successfully', async () => {
      // First start the bot
      await botService.start();
      
      await botService.stop();

      expect(mockBot.stop).toHaveBeenCalled();
    });

    it('should handle stop errors gracefully', async () => {
      const error = new Error('Stop failed');
      (mockBot.stop as jest.Mock).mockRejectedValueOnce(error);

      // Should not throw
      await expect(botService.stop()).resolves.toBeUndefined();
    });
  });

  describe('status command', () => {
    it('should return correct status when API is healthy', async () => {
      mockInstagramService.checkApiHealth.mockResolvedValue(true);
      
      // Mock the status command handler
      const mockCtx = {
        reply: jest.fn()
      } as any;

      // Start the bot first to set isRunning to true
      await botService.start();

      // Simulate status command
      await (botService as any).handleStatusCommand(mockCtx);

      expect(mockCtx.reply).toHaveBeenCalledWith(
        expect.stringContaining('🟢 Активен'),
        { parse_mode: 'HTML' }
      );
    });

    it('should return correct status when API is unhealthy', async () => {
      mockInstagramService.checkApiHealth.mockResolvedValue(false);
      
      const mockCtx = {
        reply: jest.fn()
      } as any;

      await (botService as any).handleStatusCommand(mockCtx);

      expect(mockCtx.reply).toHaveBeenCalledWith(
        expect.stringContaining('❌ Недоступен'),
        { parse_mode: 'HTML' }
      );
    });
  });

  describe('help command', () => {
    it('should send help message', async () => {
      const mockCtx = {
        reply: jest.fn()
      } as any;

      await (botService as any).handleHelpCommand(mockCtx);

      expect(mockCtx.reply).toHaveBeenCalledWith(
        expect.stringContaining('Справка по использованию бота'),
        { parse_mode: 'HTML' }
      );
    });
  });

  describe('start command', () => {
    it('should send welcome message', async () => {
      const mockCtx = {
        reply: jest.fn()
      } as any;

      await (botService as any).handleStartCommand(mockCtx);

      expect(mockCtx.reply).toHaveBeenCalledWith(
        expect.stringContaining('Привет! Я бот для скачивания видео'),
        { parse_mode: 'HTML' }
      );
    });
  });
});
