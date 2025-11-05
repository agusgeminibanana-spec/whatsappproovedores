/**
 * Archivo: server/whatsapp/connection.js
 *
 * Descripción:
 *   Gestión de la conexión a WhatsApp usando Baileys, con una lógica final
 *   para detener el bucle de reconexión y dar control al frontend.
 */
import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import pino from 'pino';
import { Boom } from '@hapi/boom';
import makeWASocket, {
  useMultiFileAuthState,
  DisconnectReason
} from '@whiskeysockets/baileys';

const __dirname = path.dirname(new URL(import.meta.url).pathname);

export let sock = null;
let lastKnownQR = null;
let connectionState = 'closed';
let isInitializing = false;

const sessionName = process.env.WHATSAPP_SESSION || 'fusion-app';
const authFolder = path.join(__dirname, '../../auth', sessionName);

export async function initializeWhatsApp() {
  if (isInitializing) return;
  isInitializing = true;
  connectionState = 'connecting';
  lastKnownQR = null;

  try {
    const { state, saveCreds } = await useMultiFileAuthState(authFolder);
    sock = makeWASocket({ auth: state, logger: pino({ level: 'info' }), printQRInTerminal: false });

    sock.ev.on('connection.update', (update) => {
      const { connection, lastDisconnect, qr } = update;

      if (qr) {
        // --- NUESTRO ESPÍA ---
        console.log('<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<');
        console.log('>>>>>> CÓDIGO QR RECIBIDO DE BAILEYS <<<<<<');
        console.log('<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<');
        lastKnownQR = qr;
      }
      
      if (connection) {
        connectionState = connection;
      }

      if (connection === 'close') {
        const statusCode = lastDisconnect?.error instanceof Boom ? lastDisconnect.error.output.statusCode : 0;
        sock = null;
        
        if (statusCode === DisconnectReason.connectionReplaced) {
          console.log('[FATAL] Conflicto de Sesión: La conexión fue reemplazada.');
          connectionState = 'conflict';
        } else if (statusCode === DisconnectReason.loggedOut) {
          console.log('[FATAL] Sesión Removida: El dispositivo fue desconectado desde el teléfono.');
          connectionState = 'stopped';
          if (fs.existsSync(authFolder)) {
            fs.rmSync(authFolder, { recursive: true, force: true });
          }
        } else {
          console.error(`[WARN] Conexión cerrada inesperadamente (Código: ${statusCode}).`);
          connectionState = 'stopped';
        }

      } else if (connection === 'open') {
        lastKnownQR = null;
        console.log(`\n[OK] Sesión WhatsApp "${sessionName}" conectada con éxito.`);
      }
    });

    sock.ev.on('creds.update', saveCreds);

  } catch (error) {
    console.error(`[FATAL] Error irrecuperable en WhatsApp:`, error);
  } finally {
    isInitializing = false;
  }
}

export function getStatus() {
  return { status: connectionState, qr: lastKnownQR };
}

export async function closeWhatsAppSession() {
  console.log('[INFO] Solicitud para cerrar la sesión.');
  if (sock) {
    await sock.logout();
  } else {
    if (fs.existsSync(authFolder)) {
      fs.rmSync(authFolder, { recursive: true, force: true });
    }
    initializeWhatsApp();
  }
}

export async function shutdownWhatsApp() {
    if (sock) {
        console.log('[INFO] Apagado limpio: Desconectando WhatsApp...');
        await sock.logout();
    }
}
