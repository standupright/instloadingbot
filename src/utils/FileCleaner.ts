import fs from 'fs/promises';
import path from 'path';
import { Logger } from './Logger';

export class FileCleaner {
  private readonly logger = new Logger('FileCleaner');
  private readonly tempDir: string;
  private readonly maxFileAge: number;

  constructor() {
    this.tempDir = process.env.TEMP_DIR || './temp';
    this.maxFileAge = parseInt(process.env.CLEANUP_INTERVAL || '3600000'); // 1 час по умолчанию
  }

  /**
   * Очищает старые файлы
   */
  public async cleanupOldFiles(): Promise<number> {
    try {
      const files = await this.getTempFiles();
      const now = Date.now();
      let cleanedCount = 0;

      for (const file of files) {
        const fileAge = now - file.mtime.getTime();
        
        if (fileAge > this.maxFileAge) {
          try {
            await fs.unlink(file.path);
            cleanedCount++;
          } catch (error) {
            this.logger.error(`Error cleaning file ${file.path}:`, error);
          }
        }
      }

      return cleanedCount;

    } catch (error) {
      this.logger.error('Error during cleanup:', error);
      return 0;
    }
  }

  /**
   * Получает количество временных файлов
   */
  public async getTempFilesCount(): Promise<number> {
    try {
      const files = await this.getTempFiles();
      return files.length;
    } catch (error) {
      this.logger.error('Error counting temp files:', error);
      return 0;
    }
  }

  /**
   * Получает список временных файлов
   */
  private async getTempFiles(): Promise<Array<{ path: string; mtime: Date }>> {
    try {
      const files = await fs.readdir(this.tempDir);
      const fileStats = [];

      for (const file of files) {
        const filePath = path.join(this.tempDir, file);
        try {
          const stats = await fs.stat(filePath);
          if (stats.isFile()) {
            fileStats.push({
              path: filePath,
              mtime: stats.mtime
            });
          }
        } catch (error) {
          // Игнорируем ошибки доступа к файлам
          continue;
        }
      }

      return fileStats;
    } catch (error) {
      this.logger.error('Error reading temp directory:', error);
      return [];
    }
  }

  /**
   * Очищает все временные файлы
   */
  public async cleanupAllFiles(): Promise<number> {
    try {
      const files = await this.getTempFiles();
      let cleanedCount = 0;

      for (const file of files) {
        try {
          await fs.unlink(file.path);
          cleanedCount++;
        } catch (error) {
          this.logger.error(`Error cleaning file ${file.path}:`, error);
        }
      }

      return cleanedCount;

    } catch (error) {
      this.logger.error('Error during full cleanup:', error);
      return 0;
    }
  }

  /**
   * Получает размер временной директории
   */
  public async getTempDirSize(): Promise<number> {
    try {
      const files = await this.getTempFiles();
      let totalSize = 0;

      for (const file of files) {
        try {
          const stats = await fs.stat(file.path);
          totalSize += stats.size;
        } catch (error) {
          // Игнорируем ошибки доступа к файлам
          continue;
        }
      }

      return totalSize;
    } catch (error) {
      this.logger.error('Error calculating temp dir size:', error);
      return 0;
    }
  }
}
