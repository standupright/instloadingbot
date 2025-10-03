import axios, { AxiosResponse } from 'axios';
import { Logger } from '../utils/Logger';
import { InstagramVideoData } from '../types';

export class InstagramService {
  private readonly logger = new Logger('InstagramService');
  private readonly rapidApiKey: string;
  private readonly rapidApiHost = 'instagram-reels-downloader-api.p.rapidapi.com';
  private readonly baseUrl = 'https://instagram-reels-downloader-api.p.rapidapi.com';

  constructor() {
    this.rapidApiKey = process.env.RAPID_API_KEY || '';
    if (!this.rapidApiKey) {
      throw new Error('RAPID_API_KEY is required');
    }
  }


  /**
   * Получает информацию о видео из Instagram через Rapid API
   */
  public async getVideoInfo(instagramUrl: string): Promise<InstagramVideoData | null> {
    try {
      const response: AxiosResponse<{
        success: boolean;
        message: string;
        data: InstagramVideoData;
        timestamp: string;
      }> = await axios.request({
        method: 'GET',
        url: `${this.baseUrl}/download`,
        params: {
          url: instagramUrl
        },
        headers: {
          'x-rapidapi-key': this.rapidApiKey,
          'x-rapidapi-host': this.rapidApiHost
        },
        timeout: 30000 // 30 seconds timeout
      });

      if (response.data.success && response.data.data) {
        return response.data.data;
      } else {
        this.logger.error(`Failed to fetch video info: ${response.data.message}`);
        return null;
      }
    } catch (error) {
      this.logger.error('Error fetching video info:', error);
      return null;
    }
  }

  /**
   * Получает URL видео файла из медиа данных
   */
  public getVideoUrl(videoData: InstagramVideoData): string | null {
    if (!videoData.medias || videoData.medias.length === 0) {
      return null;
    }

    // Ищем видео файл (не аудио)
    const videoMedia = videoData.medias.find(media => media.type === 'video');
    if (videoMedia && videoMedia.url) {
      return videoMedia.url;
    }

    return null;
  }


  /**
   * Проверяет доступность API
   */
  public async checkApiHealth(): Promise<boolean> {
    try {
      // Простая проверка доступности API
      const testUrl = 'https://www.instagram.com/reel/test/';
      const response = await axios.request({
        method: 'GET',
        url: `${this.baseUrl}/download`,
        params: {
          url: testUrl
        },
        headers: {
          'x-rapidapi-key': this.rapidApiKey,
          'x-rapidapi-host': this.rapidApiHost
        },
        timeout: 10000
      });

      return response.status === 200;
    } catch (error) {
      this.logger.error('API health check failed:', error);
      return false;
    }
  }
}