import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { QRCodeSVG as QRCode } from 'qrcode.react';
import { useToast } from '@/components/ui/use-toast';

export default function QRConnect() {
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [uiStatus, setUiStatus] = useState('loading'); // loading, pending, success, error, conflict, stopped
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    const statusInterval = setInterval(async () => {
      try {
        const response = await fetch('/api/whatsapp/status');
        
        if (!response.ok) {
          const errorData = await response.json();
          const message = errorData.message || 'El servicio no está disponible en este momento.';
          setErrorMessage(message);
          setUiStatus('error');
          return; // Detiene la ejecución para este intervalo
        }
        
        setErrorMessage(null); // Limpia errores previos si la respuesta es exitosa
        const data = await response.json();

        switch (data.status) {
          case 'open':
            setUiStatus('success');
            setQrCode(null);
            clearInterval(statusInterval);
            localStorage.setItem("qrConnected", "true");
            toast({
              title: '¡Conectado!',
              description: 'Redirigiendo a tus chats...',
              className: 'bg-green-500 text-white',
            });
            setTimeout(() => navigate('/chats'), 2000);
            break;
            
          case 'conflict':
            setUiStatus('conflict');
            setQrCode(null);
            localStorage.removeItem("qrConnected");
            break;
          
          case 'stopped':
            setUiStatus('stopped');
            setQrCode(null);
            localStorage.removeItem("qrConnected");
            break;

          case 'connecting':
            setUiStatus('loading');
            setQrCode(null);
            break;

          default:
            if (data.qr) {
              setUiStatus('pending');
              setQrCode(data.qr);
            } else {
              setUiStatus('loading');
              setQrCode(null);
            }
        }
      } catch (error) {
        console.error("Error fetching status:", error);
        setErrorMessage('No se pudo conectar con el servidor. Revisa tu conexión de red.');
        setUiStatus('error');
      }
    }, 2000);

    return () => clearInterval(statusInterval);
  }, [navigate, toast]);

  const handleResetSession = async () => {
    setUiStatus('loading');
    setErrorMessage(null); // Limpia el mensaje de error al reiniciar
    localStorage.removeItem("qrConnected");
    try {
      const response = await fetch("/api/whatsapp/reinitialize", { method: "POST" });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Fallo al reinicializar');
      }
      toast({
        title: 'Reiniciando Sesión',
        description: 'Se está generando un nuevo código QR.',
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'No se pudo reiniciar la sesión.';
      console.error("Failed to reinitialize session:", errorMessage);
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      });
      setUiStatus('error');
      setErrorMessage(errorMessage);
    }
  };

  const renderContent = () => {
    switch (uiStatus) {
      case 'loading':
        return (
          <div className="flex flex-col items-center justify-center text-muted-foreground">
            <svg className="animate-spin h-8 w-8 mb-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span>Esperando respuesta del servidor...</span>
          </div>
        );
      case 'pending':
        return qrCode ? (
          <QRCode value={qrCode} size={256} level="H" includeMargin={true} className="transition-opacity duration-500 opacity-100" />
        ) : null;
      case 'success':
        return (
          <div className="flex flex-col items-center justify-center text-green-500">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <span className="mt-2 font-semibold">¡Conectado!</span>
          </div>
        );
      case 'conflict':
        return (
            <div className="flex flex-col items-center justify-center text-yellow-500">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <span className="mt-2 font-semibold">Conflicto de Sesión</span>
                <p className="text-xs mt-1">Hay otra sesión de WhatsApp Web activa.</p>
            </div>
        );
      case 'stopped':
        return (
          <div className="flex flex-col items-center justify-center text-muted-foreground">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
             </svg>
            <span className="mt-2 font-semibold">Sesión Desconectada</span>
             <p className="text-xs mt-1">Haz clic en reiniciar para obtener un nuevo QR.</p>
          </div>
        );
      case 'error':
        return (
            <div className="flex flex-col items-center justify-center text-destructive p-4">
               <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
               </svg>
              <span className="mt-2 font-semibold">Error del Servidor</span>
              <p className="text-xs mt-1 text-center max-w-xs">{errorMessage || 'Ocurrió un error inesperado.'}</p>
            </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-card p-8 rounded-2xl shadow-xl text-center">
        <h1 className="text-2xl font-bold text-foreground mb-2">Vincular con WhatsApp</h1>
        <p className="text-muted-foreground mb-6">
          {uiStatus === 'conflict' 
            ? 'Cierra la otra sesión activa y reinicia.' 
            : uiStatus === 'error' 
            ? 'Soluciona el problema del servidor o reinicia la sesión.'
            : 'Abre WhatsApp en tu teléfono y escanea el código QR.'}
        </p>

        <div className="relative w-64 h-64 mx-auto bg-secondary/30 rounded-lg flex items-center justify-center overflow-hidden">
          {renderContent()}
        </div>

        <div className="mt-6">
            <button onClick={handleResetSession} className="w-full px-4 py-2 bg-destructive text-destructive-foreground rounded-md hover:bg-destructive/90">
                Reiniciar Sesión
            </button>
            <p className="mt-2 text-xs text-muted-foreground">
                Si tienes problemas para conectar, reinicia la sesión.
            </p>
        </div>

      </div>
    </div>
  );
}
