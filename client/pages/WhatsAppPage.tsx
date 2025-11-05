
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from '@/hooks/use-toast';

const WhatsAppPage = () => {
  const [status, setStatus] = useState('offline');
  const [number, setNumber] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const response = await fetch('/api/whatsapp/status');
        const data = await response.json();
        setStatus(data.status);
      } catch (error) {
        console.error('Failed to fetch status', error);
      }
    };

    const interval = setInterval(fetchStatus, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleConnect = async () => {
    try {
      await fetch('/api/whatsapp/connect', { method: 'POST' });
      toast({ title: 'Connecting to WhatsApp...' });
    } catch (error) {
      toast({ title: 'Failed to connect', variant: 'destructive' });
    }
  };

  const handleSendMessage = async () => {
    try {
      await fetch('/api/whatsapp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ number, message }),
      });
      toast({ title: 'Message sent successfully' });
    } catch (error) {
      toast({ title: 'Failed to send message', variant: 'destructive' });
    }
  };

  return (
    <div className="container mx-auto p-4">
      <Card className="max-w-md mx-auto">
        <CardHeader>
          <CardTitle>WhatsApp Integration</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p>Status: {status}</p>
          <Button onClick={handleConnect}>Connect to WhatsApp</Button>
          <div className="space-y-2">
            <Input
              placeholder="Recipient Number"
              value={number}
              onChange={(e) => setNumber(e.target.value)}
            />
            <Input
              placeholder="Message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
            <Button onClick={handleSendMessage}>Send Message</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default WhatsAppPage;
