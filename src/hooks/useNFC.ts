// src/hooks/useNFC.ts
import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';

interface NFCCardData {
  serialNumber: string;
  timestamp: Date;
  records: Array<{
    type: string;
    data: any;
    mediaType?: string;
  }>;
}

interface NFCStats {
  totalWrites: number;
  totalScans: number;
  lastWrite: Date | null;
}

export const useNFC = () => {
  const { toast } = useToast();
  const [nfcSupported, setNfcSupported] = useState(false);
  const [nfcReading, setNfcReading] = useState(false);
  const [nfcWriting, setNfcWriting] = useState(false);
  const [nfcPermission, setNfcPermission] = useState<'granted' | 'denied' | 'prompt' | 'unsupported'>('unsupported');
  const [lastNfcScan, setLastNfcScan] = useState<NFCCardData | null>(null);
  const [nfcStats, setNfcStats] = useState<NFCStats>({
    totalWrites: 234,
    totalScans: 1563,
    lastWrite: new Date('2024-01-15')
  });

  useEffect(() => {
    checkNFCSupport();
  }, []);

  // src/hooks/useNFC.ts
// ... other code ...

const checkNFCSupport = async () => {
  if ('NDEFReader' in window) {
    setNfcSupported(true);
    
    try {
      // Type assertion for NFC permission
      const permission = await navigator.permissions.query({ 
        name: 'nfc' as PermissionName 
      });
      setNfcPermission(permission.state as 'granted' | 'denied' | 'prompt');
      
      permission.addEventListener('change', () => {
        setNfcPermission(permission.state as 'granted' | 'denied' | 'prompt');
      });
    } catch (error) {
      console.log('Permission query not supported');
      setNfcPermission('prompt');
    }
  } else {
    setNfcSupported(false);
    setNfcPermission('unsupported');
  }
};

  const handleNFCError = (error: any) => {
    let title = "NFC Error";
    let description = error.message;
    
    switch (error.name) {
      case "NotAllowedError":
        title = "Permission Denied";
        description = "Please allow NFC access to continue";
        break;
      case "NotSupportedError":
        title = "Not Supported";
        description = "This NFC tag is not compatible";
        break;
      case "NotReadableError":
        title = "Cannot Access NFC";
        description = "NFC is disabled or unavailable";
        break;
      case "InvalidStateError":
        title = "Operation In Progress";
        description = "Another NFC operation is already running";
        break;
      case "AbortError":
        title = "Operation Cancelled";
        description = "NFC operation was cancelled";
        break;
      case "NetworkError":
        title = "Connection Failed";
        description = "Card was removed too quickly";
        break;
    }
    
    toast({
      title,
      description,
      variant: "destructive"
    });
  };

  const getNFCUnsupportedMessage = () => {
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    const isAndroid = /Android/.test(navigator.userAgent);
    
    if (isIOS) {
      return "NFC writing is not available on iOS browsers. Your NFC tags will automatically open the link when tapped.";
    } else if (isAndroid) {
      return "Please use Chrome 89+, Edge 89+, or Opera to access NFC features.";
    } else {
      return "Web NFC is only supported on Android devices with compatible browsers.";
    }
  };

  const readNFCCard = async () => {
    if (!nfcSupported) {
      toast({
        title: "NFC not supported",
        description: getNFCUnsupportedMessage(),
        variant: "destructive"
      });
      return;
    }

    setNfcReading(true);
    
    try {
      const ndef = new (window as any).NDEFReader();
      
      toast({
        title: "Ready to scan",
        description: "Hold your NFC card near your device...",
        duration: 5000
      });

      await ndef.scan();
      
      ndef.addEventListener("reading", ({ message, serialNumber }: any) => {
        console.log(`NFC tag detected: ${serialNumber}`);
        
        const cardData: NFCCardData = {
          serialNumber,
          timestamp: new Date(),
          records: []
        };
        
        for (const record of message.records) {
          const decoder = new TextDecoder();
          let data;
          
          switch (record.recordType) {
            case "text":
              data = decoder.decode(record.data);
              cardData.records.push({ type: 'text', data });
              break;
            case "url":
              data = decoder.decode(record.data);
              cardData.records.push({ type: 'url', data });
              break;
            case "mime":
              if (record.mediaType === "application/json") {
                data = JSON.parse(decoder.decode(record.data));
                cardData.records.push({ type: 'json', data, mediaType: record.mediaType });
              } else if (record.mediaType === "text/vcard") {
                data = decoder.decode(record.data);
                cardData.records.push({ type: 'vcard', data, mediaType: record.mediaType });
              }
              break;
          }
        }
        
        setLastNfcScan(cardData);
        setNfcReading(false);
        
        toast({
          title: "✅ NFC Card Read Successfully!",
          description: `Serial: ${serialNumber.substring(0, 20)}...`,
        });
        
        setNfcStats(prev => ({
          ...prev,
          totalScans: prev.totalScans + 1
        }));
      });
      
      ndef.addEventListener("readingerror", () => {
        setNfcReading(false);
        toast({
          title: "Read error",
          description: "Could not read NFC card. Please try again.",
          variant: "destructive"
        });
      });
      
    } catch (error: any) {
      setNfcReading(false);
      handleNFCError(error);
    }
  };

  const writeNFCCard = async (profileUrl: string, format: 'url' | 'vcard' | 'json', profileData?: any) => {
    if (!nfcSupported) {
      toast({
        title: "NFC not supported",
        description: getNFCUnsupportedMessage(),
        variant: "destructive"
      });
      return;
    }

    setNfcWriting(true);
    
    try {
      const ndef = new (window as any).NDEFReader();
      let message: any = { records: [] };
      
      switch (format) {
        case 'url':
          message.records.push({
            recordType: "url",
            data: profileUrl
          });
          break;
          
        case 'vcard':
          const vcard = `BEGIN:VCARD
VERSION:3.0
FN:${profileData?.name || ''}
ORG:${profileData?.company || ''}
TITLE:${profileData?.title || ''}
TEL:${profileData?.phone || ''}
EMAIL:${profileData?.email || ''}
URL:${profileUrl}
END:VCARD`;
          message.records.push({
            recordType: "mime",
            mediaType: "text/vcard",
            data: vcard
          });
          break;
          
        case 'json':
          const jsonData = {
            version: "1.0",
            type: "synq-business-card",
            profile: profileData,
            timestamp: new Date().toISOString()
          };
          
          message.records.push(
            {
              recordType: "url",
              data: profileUrl
            },
            {
              recordType: "mime",
              mediaType: "application/json",
              data: JSON.stringify(jsonData)
            }
          );
          break;
      }
      
      toast({
        title: "Ready to write",
        description: "Hold your blank NFC card near your device...",
        duration: 5000
      });
      
      await ndef.write(message);
      
      setNfcWriting(false);
      
      toast({
        title: "✅ NFC Card Programmed!",
        description: `Your business card has been written successfully in ${format.toUpperCase()} format.`,
      });
      
      setNfcStats(prev => ({
        ...prev,
        totalWrites: prev.totalWrites + 1,
        lastWrite: new Date()
      }));
      
    } catch (error: any) {
      setNfcWriting(false);
      handleNFCError(error);
    }
  };

  const makeNFCReadOnly = async () => {
    try {
      const ndef = new (window as any).NDEFReader();
      await ndef.makeReadOnly();
      
      toast({
        title: "⚠️ Card Locked",
        description: "This NFC card is now read-only and cannot be modified.",
      });
    } catch (error: any) {
      handleNFCError(error);
    }
  };

  return {
    nfcSupported,
    nfcReading,
    nfcWriting,
    nfcPermission,
    lastNfcScan,
    nfcStats,
    readNFCCard,
    writeNFCCard,
    makeNFCReadOnly,
    getNFCUnsupportedMessage
  };
};