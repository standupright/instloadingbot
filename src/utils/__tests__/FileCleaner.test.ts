import { FileCleaner } from '../FileCleaner';
import fs from 'fs/promises';

// Mock fs
jest.mock('fs/promises');
const mockedFs = fs as jest.Mocked<typeof fs>;

describe('FileCleaner', () => {
  let fileCleaner: FileCleaner;
  const mockTempDir = './temp-test';

  beforeEach(() => {
    process.env.TEMP_DIR = mockTempDir;
    process.env.CLEANUP_INTERVAL = '1000'; // 1 second
    fileCleaner = new FileCleaner();
    jest.clearAllMocks();
  });

  afterEach(() => {
    delete process.env.TEMP_DIR;
    delete process.env.CLEANUP_INTERVAL;
  });

  describe('cleanupOldFiles', () => {
    it('should clean up old files', async () => {
      const now = Date.now();
      const oldTime = new Date(now - 2000); // 2 seconds ago
      const newTime = new Date(now - 500); // 0.5 seconds ago

      mockedFs.readdir.mockResolvedValueOnce(['old-file.mp4', 'new-file.mp4'] as any);
      mockedFs.stat
        .mockResolvedValueOnce({ isFile: () => true, mtime: oldTime } as any)
        .mockResolvedValueOnce({ isFile: () => true, mtime: newTime } as any);
      mockedFs.unlink.mockResolvedValueOnce(undefined);

      const result = await fileCleaner.cleanupOldFiles();

      expect(result).toBe(1);
      expect(mockedFs.unlink).toHaveBeenCalledWith(expect.stringContaining('old-file.mp4'));
    });

    it('should handle errors gracefully', async () => {
      mockedFs.readdir.mockRejectedValueOnce(new Error('Directory not found'));

      const result = await fileCleaner.cleanupOldFiles();

      expect(result).toBe(0);
    });

    it('should handle file access errors', async () => {
      const now = Date.now();
      const oldTime = new Date(now - 2000);

      mockedFs.readdir.mockResolvedValueOnce(['file1.mp4', 'file2.mp4'] as any);
      mockedFs.stat
        .mockResolvedValueOnce({ isFile: () => true, mtime: oldTime } as any)
        .mockRejectedValueOnce(new Error('Access denied'));
      mockedFs.unlink.mockResolvedValueOnce(undefined);

      const result = await fileCleaner.cleanupOldFiles();

      expect(result).toBe(1);
    });
  });

  describe('getTempFilesCount', () => {
    it('should return correct file count', async () => {
      mockedFs.readdir.mockResolvedValueOnce(['file1.mp4', 'file2.mp4', 'file3.mp4'] as any);
      mockedFs.stat
        .mockResolvedValueOnce({ isFile: () => true } as any)
        .mockResolvedValueOnce({ isFile: () => true } as any)
        .mockResolvedValueOnce({ isFile: () => true } as any);

      const result = await fileCleaner.getTempFilesCount();

      expect(result).toBe(3);
    });

    it('should return 0 on error', async () => {
      mockedFs.readdir.mockRejectedValueOnce(new Error('Directory not found'));

      const result = await fileCleaner.getTempFilesCount();

      expect(result).toBe(0);
    });
  });

  describe('cleanupAllFiles', () => {
    it('should clean up all files', async () => {
      const now = Date.now();
      const time = new Date(now);

      mockedFs.readdir.mockResolvedValueOnce(['file1.mp4', 'file2.mp4'] as any);
      mockedFs.stat
        .mockResolvedValueOnce({ isFile: () => true, mtime: time } as any)
        .mockResolvedValueOnce({ isFile: () => true, mtime: time } as any);
      mockedFs.unlink
        .mockResolvedValueOnce(undefined)
        .mockResolvedValueOnce(undefined);

      const result = await fileCleaner.cleanupAllFiles();

      expect(result).toBe(2);
      expect(mockedFs.unlink).toHaveBeenCalledTimes(2);
    });

    it('should handle file deletion errors', async () => {
      const now = Date.now();
      const time = new Date(now);

      mockedFs.readdir.mockResolvedValueOnce(['file1.mp4', 'file2.mp4'] as any);
      mockedFs.stat
        .mockResolvedValueOnce({ isFile: () => true, mtime: time } as any)
        .mockResolvedValueOnce({ isFile: () => true, mtime: time } as any);
      mockedFs.unlink
        .mockResolvedValueOnce(undefined)
        .mockRejectedValueOnce(new Error('File locked'));

      const result = await fileCleaner.cleanupAllFiles();

      expect(result).toBe(1); // Only successful deletions count
    });
  });

  describe('getTempDirSize', () => {
    it('should return 0 on error', async () => {
      mockedFs.readdir.mockRejectedValueOnce(new Error('Directory not found'));

      const result = await fileCleaner.getTempDirSize();

      expect(result).toBe(0);
    });
  });
});
