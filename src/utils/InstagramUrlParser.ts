export class InstagramUrlParser {
  private static readonly INSTAGRAM_URL_PATTERNS = [
    // Standard Instagram post URLs
    /https?:\/\/(?:www\.)?instagram\.com\/p\/([A-Za-z0-9_-]+)\/?/g,
    // Instagram Reels URLs
    /https?:\/\/(?:www\.)?instagram\.com\/reel\/([A-Za-z0-9_-]+)\/?/g,
    // Instagram Reels alternative format
    /https?:\/\/(?:www\.)?instagram\.com\/reels\/([A-Za-z0-9_-]+)\/?/g,
    // Short Instagram URLs
    /https?:\/\/instagr\.am\/p\/([A-Za-z0-9_-]+)\/?/g,
  ];

  /**
   * Extract all Instagram URLs from a text message
   */
  public static extractUrls(text: string): string[] {
    const urls: string[] = [];
    
    for (const pattern of this.INSTAGRAM_URL_PATTERNS) {
      let match;
      // Reset the regex lastIndex to ensure we find all matches
      pattern.lastIndex = 0;
      
      while ((match = pattern.exec(text)) !== null) {
        urls.push(match[0]);
      }
    }

    // Remove duplicates
    return [...new Set(urls)];
  }

  /**
   * Extract the first Instagram URL from text
   */
  public static extractInstagramUrl(text: string): string | null {
    const urls = this.extractUrls(text);
    return urls.length > 0 ? urls[0] : null;
  }

  /**
   * Check if a URL is a valid Instagram URL
   */
  public static isInstagramUrl(url: string): boolean {
    return this.INSTAGRAM_URL_PATTERNS.some(pattern => {
      pattern.lastIndex = 0;
      return pattern.test(url);
    });
  }

  /**
   * Extract post ID from Instagram URL
   */
  public static extractPostId(url: string): string | null {
    for (const pattern of this.INSTAGRAM_URL_PATTERNS) {
      pattern.lastIndex = 0;
      const match = pattern.exec(url);
      if (match && match[1]) {
        return match[1];
      }
    }
    return null;
  }

  /**
   * Normalize Instagram URL to standard format
   */
  public static normalizeUrl(url: string): string | null {
    const postId = this.extractPostId(url);
    if (!postId) {
      return null;
    }

    // Check if it's a reel or regular post
    if (url.includes('/reel/') || url.includes('/reels/')) {
      return `https://www.instagram.com/reel/${postId}/`;
    } else {
      return `https://www.instagram.com/p/${postId}/`;
    }
  }
}
