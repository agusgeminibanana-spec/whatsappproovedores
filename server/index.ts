
import "dotenv/config";
import express from "express";
import cors from "cors";
import admin, { ServiceAccount } from "firebase-admin";
import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

import { handleDemo } from "./routes/demo";
import { connectToWhatsApp, getStatus, reinitialize, logout, getSocket } from './whatsapp/client.js';
import { getFormattedChats } from "./whatsapp/services.js";

let firestore: admin.firestore.Firestore;

try {
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  const serviceAccountPath = path.resolve(__dirname, './firebase-service-account.json');
  const serviceAccountJson = JSON.parse(fs.readFileSync(serviceAccountPath, 'utf8'));

  // Correctly map snake_case to camelCase for the ServiceAccount type
  const serviceAccount: ServiceAccount = {
    projectId: serviceAccountJson.project_id,
    privateKey: serviceAccountJson.private_key,
    clientEmail: serviceAccountJson.client_email,
  };

  if (admin.apps.length === 0) {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      databaseURL: `https://${serviceAccount.projectId}.firebaseio.com`
    });
    console.log('Firebase Admin SDK ha inicializado correctamente.');
  }

  firestore = admin.firestore();
  firestore.settings({ ignoreUndefinedProperties: true });

} catch (error) {
  console.error('Error al inicializar Firebase. La funcionalidad dependiente no estará disponible:', error.message);
}

export { firestore };

export function createServer() {
  const app = express();

  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  app.get("/api/demo", handleDemo);

  app.get('/api/whatsapp/status', (req, res) => {
    if (firestore) {
      const status = getStatus();
      return res.json(status);
    }
    res.status(503).json({ message: "El servicio de WhatsApp no está disponible debido a un problema de configuración del servidor." });
  });

  app.post('/api/whatsapp/send', async (req, res) => {
    const { number, message } = req.body;
    if (!number || !message) {
      return res.status(400).json({ message: 'El número y el mensaje son obligatorios' });
    }

    const socket = getSocket();
    if (!socket) {
        return res.status(503).json({ message: "No se puede enviar el mensaje: el servicio de WhatsApp no está conectado." });
    }

    try {
      const jid = `${number}@s.whatsapp.net`;
      await socket.sendMessage(jid, { text: message });
      res.json({ message: 'Mensaje enviado correctamente' });
    } catch (error) {
      console.error("Fallo al enviar el mensaje:", error);
      res.status(500).json({ message: 'Fallo al enviar el mensaje', error: error.message });
    }
  });

  app.post('/api/whatsapp/reinitialize', async (req, res) => {
    console.log('Reinitialization triggered via API.');
    if (!firestore) {
      return res.status(503).json({ message: "Cannot reinitialize: Firestore service is not available." });
    }
    try {
      await reinitialize(firestore);
      res.status(200).json({ message: 'WhatsApp connection has been reinitialized.' });
    } catch (error) {
      console.error('CRITICAL: Failed to reinitialize WhatsApp connection.', error);
      res.status(500).json({ message: 'Fallo al reinicializar.', error: error.message });
    }
  });

  app.get('/api/whatsapp/chats', async (req, res) => {
    if (!firestore) {
        return res.status(503).json({ error: "No se pueden obtener los chats: el servicio de base de datos no está disponible." });
    }
    try {
      const chats = await getFormattedChats(firestore);
      res.json(chats);
    } catch (error) {
      console.error("Error al obtener chats para la API:", error);
      res.status(500).json({ error: "Fallo al obtener los chats." });
    }
  });

  app.post('/api/whatsapp/logout', async (req, res) => {
      console.log('Logout triggered via API. Deleting session...');
      if (!firestore) {
        return res.status(503).json({ message: "No se puede cerrar sesión: el servicio de WhatsApp no está disponible." });
      }
      try {
        await logout(firestore);
        res.status(200).json({ message: 'Cierre de sesión exitoso.' });
      } catch (error) {
        console.error("Error durante el cierre de sesión:", error);
        res.status(500).json({ message: 'Fallo al cerrar sesión.' });
      }
  });

  if (firestore && process.env.NODE_ENV !== 'test') {
      connectToWhatsApp(firestore);
  }

  return app;
}
