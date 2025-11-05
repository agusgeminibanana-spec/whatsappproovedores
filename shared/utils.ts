export function getMessageContent(message: any): string {
  if (!message) return '';
  if (typeof message.conversation === 'string') return message.conversation;
  if (typeof message.extendedTextMessage?.text === 'string') return message.extendedTextMessage.text;
  if (message.imageMessage) return '📷 Imagen';
  if (message.videoMessage) return '🎥 Video';
  if (message.stickerMessage) return 'Sticker';
  if (message.audioMessage) return '🎤 Audio';
  if (message.documentMessage) return '📄 Documento';
  return 'Nuevo mensaje';
}