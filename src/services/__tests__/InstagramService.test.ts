import { InstagramService } from '../InstagramService';
import axios from 'axios';
import { InstagramVideoData } from '../../types';

// Mock axios
jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('InstagramService', () => {
  let instagramService: InstagramService;
  const mockApiKey = 'test-api-key';

  beforeEach(() => {
    process.env.RAPID_API_KEY = mockApiKey;
    instagramService = new InstagramService();
    jest.clearAllMocks();
  });

  afterEach(() => {
    delete process.env.RAPID_API_KEY;
  });


  describe('getVideoInfo', () => {
    const mockVideoData: InstagramVideoData = {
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

    it('should return video data on successful API call', async () => {
      mockedAxios.request.mockResolvedValueOnce({
        data: {
          success: true,
          message: 'success',
          data: mockVideoData,
          timestamp: '2023-01-01T00:00:00.000Z'
        }
      });

      const result = await instagramService.getVideoInfo('https://www.instagram.com/reel/ABC123/');

      expect(result).toEqual(mockVideoData);
      expect(mockedAxios.request).toHaveBeenCalledWith({
        method: 'GET',
        url: 'https://instagram-reels-downloader-api.p.rapidapi.com/download',
        params: { url: 'https://www.instagram.com/reel/ABC123/' },
        headers: {
          'x-rapidapi-key': mockApiKey,
          'x-rapidapi-host': 'instagram-reels-downloader-api.p.rapidapi.com'
        },
        timeout: 30000
      });
    });

    it('should return null on API failure', async () => {
      mockedAxios.request.mockResolvedValueOnce({
        data: {
          success: false,
          message: 'Video not found',
          data: null,
          timestamp: '2023-01-01T00:00:00.000Z'
        }
      });

      const result = await instagramService.getVideoInfo('https://www.instagram.com/reel/ABC123/');

      expect(result).toBeNull();
    });

    it('should return null on network error', async () => {
      mockedAxios.request.mockRejectedValueOnce(new Error('Network error'));

      const result = await instagramService.getVideoInfo('https://www.instagram.com/reel/ABC123/');

      expect(result).toBeNull();
    });
  });

  describe('getVideoUrl', () => {
    const mockVideoData: InstagramVideoData = {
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

    it('should return video URL from medias', () => {
      const result = instagramService.getVideoUrl(mockVideoData);
      expect(result).toBe('https://example.com/video.mp4');
    });

    it('should return null when no video media found', () => {
      const dataWithoutVideo = {
        ...mockVideoData,
        medias: [
          {
            id: 'media1',
            url: 'https://example.com/audio.mp3',
            quality: 'audio',
            type: 'audio',
            extension: 'mp3'
          }
        ]
      };

      const result = instagramService.getVideoUrl(dataWithoutVideo);
      expect(result).toBeNull();
    });

    it('should return null when no medias', () => {
      const dataWithoutMedias = {
        ...mockVideoData,
        medias: []
      };

      const result = instagramService.getVideoUrl(dataWithoutMedias);
      expect(result).toBeNull();
    });
  });

  describe('checkApiHealth', () => {
    it('should return true when API is healthy', async () => {
      mockedAxios.request.mockResolvedValueOnce({
        status: 200,
        data: { success: false } // API responds but video not found
      });

      const result = await instagramService.checkApiHealth();
      expect(result).toBe(true);
    });

    it('should return false when API is not healthy', async () => {
      mockedAxios.request.mockRejectedValueOnce(new Error('Network error'));

      const result = await instagramService.checkApiHealth();
      expect(result).toBe(false);
    });
  });

  describe('constructor', () => {
    it('should throw error when RAPID_API_KEY is not provided', () => {
      delete process.env.RAPID_API_KEY;
      
      expect(() => {
        new InstagramService();
      }).toThrow('RAPID_API_KEY is required');
    });
  });
});
