// src/types/web-nfc.d.ts

interface NDEFMessage {
  records: NDEFRecord[];
}

interface NDEFRecord {
  recordType: string;
  mediaType?: string;
  id?: string;
  data?: any;
  encoding?: string;
  lang?: string;
}

interface NDEFReader {
  scan(options?: { signal?: AbortSignal }): Promise<void>;
  write(
    message: string | NDEFMessage,
    options?: { overwrite?: boolean; signal?: AbortSignal }
  ): Promise<void>;
  makeReadOnly(): Promise<void>;
  addEventListener(type: string, listener: (event: any) => void): void;
  removeEventListener(type: string, listener: (event: any) => void): void;
}

interface NDEFReadingEvent extends Event {
  serialNumber: string;
  message: NDEFMessage;
}

interface Window {
  NDEFReader: {
    new (): NDEFReader;
  };
}

// Properly extend the Permissions API to include NFC
declare global {
  interface PermissionsAPI {
    query(permissionDesc: { name: 'nfc' }): Promise<PermissionStatus>;
    query(permissionDesc: PermissionDescriptor): Promise<PermissionStatus>;
  }
}

export {};