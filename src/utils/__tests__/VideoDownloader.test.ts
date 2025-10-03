import { VideoDownloader } from '../VideoDownloader';
import axios from 'axios';
import fs from 'fs/promises';

// Mock axios
jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

// Mock fs
jest.mock('fs/promises');
const mockedFs = fs as jest.Mocked<typeof fs>;

// Mock fs.createWriteStream
jest.mock('fs', () => ({
  createWriteStream: jest.fn(() => ({
    on: jest.fn(),
    write: jest.fn(),
    end: jest.fn()
  }))
}));

describe('VideoDownloader', () => {
  let videoDownloader: VideoDownloader;
  const mockTempDir = './temp-test';

  beforeEach(() => {
    process.env.TEMP_DIR = mockTempDir;
    process.env.MAX_FILE_SIZE = '10MB';
    videoDownloader = new VideoDownloader();
    jest.clearAllMocks();
  });

  afterEach(() => {
    delete process.env.TEMP_DIR;
    delete process.env.MAX_FILE_SIZE;
  });

  describe('downloadVideo', () => {
    const mockVideoData = {
      url: 'https://www.instagram.com/reel/ABC123/',
      source: 'instagram',
      title: 'Test Video',
      author: 'Test Author',
      shortcode: 'ABC123',
      view_count: 1000,
      like_count: 100,
      thumbnail: 'https://example.com/thumb.jpg',
      duration: 30.5,
      owner: {
        id: '123',
        username: 'testuser',
        is_verified: false,
        profile_pic_url: 'https://example.com/profile.jpg',
        blocked_by_viewer: false,
        restricted_by_viewer: null,
        followed_by_viewer: false,
        full_name: 'Test User',
        has_blocked_viewer: false,
        is_embeds_disabled: false,
        is_private: false,
        is_unpublished: false,
        requested_by_viewer: false,
        pass_tiering_recommendation: true,
        edge_owner_to_timeline_media: { count: 10 },
        edge_followed_by: { count: 100 }
      },
      medias: [
        {
          id: 'media1',
          url: 'https://example.com/video.mp4',
          quality: '720p',
          type: 'video',
          extension: 'mp4'
        }
      ],
      type: 'single',
      error: false,
      time_end: 1000
    };

    it('should fail when file is too large', async () => {
      const mockResponse = {
        data: {
          pipe: jest.fn()
        },
        headers: {
          'content-length': '20000000' // 20MB
        }
      };

      (mockedAxios as any).mockResolvedValueOnce(mockResponse);

      const result = await videoDownloader.downloadVideo('https://example.com/video.mp4', mockVideoData);

      expect(result.success).toBe(false);
      expect(result.error).toContain('Файл слишком большой');
    });

    it('should fail on network error', async () => {
      (mockedAxios as any).mockRejectedValueOnce(new Error('Network error'));

      const result = await videoDownloader.downloadVideo('https://example.com/video.mp4', mockVideoData);

      expect(result.success).toBe(false);
      expect(result.error).toBe('Network error');
    });
  });

  describe('cleanupFile', () => {
    it('should successfully delete file', async () => {
      mockedFs.unlink.mockResolvedValueOnce(undefined);

      await videoDownloader.cleanupFile('/path/to/file.mp4');

      expect(mockedFs.unlink).toHaveBeenCalledWith('/path/to/file.mp4');
    });

    it('should handle file deletion error gracefully', async () => {
      mockedFs.unlink.mockRejectedValueOnce(new Error('File not found'));

      // Should not throw
      await expect(videoDownloader.cleanupFile('/path/to/file.mp4')).resolves.toBeUndefined();
    });
  });

  describe('parseFileSize', () => {
    it('should parse MB correctly', () => {
      const downloader = new VideoDownloader();
      // Access private method for testing
      const parseFileSize = (downloader as any).parseFileSize.bind(downloader);
      
      expect(parseFileSize('10MB')).toBe(10 * 1024 * 1024);
      expect(parseFileSize('1.5MB')).toBe(1.5 * 1024 * 1024);
    });

    it('should parse KB correctly', () => {
      const downloader = new VideoDownloader();
      const parseFileSize = (downloader as any).parseFileSize.bind(downloader);
      
      expect(parseFileSize('1024KB')).toBe(1024 * 1024);
    });

    it('should parse GB correctly', () => {
      const downloader = new VideoDownloader();
      const parseFileSize = (downloader as any).parseFileSize.bind(downloader);
      
      expect(parseFileSize('1GB')).toBe(1024 * 1024 * 1024);
    });

    it('should return default size for invalid format', () => {
      const downloader = new VideoDownloader();
      const parseFileSize = (downloader as any).parseFileSize.bind(downloader);
      
      expect(parseFileSize('invalid')).toBe(50 * 1024 * 1024); // 50MB default
    });
  });

  describe('formatFileSize', () => {
    it('should format file sizes correctly', () => {
      const downloader = new VideoDownloader();
      const formatFileSize = (downloader as any).formatFileSize.bind(downloader);
      
      expect(formatFileSize(1024)).toBe('1.0 KB');
      expect(formatFileSize(1024 * 1024)).toBe('1.0 MB');
      expect(formatFileSize(1024 * 1024 * 1024)).toBe('1.0 GB');
    });
  });
});
