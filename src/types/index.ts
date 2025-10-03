// Common types for the application

export interface DownloadResult {
  success: boolean;
  filePath?: string;
  error?: string;
  videoUrl?: string;
  title?: string;
}

// Rapid API Instagram types
export interface RapidApiResponse {
  success: boolean;
  message: string;
  data: InstagramVideoData;
  timestamp: string;
}

export interface InstagramVideoData {
  url: string;
  source: string;
  title: string;
  author: string;
  shortcode: string;
  view_count: number;
  like_count: number;
  thumbnail: string;
  duration: number;
  owner: InstagramOwner;
  location?: InstagramLocation;
  music_attribution_info?: InstagramMusicInfo;
  medias: InstagramMedia[];
  type: string;
  error: boolean;
  time_end: number;
}

export interface InstagramOwner {
  id: string;
  username: string;
  is_verified: boolean;
  profile_pic_url: string;
  blocked_by_viewer: boolean;
  restricted_by_viewer: boolean | null;
  followed_by_viewer: boolean;
  full_name: string;
  has_blocked_viewer: boolean;
  is_embeds_disabled: boolean;
  is_private: boolean;
  is_unpublished: boolean;
  requested_by_viewer: boolean;
  pass_tiering_recommendation: boolean;
  edge_owner_to_timeline_media: {
    count: number;
  };
  edge_followed_by: {
    count: number;
  };
}

export interface InstagramLocation {
  id: string;
  has_public_page: boolean;
  name: string;
  slug: string;
  address_json: string;
}

export interface InstagramMusicInfo {
  artist_name: string;
  song_name: string;
  uses_original_audio: boolean;
  should_mute_audio: boolean;
  should_mute_audio_reason: string;
  audio_id: string;
}

export interface InstagramMedia {
  id: string;
  url: string;
  quality: string;
  type: string;
  extension: string;
  mimeType?: string;
  codec?: string;
  bandwidth?: number;
  resolution?: string | null;
  frameRate?: string | null;
}

export interface VideoInfo {
  success: boolean;
  videoUrl?: string;
  title?: string;
  error?: string;
}


export interface InstagramUrlMatch {
  fullUrl: string;
  postId: string;
  isReel: boolean;
}

export interface FileCleanupOptions {
  maxAge?: number;
  pattern?: RegExp;
  dryRun?: boolean;
}

export interface HttpRequestConfig {
  timeout?: number;
  userAgent?: string;
  retries?: number;
  retryDelay?: number;
}

export interface ServiceConfig {
  tempDir: string;
  fileMaxAge: number;
  cleanupInterval: number;
}

// Error types
export class InstagramServiceError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly originalError?: Error
  ) {
    super(message);
    this.name = 'InstagramServiceError';
  }
}


export class BotServiceError extends Error {
  constructor(
    message: string,
    public readonly chatId?: number,
    public readonly originalError?: Error
  ) {
    super(message);
    this.name = 'BotServiceError';
  }
}

// Utility types
export type Awaitable<T> = T | Promise<T>;

export type ServiceStatus = 'stopped' | 'starting' | 'running' | 'stopping' | 'error';

export interface ServiceHealth {
  status: ServiceStatus;
  uptime: number;
  lastError?: string;
  stats?: Record<string, number>;
}
