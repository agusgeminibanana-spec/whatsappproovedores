
import { useState, useEffect } from 'react';
import QRCode from 'qrcode.react';
import { ChatList } from './ChatList'; // Assuming you have a ChatList component

const WhatsAppPage = () => {
  const [status, setStatus] = useState('connecting');
  const [qr, setQr] = useState(null);

  useEffect(() => {
    const checkStatus = async () => {
      try {
        const response = await fetch('/api/whatsapp/status');
        if (response.ok) {
          const { status: newStatus, qrCode } = await response.json();
          setStatus(newStatus);
          if (newStatus === 'qr') {
            setQr(qrCode);
          }
        } else {
          setStatus('disconnected');
        }
      } catch (error) {
        console.error('Error fetching WhatsApp status:', error);
        setStatus('disconnected');
      }
    };

    // Check status immediately and then every 3 seconds
    checkStatus();
    const interval = setInterval(checkStatus, 3000);

    return () => clearInterval(interval);
  }, []);

  const renderContent = () => {
    switch (status) {
      case 'connected':
        return <p>Already connected</p>
      case 'connecting':
        return (
          <div className="flex flex-col items-center justify-center">
            <p className="text-lg">Connecting to WhatsApp...</p>
            {/* You can add a spinner here */}
          </div>
        );
      case 'disconnected':
        return (
          <div className="flex flex-col items-center justify-center">
            <p className="text-lg text-red-500">
              Connection lost. Attempting to reconnect...
            </p>
          </div>
        );
      case 'qr':
        return (
          <div className="flex flex-col items-center justify-center">
            <h1 className="text-3xl font-bold mb-4">Scan to connect</h1>
            {qr ? <QRCode value={qr} size={256} /> : <p>Loading QR code...</p>}
            <p className="mt-4 text-center">
              Scan this QR code with your phone to connect to WhatsApp.
            </p>
          </div>
        );
      default:
        return (
          <div className="flex flex-col items-center justify-center">
            <p className="text-lg">Unknown status. Please wait.</p>
          </div>
        );
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900 p-4">
      {renderContent()}
    </div>
  );
};

export default WhatsAppPage;

