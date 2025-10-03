import axios from 'axios';
import fs from 'fs/promises';
import path from 'path';
import { Logger } from './Logger';
import { InstagramVideoData } from '../types';

export interface DownloadResult {
  success: boolean;
  filePath?: string;
  error?: string;
  size?: number;
}

export class VideoDownloader {
  private readonly logger = new Logger('VideoDownloader');
  private readonly tempDir: string;
  private readonly maxFileSize: number;

  constructor() {
    this.tempDir = process.env.TEMP_DIR || './temp';
    this.maxFileSize = this.parseFileSize(process.env.MAX_FILE_SIZE || '50MB');
    
    this.ensureTempDir();
  }

  /**
   * Скачивает видео по URL
   */
  public async downloadVideo(videoUrl: string, videoData: InstagramVideoData): Promise<DownloadResult> {
    try {
      // Создаем уникальное имя файла
      const fileName = this.generateFileName(videoData);
      const filePath = path.join(this.tempDir, fileName);

      // Скачиваем файл
      const response = await axios({
        method: 'GET',
        url: videoUrl,
        responseType: 'stream',
        timeout: 60000, // 60 секунд
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      });

      // Проверяем размер файла
      const contentLength = parseInt(response.headers['content-length'] || '0');
      if (contentLength > this.maxFileSize) {
        return {
          success: false,
          error: `Файл слишком большой: ${this.formatFileSize(contentLength)} (максимум: ${this.formatFileSize(this.maxFileSize)})`
        };
      }

      // Сохраняем файл
      const writer = require('fs').createWriteStream(filePath);
      response.data.pipe(writer);

      await new Promise((resolve, reject) => {
        writer.on('finish', resolve);
        writer.on('error', reject);
      });

      // Проверяем размер скачанного файла
      const stats = await fs.stat(filePath);
      if (stats.size > this.maxFileSize) {
        await this.cleanupFile(filePath);
        return {
          success: false,
          error: `Файл слишком большой: ${this.formatFileSize(stats.size)} (максимум: ${this.formatFileSize(this.maxFileSize)})`
        };
      }

      return {
        success: true,
        filePath,
        size: stats.size
      };

    } catch (error) {
      this.logger.error('Download error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Неизвестная ошибка скачивания'
      };
    }
  }

  /**
   * Очищает временный файл
   */
  public async cleanupFile(filePath: string): Promise<void> {
    try {
      await fs.unlink(filePath);
    } catch (error) {
      this.logger.error(`Error cleaning up file ${filePath}:`, error);
    }
  }

  /**
   * Генерирует уникальное имя файла
   */
  private generateFileName(videoData: InstagramVideoData): string {
    const timestamp = Date.now();
    const shortcode = videoData.shortcode || 'unknown';
    const extension = this.getFileExtension(videoData);
    
    return `instagram_${shortcode}_${timestamp}${extension}`;
  }

  /**
   * Получает расширение файла из медиа данных
   */
  private getFileExtension(videoData: InstagramVideoData): string {
    if (videoData.medias && videoData.medias.length > 0) {
      const videoMedia = videoData.medias.find(media => media.type === 'video');
      if (videoMedia && videoMedia.extension) {
        return `.${videoMedia.extension}`;
      }
    }
    return '.mp4'; // По умолчанию
  }

  /**
   * Создает временную директорию если её нет
   */
  private async ensureTempDir(): Promise<void> {
    try {
      await fs.mkdir(this.tempDir, { recursive: true });
    } catch (error) {
      this.logger.error('Error creating temp directory:', error);
    }
  }

  /**
   * Парсит размер файла из строки
   */
  private parseFileSize(sizeStr: string): number {
    const units: { [key: string]: number } = {
      'B': 1,
      'KB': 1024,
      'MB': 1024 * 1024,
      'GB': 1024 * 1024 * 1024
    };

    const match = sizeStr.match(/^(\d+(?:\.\d+)?)\s*(B|KB|MB|GB)$/i);
    if (!match) {
      return 50 * 1024 * 1024; // 50MB по умолчанию
    }

    const size = parseFloat(match[1]);
    const unit = match[2].toUpperCase();
    
    return size * (units[unit] || 1);
  }

  /**
   * Форматирует размер файла
   */
  private formatFileSize(bytes: number): string {
    const units = ['B', 'KB', 'MB', 'GB'];
    let size = bytes;
    let unitIndex = 0;

    while (size >= 1024 && unitIndex < units.length - 1) {
      size /= 1024;
      unitIndex++;
    }

    return `${size.toFixed(1)} ${units[unitIndex]}`;
  }
}
