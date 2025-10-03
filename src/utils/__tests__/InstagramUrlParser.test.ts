import { InstagramUrlParser } from '../InstagramUrlParser';

describe('InstagramUrlParser', () => {
  describe('extractUrls', () => {
    it('should extract Instagram post URLs', () => {
      const text = 'Check out this post: https://www.instagram.com/p/ABC123/';
      const urls = InstagramUrlParser.extractUrls(text);
      expect(urls).toEqual(['https://www.instagram.com/p/ABC123/']);
    });

    it('should extract Instagram Reels URLs', () => {
      const text = 'Check out this reel: https://www.instagram.com/reel/XYZ789/';
      const urls = InstagramUrlParser.extractUrls(text);
      expect(urls).toEqual(['https://www.instagram.com/reel/XYZ789/']);
    });

    it('should extract multiple URLs from text', () => {
      const text = 'Check these: https://www.instagram.com/p/ABC123/ and https://www.instagram.com/reel/XYZ789/';
      const urls = InstagramUrlParser.extractUrls(text);
      expect(urls).toHaveLength(2);
      expect(urls).toContain('https://www.instagram.com/p/ABC123/');
      expect(urls).toContain('https://www.instagram.com/reel/XYZ789/');
    });

    it('should remove duplicate URLs', () => {
      const text = 'Same URL twice: https://www.instagram.com/p/ABC123/ and https://www.instagram.com/p/ABC123/';
      const urls = InstagramUrlParser.extractUrls(text);
      expect(urls).toEqual(['https://www.instagram.com/p/ABC123/']);
    });

    it('should handle URLs without www', () => {
      const text = 'Check: https://instagram.com/p/ABC123/';
      const urls = InstagramUrlParser.extractUrls(text);
      expect(urls).toEqual(['https://instagram.com/p/ABC123/']);
    });

    it('should handle URLs with trailing slashes', () => {
      const text = 'Check: https://www.instagram.com/p/ABC123/';
      const urls = InstagramUrlParser.extractUrls(text);
      expect(urls).toEqual(['https://www.instagram.com/p/ABC123/']);
    });

    it('should handle URLs without trailing slashes', () => {
      const text = 'Check: https://www.instagram.com/p/ABC123';
      const urls = InstagramUrlParser.extractUrls(text);
      expect(urls).toEqual(['https://www.instagram.com/p/ABC123']);
    });

    it('should return empty array for text without Instagram URLs', () => {
      const text = 'This is just regular text without any URLs';
      const urls = InstagramUrlParser.extractUrls(text);
      expect(urls).toEqual([]);
    });

    it('should handle short Instagram URLs', () => {
      const text = 'Check: https://instagr.am/p/ABC123/';
      const urls = InstagramUrlParser.extractUrls(text);
      expect(urls).toEqual(['https://instagr.am/p/ABC123/']);
    });
  });

  describe('extractInstagramUrl', () => {
    it('should return first Instagram URL from text', () => {
      const text = 'Check these: https://www.instagram.com/p/ABC123/ and https://www.instagram.com/reel/XYZ789/';
      const url = InstagramUrlParser.extractInstagramUrl(text);
      expect(url).toBe('https://www.instagram.com/p/ABC123/');
    });

    it('should return null when no Instagram URLs found', () => {
      const text = 'This is just regular text';
      const url = InstagramUrlParser.extractInstagramUrl(text);
      expect(url).toBeNull();
    });
  });

  describe('isInstagramUrl', () => {
    it('should return true for valid Instagram post URL', () => {
      const url = 'https://www.instagram.com/p/ABC123/';
      const result = InstagramUrlParser.isInstagramUrl(url);
      expect(result).toBe(true);
    });

    it('should return true for valid Instagram Reels URL', () => {
      const url = 'https://www.instagram.com/reel/XYZ789/';
      const result = InstagramUrlParser.isInstagramUrl(url);
      expect(result).toBe(true);
    });

    it('should return false for non-Instagram URL', () => {
      const url = 'https://example.com/video';
      const result = InstagramUrlParser.isInstagramUrl(url);
      expect(result).toBe(false);
    });

    it('should return false for invalid URL', () => {
      const url = 'not-a-url';
      const result = InstagramUrlParser.isInstagramUrl(url);
      expect(result).toBe(false);
    });
  });

  describe('extractPostId', () => {
    it('should extract post ID from Instagram post URL', () => {
      const url = 'https://www.instagram.com/p/ABC123/';
      const postId = InstagramUrlParser.extractPostId(url);
      expect(postId).toBe('ABC123');
    });

    it('should extract post ID from Instagram Reels URL', () => {
      const url = 'https://www.instagram.com/reel/XYZ789/';
      const postId = InstagramUrlParser.extractPostId(url);
      expect(postId).toBe('XYZ789');
    });

    it('should return null for non-Instagram URL', () => {
      const url = 'https://example.com/video';
      const postId = InstagramUrlParser.extractPostId(url);
      expect(postId).toBeNull();
    });
  });

  describe('normalizeUrl', () => {
    it('should normalize Instagram post URL', () => {
      const url = 'https://instagram.com/p/ABC123';
      const normalized = InstagramUrlParser.normalizeUrl(url);
      expect(normalized).toBe('https://www.instagram.com/p/ABC123/');
    });

    it('should normalize Instagram Reels URL', () => {
      const url = 'https://instagram.com/reel/XYZ789';
      const normalized = InstagramUrlParser.normalizeUrl(url);
      expect(normalized).toBe('https://www.instagram.com/reel/XYZ789/');
    });

    it('should return null for non-Instagram URL', () => {
      const url = 'https://example.com/video';
      const normalized = InstagramUrlParser.normalizeUrl(url);
      expect(normalized).toBeNull();
    });
  });
});
