import { vi } from 'vitest';

export const mockDownloadFile = vi.fn();
export const mockOpenFileDialog = vi.fn();
export const mockHandleFileChange = vi.fn();
export const mockBatchSetSearchParams = vi.fn();

export const resetSharedMocks = () => {
  mockDownloadFile.mockClear();
  mockOpenFileDialog.mockClear();
  mockHandleFileChange.mockClear();
  mockBatchSetSearchParams.mockClear();
};
