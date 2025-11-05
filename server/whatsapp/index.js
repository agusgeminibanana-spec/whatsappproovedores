
import { Boom } from '@hapi/boom';
import makeWASocket, { DisconnectReason, useMultiFileAuthState } from '@whiskeysockets/baileys';
import dotenv from 'dotenv';
import pino from 'pino';
import { handleMessage } from './services.js';

dotenv.config();

const logger = pino({ level: process.env.LOG_LEVEL || 'silent' });

let socket;
let connectionStatus = 'offline';

export async function connectToWhatsApp() {
  if (socket) {
    return socket;
  }

  const { state, saveCreds } = await useMultiFileAuthState('auth_info_baileys');

  socket = makeWASocket({
    auth: state,
    logger,
    printQRInTerminal: true,
  });

  socket.ev.on('connection.update', (update) => {
    const { connection, lastDisconnect } = update;
    if (connection === 'close') {
      const shouldReconnect = (lastDisconnect.error instanceof Boom) &&
        lastDisconnect.error.output.statusCode !== DisconnectReason.loggedOut;
      connectionStatus = `offline: ${lastDisconnect.error.message}`;
      if (shouldReconnect) {
        connectToWhatsApp();
      }
    } else if (connection === 'open') {
      connectionStatus = 'online';
    }
  });

  socket.ev.on('messages.upsert', async (m) => {
    const msg = m.messages[0];
    if (msg.key.remoteJid.endsWith('@s.whatsapp.net')) {
      await handleMessage(socket, msg);
    }
  });

  socket.ev.on('creds.update', saveCreds);

  return socket;
}

export function getSocket() {
  if (!socket) {
    throw new Error('WhatsApp socket not initialized');
  }
  return socket;
}

export function getConnectionStatus() {
  return connectionStatus;
}
