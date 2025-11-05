// vite.config.ts
import { defineConfig } from "file:///home/user/whatsappproviders/node_modules/.pnpm/vite@5.4.21_@types+node@20.19.24_lightningcss@1.30.2_terser@5.44.0/node_modules/vite/dist/node/index.js";
import react from "file:///home/user/whatsappproviders/node_modules/.pnpm/@vitejs+plugin-react-swc@3.11.0_vite@5.4.21_@types+node@20.19.24_lightningcss@1.30.2_terser@5.44.0_/node_modules/@vitejs/plugin-react-swc/index.js";
import path2 from "path";
import { VitePWA } from "file:///home/user/whatsappproviders/node_modules/.pnpm/vite-plugin-pwa@0.20.5_vite@5.4.21_@types+node@20.19.24_lightningcss@1.30.2_terser@5.44_3f4226254dbee1025ba9b17365fe1a89/node_modules/vite-plugin-pwa/dist/index.js";

// server/index.ts
import "file:///home/user/whatsappproviders/node_modules/.pnpm/dotenv@16.6.1/node_modules/dotenv/config.js";
import express from "file:///home/user/whatsappproviders/node_modules/.pnpm/express@4.21.2/node_modules/express/index.js";
import cors from "file:///home/user/whatsappproviders/node_modules/.pnpm/cors@2.8.5/node_modules/cors/lib/index.js";

// server/routes/demo.ts
var handleDemo = (req, res) => {
  const response = {
    message: "Hello from Express server"
  };
  res.status(200).json(response);
};

// server/whatsapp/connection.js
import "file:///home/user/whatsappproviders/node_modules/.pnpm/dotenv@16.6.1/node_modules/dotenv/config.js";
import fs from "fs";
import path from "path";
import pino from "file:///home/user/whatsappproviders/node_modules/.pnpm/pino@9.14.0/node_modules/pino/pino.js";
import { Boom } from "file:///home/user/whatsappproviders/node_modules/.pnpm/@hapi+boom@10.0.1/node_modules/@hapi/boom/lib/index.js";
import makeWASocket, {
  useMultiFileAuthState,
  DisconnectReason
} from "file:///home/user/whatsappproviders/node_modules/.pnpm/@whiskeysockets+baileys@7.0.0-rc.6_audio-decode@2.2.3_sharp@0.34.4/node_modules/@whiskeysockets/baileys/lib/index.js";
var __vite_injected_original_import_meta_url = "file:///home/user/whatsappproviders/server/whatsapp/connection.js";
var __dirname2 = path.dirname(new URL(__vite_injected_original_import_meta_url).pathname);
var sock = null;
var lastKnownQR = null;
var connectionState = "closed";
var isInitializing = false;
var sessionName = process.env.WHATSAPP_SESSION || "fusion-app";
var authFolder = path.join(__dirname2, "../../auth", sessionName);
async function initializeWhatsApp() {
  if (isInitializing) return;
  isInitializing = true;
  connectionState = "connecting";
  lastKnownQR = null;
  try {
    const { state, saveCreds } = await useMultiFileAuthState(authFolder);
    sock = makeWASocket({ auth: state, logger: pino({ level: "info" }), printQRInTerminal: false });
    sock.ev.on("connection.update", (update) => {
      const { connection, lastDisconnect, qr } = update;
      if (qr) {
        console.log("<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<");
        console.log(">>>>>> C\xD3DIGO QR RECIBIDO DE BAILEYS <<<<<<");
        console.log("<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<");
        lastKnownQR = qr;
      }
      if (connection) {
        connectionState = connection;
      }
      if (connection === "close") {
        const statusCode = lastDisconnect?.error instanceof Boom ? lastDisconnect.error.output.statusCode : 0;
        sock = null;
        if (statusCode === DisconnectReason.connectionReplaced) {
          console.log("[FATAL] Conflicto de Sesi\xF3n: La conexi\xF3n fue reemplazada.");
          connectionState = "conflict";
        } else if (statusCode === DisconnectReason.loggedOut) {
          console.log("[FATAL] Sesi\xF3n Removida: El dispositivo fue desconectado desde el tel\xE9fono.");
          connectionState = "stopped";
          if (fs.existsSync(authFolder)) {
            fs.rmSync(authFolder, { recursive: true, force: true });
          }
        } else {
          console.error(`[WARN] Conexi\xF3n cerrada inesperadamente (C\xF3digo: ${statusCode}).`);
          connectionState = "stopped";
        }
      } else if (connection === "open") {
        lastKnownQR = null;
        console.log(`
[OK] Sesi\xF3n WhatsApp "${sessionName}" conectada con \xE9xito.`);
      }
    });
    sock.ev.on("creds.update", saveCreds);
  } catch (error) {
    console.error(`[FATAL] Error irrecuperable en WhatsApp:`, error);
  } finally {
    isInitializing = false;
  }
}
function getStatus() {
  return { status: connectionState, qr: lastKnownQR };
}
async function closeWhatsAppSession() {
  console.log("[INFO] Solicitud para cerrar la sesi\xF3n.");
  if (sock) {
    await sock.logout();
  } else {
    if (fs.existsSync(authFolder)) {
      fs.rmSync(authFolder, { recursive: true, force: true });
    }
    initializeWhatsApp();
  }
}
async function shutdownWhatsApp() {
  if (sock) {
    console.log("[INFO] Apagado limpio: Desconectando WhatsApp...");
    await sock.logout();
  }
}

// server/whatsapp/routes.js
import { Router } from "file:///home/user/whatsappproviders/node_modules/.pnpm/express@4.21.2/node_modules/express/index.js";

// server/whatsapp/services.js
import fs2 from "fs";
var sendTextMessage = async (to, text) => {
  await sock.sendMessage(to, { text });
};
var sendImageMessage = async (to, imagePath, caption) => {
  const image = fs2.readFileSync(imagePath);
  await sock.sendMessage(to, { image, caption });
};
var replyWithQuote = async (to, text, quotedMessage) => {
  await sock.sendMessage(to, { text }, { quoted: quotedMessage });
};
var sendMentions = async (to, text, mentions) => {
  await sock.sendMessage(to, { text, mentions });
};
var createGroup = async (groupName, participants) => {
  const group = await sock.groupCreate(groupName, participants);
  return group;
};
var updateGroupSubject = async (groupId, newSubject) => {
  await sock.groupUpdateSubject(groupId, newSubject);
};
var subscribeToPresence = async (contactId) => {
  await sock.presenceSubscribe(contactId);
};
var sendComposingPresence = async (chatId) => {
  await sock.sendPresenceUpdate("composing", chatId);
};
var sendPausedPresence = async (chatId) => {
  await sock.sendPresenceUpdate("paused", chatId);
};
var blockContact = async (contactId) => {
  await sock.updateBlockStatus(contactId, "block");
};
var unblockContact = async (contactId) => {
  await sock.updateBlockStatus(contactId, "unblock");
};
var archiveChat = async (chatId) => {
  await sock.chatModify({ archive: true }, chatId);
};
var unarchiveChat = async (chatId) => {
  await sock.chatModify({ archive: false }, chatId);
};
var deleteMessage = async (chatId, messageId) => {
  await sock.sendMessage(chatId, {
    delete: {
      id: messageId,
      fromMe: true
      // Asume que el mensaje a borrar fue enviado por el bot
    }
  });
};

// server/whatsapp/routes.js
var router = Router();
router.get("/status", (req, res) => {
  const status = getStatus();
  res.status(200).json(status);
});
router.post("/logout", async (req, res) => {
  try {
    await closeWhatsAppSession();
    res.status(200).json({ message: "Session reset successfully" });
  } catch (error) {
    console.error("Error resetting session:", error);
    res.status(500).json({ error: "Failed to reset session" });
  }
});
router.post("/send-text", async (req, res) => {
  const { to, text } = req.body;
  try {
    await sendTextMessage(to, text);
    res.status(200).json({ message: "Text message sent successfully" });
  } catch (error) {
    console.error("Error sending text message:", error);
    res.status(500).json({ error: "Failed to send text message" });
  }
});
router.post("/send-image", async (req, res) => {
  const { to, imagePath, caption } = req.body;
  try {
    await sendImageMessage(to, imagePath, caption);
    res.status(200).json({ message: "Image message sent successfully" });
  } catch (error) {
    console.error("Error sending image message:", error);
    res.status(500).json({ error: "Failed to send image message" });
  }
});
router.post("/reply-with-quote", async (req, res) => {
  const { to, text, quotedMessage } = req.body;
  try {
    await replyWithQuote(to, text, quotedMessage);
    res.status(200).json({ message: "Replied with quote successfully" });
  } catch (error) {
    console.error("Error replying with quote:", error);
    res.status(500).json({ error: "Failed to reply with quote" });
  }
});
router.post("/send-mentions", async (req, res) => {
  const { to, text, mentions } = req.body;
  try {
    await sendMentions(to, text, mentions);
    res.status(200).json({ message: "Sent mentions successfully" });
  } catch (error) {
    console.error("Error sending mentions:", error);
    res.status(500).json({ error: "Failed to send mentions" });
  }
});
router.post("/create-group", async (req, res) => {
  const { groupName, participants } = req.body;
  try {
    const group = await createGroup(groupName, participants);
    res.status(200).json({ message: "Group created successfully", groupId: group.id });
  } catch (error) {
    console.error("Error creating group:", error);
    res.status(500).json({ error: "Failed to create group" });
  }
});
router.post("/update-group-subject", async (req, res) => {
  const { groupId, newSubject } = req.body;
  try {
    await updateGroupSubject(groupId, newSubject);
    res.status(200).json({ message: "Group subject updated successfully" });
  } catch (error) {
    console.error("Error updating group subject:", error);
    res.status(500).json({ error: "Failed to update group subject" });
  }
});
router.post("/subscribe-to-presence", async (req, res) => {
  const { contactId } = req.body;
  try {
    await subscribeToPresence(contactId);
    res.status(200).json({ message: "Subscribed to presence successfully" });
  } catch (error) {
    console.error("Error subscribing to presence:", error);
    res.status(500).json({ error: "Failed to subscribe to presence" });
  }
});
router.post("/send-composing", async (req, res) => {
  const { chatId } = req.body;
  try {
    await sendComposingPresence(chatId);
    res.status(200).json({ message: "Sent composing presence successfully" });
  } catch (error) {
    console.error("Error sending composing presence:", error);
    res.status(500).json({ error: "Failed to send composing presence" });
  }
});
router.post("/send-paused", async (req, res) => {
  const { chatId } = req.body;
  try {
    await sendPausedPresence(chatId);
    res.status(200).json({ message: "Sent paused presence successfully" });
  } catch (error) {
    console.error("Error sending paused presence:", error);
    res.status(500).json({ error: "Failed to send paused presence" });
  }
});
router.post("/block-contact", async (req, res) => {
  const { contactId } = req.body;
  try {
    await blockContact(contactId);
    res.status(200).json({ message: "Contact blocked successfully" });
  } catch (error) {
    console.error("Error blocking contact:", error);
    res.status(500).json({ error: "Failed to block contact" });
  }
});
router.post("/unblock-contact", async (req, res) => {
  const { contactId } = req.body;
  try {
    await unblockContact(contactId);
    res.status(200).json({ message: "Contact unblocked successfully" });
  } catch (error) {
    console.error("Error unblocking contact:", error);
    res.status(500).json({ error: "Failed to unblock contact" });
  }
});
router.post("/archive-chat", async (req, res) => {
  const { chatId } = req.body;
  try {
    await archiveChat(chatId);
    res.status(200).json({ message: "Chat archived successfully" });
  } catch (error) {
    console.error("Error archiving chat:", error);
    res.status(500).json({ error: "Failed to archive chat" });
  }
});
router.post("/unarchive-chat", async (req, res) => {
  const { chatId } = req.body;
  try {
    await unarchiveChat(chatId);
    res.status(200).json({ message: "Chat unarchived successfully" });
  } catch (error) {
    console.error("Error unarchiving chat:", error);
    res.status(500).json({ error: "Failed to unarchive chat" });
  }
});
router.post("/delete-message", async (req, res) => {
  const { chatId, messageId } = req.body;
  try {
    await deleteMessage(chatId, messageId);
    res.status(200).json({ message: "Message deleted successfully" });
  } catch (error) {
    console.error("Error deleting message:", error);
    res.status(500).json({ error: "Failed to delete message" });
  }
});
var routes_default = router;

// server/index.ts
function createServer() {
  const app = express();
  console.log("[INFO] Initializing WhatsApp connection...");
  initializeWhatsApp().catch((err) => {
    console.error("[FATAL] Could not initialize WhatsApp connection:", err);
  });
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });
  app.get("/api/demo", handleDemo);
  app.use("/api/whatsapp", routes_default);
  const cleanup = async () => {
    console.log("[INFO] Servidor apag\xE1ndose. Realizando limpieza...");
    await shutdownWhatsApp();
    process.exit(0);
  };
  process.on("SIGINT", cleanup);
  process.on("SIGTERM", cleanup);
  return app;
}

// vite.config.ts
var __vite_injected_original_dirname = "/home/user/whatsappproviders";
var expressPlugin = (expressApp2) => ({
  name: "express-plugin",
  configureServer(server) {
    server.middlewares.use(expressApp2);
  }
});
var expressApp = createServer();
var vite_config_default = defineConfig({
  server: {
    // Puerto unificado para el frontend y el backend
    port: 8080
  },
  build: {
    outDir: "dist/spa"
  },
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      manifest: {
        name: "My Awesome App",
        short_name: "MyApp",
        description: "My Awesome App description",
        theme_color: "#ffffff",
        icons: [
          {
            src: "pwa-192x192.png",
            sizes: "192x192",
            type: "image/png"
          },
          {
            src: "pwa-512x512.png",
            sizes: "512x512",
            type: "image/png"
          }
        ]
      }
    }),
    expressPlugin(expressApp)
  ],
  resolve: {
    alias: {
      "@": path2.resolve(__vite_injected_original_dirname, "./client"),
      "@shared": path2.resolve(__vite_injected_original_dirname, "./shared")
    }
  }
});
export {
  vite_config_default as default
};
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcudHMiLCAic2VydmVyL2luZGV4LnRzIiwgInNlcnZlci9yb3V0ZXMvZGVtby50cyIsICJzZXJ2ZXIvd2hhdHNhcHAvY29ubmVjdGlvbi5qcyIsICJzZXJ2ZXIvd2hhdHNhcHAvcm91dGVzLmpzIiwgInNlcnZlci93aGF0c2FwcC9zZXJ2aWNlcy5qcyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiY29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2Rpcm5hbWUgPSBcIi9ob21lL3VzZXIvd2hhdHNhcHBwcm92aWRlcnNcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZmlsZW5hbWUgPSBcIi9ob21lL3VzZXIvd2hhdHNhcHBwcm92aWRlcnMvdml0ZS5jb25maWcudHNcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfaW1wb3J0X21ldGFfdXJsID0gXCJmaWxlOi8vL2hvbWUvdXNlci93aGF0c2FwcHByb3ZpZGVycy92aXRlLmNvbmZpZy50c1wiO2ltcG9ydCB7IGRlZmluZUNvbmZpZyB9IGZyb20gXCJ2aXRlXCI7XG5pbXBvcnQgcmVhY3QgZnJvbSBcIkB2aXRlanMvcGx1Z2luLXJlYWN0LXN3Y1wiO1xuaW1wb3J0IHBhdGggZnJvbSBcInBhdGhcIjtcbmltcG9ydCB7IFZpdGVQV0EgfSBmcm9tICd2aXRlLXBsdWdpbi1wd2EnO1xuaW1wb3J0IHsgRXhwcmVzcyB9IGZyb20gJ2V4cHJlc3MnO1xuXG4vLyBQbHVnaW4gcGFyYSBpbnRlZ3JhciBlbCBzZXJ2aWRvciBkZSBFeHByZXNzIGNvbiBWaXRlXG5jb25zdCBleHByZXNzUGx1Z2luID0gKGV4cHJlc3NBcHA6IEV4cHJlc3MpID0+ICh7XG4gIG5hbWU6ICdleHByZXNzLXBsdWdpbicsXG4gIGNvbmZpZ3VyZVNlcnZlcihzZXJ2ZXIpIHtcbiAgICBzZXJ2ZXIubWlkZGxld2FyZXMudXNlKGV4cHJlc3NBcHApO1xuICB9LFxufSk7XG5cbi8vIEltcG9ydGFyIGxhIGFwcCBkZSBFeHByZXNzXG5pbXBvcnQgeyBjcmVhdGVTZXJ2ZXIgfSBmcm9tICcuL3NlcnZlcic7XG5cbmNvbnN0IGV4cHJlc3NBcHAgPSBjcmVhdGVTZXJ2ZXIoKTtcblxuXG5leHBvcnQgZGVmYXVsdCBkZWZpbmVDb25maWcoe1xuICBzZXJ2ZXI6IHtcbiAgICAvLyBQdWVydG8gdW5pZmljYWRvIHBhcmEgZWwgZnJvbnRlbmQgeSBlbCBiYWNrZW5kXG4gICAgcG9ydDogODA4MCxcbiAgfSxcbiAgYnVpbGQ6IHtcbiAgICBvdXREaXI6IFwiZGlzdC9zcGFcIixcbiAgfSxcbiAgcGx1Z2luczogW1xuICAgIHJlYWN0KCksXG4gICAgVml0ZVBXQSh7XG4gICAgICByZWdpc3RlclR5cGU6ICdhdXRvVXBkYXRlJyxcbiAgICAgIG1hbmlmZXN0OiB7XG4gICAgICAgIG5hbWU6ICdNeSBBd2Vzb21lIEFwcCcsXG4gICAgICAgIHNob3J0X25hbWU6ICdNeUFwcCcsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnTXkgQXdlc29tZSBBcHAgZGVzY3JpcHRpb24nLFxuICAgICAgICB0aGVtZV9jb2xvcjogJyNmZmZmZmYnLFxuICAgICAgICBpY29uczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIHNyYzogJ3B3YS0xOTJ4MTkyLnBuZycsXG4gICAgICAgICAgICBzaXplczogJzE5MngxOTInLFxuICAgICAgICAgICAgdHlwZTogJ2ltYWdlL3BuZydcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIHNyYzogJ3B3YS01MTJ4NTEyLnBuZycsXG4gICAgICAgICAgICBzaXplczogJzUxMng1MTInLFxuICAgICAgICAgICAgdHlwZTogJ2ltYWdlL3BuZydcbiAgICAgICAgICB9XG4gICAgICAgIF1cbiAgICAgIH1cbiAgICB9KSxcbiAgICBleHByZXNzUGx1Z2luKGV4cHJlc3NBcHApLFxuICBdLFxuICByZXNvbHZlOiB7XG4gICAgYWxpYXM6IHtcbiAgICAgIFwiQFwiOiBwYXRoLnJlc29sdmUoX19kaXJuYW1lLCBcIi4vY2xpZW50XCIpLFxuICAgICAgXCJAc2hhcmVkXCI6IHBhdGgucmVzb2x2ZShfX2Rpcm5hbWUsIFwiLi9zaGFyZWRcIiksXG4gICAgfSxcbiAgfSxcbn0pO1xuIiwgImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCIvaG9tZS91c2VyL3doYXRzYXBwcHJvdmlkZXJzL3NlcnZlclwiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9maWxlbmFtZSA9IFwiL2hvbWUvdXNlci93aGF0c2FwcHByb3ZpZGVycy9zZXJ2ZXIvaW5kZXgudHNcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfaW1wb3J0X21ldGFfdXJsID0gXCJmaWxlOi8vL2hvbWUvdXNlci93aGF0c2FwcHByb3ZpZGVycy9zZXJ2ZXIvaW5kZXgudHNcIjtpbXBvcnQgXCJkb3RlbnYvY29uZmlnXCI7XG5pbXBvcnQgZXhwcmVzcyBmcm9tIFwiZXhwcmVzc1wiO1xuaW1wb3J0IGNvcnMgZnJvbSBcImNvcnNcIjtcbmltcG9ydCB7IGhhbmRsZURlbW8gfSBmcm9tIFwiLi9yb3V0ZXMvZGVtb1wiO1xuaW1wb3J0IHsgaW5pdGlhbGl6ZVdoYXRzQXBwLCBzaHV0ZG93bldoYXRzQXBwIH0gZnJvbSAnLi93aGF0c2FwcC9jb25uZWN0aW9uLmpzJztcbmltcG9ydCB3aGF0c0FwcFJvdXRlcyBmcm9tICcuL3doYXRzYXBwL3JvdXRlcy5qcyc7XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVTZXJ2ZXIoKSB7XG4gIGNvbnN0IGFwcCA9IGV4cHJlc3MoKTtcblxuICBjb25zb2xlLmxvZyhcIltJTkZPXSBJbml0aWFsaXppbmcgV2hhdHNBcHAgY29ubmVjdGlvbi4uLlwiKTtcbiAgaW5pdGlhbGl6ZVdoYXRzQXBwKCkuY2F0Y2goKGVycjogRXJyb3IpID0+IHtcbiAgICBjb25zb2xlLmVycm9yKFwiW0ZBVEFMXSBDb3VsZCBub3QgaW5pdGlhbGl6ZSBXaGF0c0FwcCBjb25uZWN0aW9uOlwiLCBlcnIpO1xuICB9KTtcblxuICBhcHAudXNlKGNvcnMoKSk7XG4gIGFwcC51c2UoZXhwcmVzcy5qc29uKCkpO1xuICBhcHAudXNlKGV4cHJlc3MudXJsZW5jb2RlZCh7IGV4dGVuZGVkOiB0cnVlIH0pKTtcblxuICBhcHAuZ2V0KFwiL2FwaS9waW5nXCIsIChfcmVxLCByZXMpID0+IHtcbiAgICBjb25zdCBwaW5nID0gcHJvY2Vzcy5lbnYuUElOR19NRVNTQUdFID8/IFwicGluZ1wiO1xuICAgIHJlcy5qc29uKHsgbWVzc2FnZTogcGluZyB9KTtcbiAgfSk7XG5cbiAgYXBwLmdldChcIi9hcGkvZGVtb1wiLCBoYW5kbGVEZW1vKTtcbiAgYXBwLnVzZShcIi9hcGkvd2hhdHNhcHBcIiwgd2hhdHNBcHBSb3V0ZXMpO1xuXG4gIC8vIE1hbmVqbyBkZSBhcGFnYWRvIGxpbXBpbyAoZ3JhY2VmdWwgc2h1dGRvd24pXG4gIGNvbnN0IGNsZWFudXAgPSBhc3luYyAoKSA9PiB7XG4gICAgY29uc29sZS5sb2coJ1tJTkZPXSBTZXJ2aWRvciBhcGFnXHUwMEUxbmRvc2UuIFJlYWxpemFuZG8gbGltcGllemEuLi4nKTtcbiAgICBhd2FpdCBzaHV0ZG93bldoYXRzQXBwKCk7XG4gICAgcHJvY2Vzcy5leGl0KDApO1xuICB9O1xuXG4gIHByb2Nlc3Mub24oJ1NJR0lOVCcsIGNsZWFudXApO1xuICBwcm9jZXNzLm9uKCdTSUdURVJNJywgY2xlYW51cCk7XG5cbiAgcmV0dXJuIGFwcDtcbn1cbiIsICJjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZGlybmFtZSA9IFwiL2hvbWUvdXNlci93aGF0c2FwcHByb3ZpZGVycy9zZXJ2ZXIvcm91dGVzXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ZpbGVuYW1lID0gXCIvaG9tZS91c2VyL3doYXRzYXBwcHJvdmlkZXJzL3NlcnZlci9yb3V0ZXMvZGVtby50c1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9pbXBvcnRfbWV0YV91cmwgPSBcImZpbGU6Ly8vaG9tZS91c2VyL3doYXRzYXBwcHJvdmlkZXJzL3NlcnZlci9yb3V0ZXMvZGVtby50c1wiO2ltcG9ydCB7IFJlcXVlc3RIYW5kbGVyIH0gZnJvbSBcImV4cHJlc3NcIjtcbmltcG9ydCB7IERlbW9SZXNwb25zZSB9IGZyb20gXCJAc2hhcmVkL2FwaVwiO1xuXG5leHBvcnQgY29uc3QgaGFuZGxlRGVtbzogUmVxdWVzdEhhbmRsZXIgPSAocmVxLCByZXMpID0+IHtcbiAgY29uc3QgcmVzcG9uc2U6IERlbW9SZXNwb25zZSA9IHtcbiAgICBtZXNzYWdlOiBcIkhlbGxvIGZyb20gRXhwcmVzcyBzZXJ2ZXJcIixcbiAgfTtcbiAgcmVzLnN0YXR1cygyMDApLmpzb24ocmVzcG9uc2UpO1xufTtcbiIsICJjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZGlybmFtZSA9IFwiL2hvbWUvdXNlci93aGF0c2FwcHByb3ZpZGVycy9zZXJ2ZXIvd2hhdHNhcHBcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZmlsZW5hbWUgPSBcIi9ob21lL3VzZXIvd2hhdHNhcHBwcm92aWRlcnMvc2VydmVyL3doYXRzYXBwL2Nvbm5lY3Rpb24uanNcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfaW1wb3J0X21ldGFfdXJsID0gXCJmaWxlOi8vL2hvbWUvdXNlci93aGF0c2FwcHByb3ZpZGVycy9zZXJ2ZXIvd2hhdHNhcHAvY29ubmVjdGlvbi5qc1wiOy8qKlxuICogQXJjaGl2bzogc2VydmVyL3doYXRzYXBwL2Nvbm5lY3Rpb24uanNcbiAqXG4gKiBEZXNjcmlwY2lcdTAwRjNuOlxuICogICBHZXN0aVx1MDBGM24gZGUgbGEgY29uZXhpXHUwMEYzbiBhIFdoYXRzQXBwIHVzYW5kbyBCYWlsZXlzLCBjb24gdW5hIGxcdTAwRjNnaWNhIGZpbmFsXG4gKiAgIHBhcmEgZGV0ZW5lciBlbCBidWNsZSBkZSByZWNvbmV4aVx1MDBGM24geSBkYXIgY29udHJvbCBhbCBmcm9udGVuZC5cbiAqL1xuaW1wb3J0ICdkb3RlbnYvY29uZmlnJztcbmltcG9ydCBmcyBmcm9tICdmcyc7XG5pbXBvcnQgcGF0aCBmcm9tICdwYXRoJztcbmltcG9ydCBwaW5vIGZyb20gJ3Bpbm8nO1xuaW1wb3J0IHsgQm9vbSB9IGZyb20gJ0BoYXBpL2Jvb20nO1xuaW1wb3J0IG1ha2VXQVNvY2tldCwge1xuICB1c2VNdWx0aUZpbGVBdXRoU3RhdGUsXG4gIERpc2Nvbm5lY3RSZWFzb25cbn0gZnJvbSAnQHdoaXNrZXlzb2NrZXRzL2JhaWxleXMnO1xuXG5jb25zdCBfX2Rpcm5hbWUgPSBwYXRoLmRpcm5hbWUobmV3IFVSTChpbXBvcnQubWV0YS51cmwpLnBhdGhuYW1lKTtcblxuZXhwb3J0IGxldCBzb2NrID0gbnVsbDtcbmxldCBsYXN0S25vd25RUiA9IG51bGw7XG5sZXQgY29ubmVjdGlvblN0YXRlID0gJ2Nsb3NlZCc7XG5sZXQgaXNJbml0aWFsaXppbmcgPSBmYWxzZTtcblxuY29uc3Qgc2Vzc2lvbk5hbWUgPSBwcm9jZXNzLmVudi5XSEFUU0FQUF9TRVNTSU9OIHx8ICdmdXNpb24tYXBwJztcbmNvbnN0IGF1dGhGb2xkZXIgPSBwYXRoLmpvaW4oX19kaXJuYW1lLCAnLi4vLi4vYXV0aCcsIHNlc3Npb25OYW1lKTtcblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGluaXRpYWxpemVXaGF0c0FwcCgpIHtcbiAgaWYgKGlzSW5pdGlhbGl6aW5nKSByZXR1cm47XG4gIGlzSW5pdGlhbGl6aW5nID0gdHJ1ZTtcbiAgY29ubmVjdGlvblN0YXRlID0gJ2Nvbm5lY3RpbmcnO1xuICBsYXN0S25vd25RUiA9IG51bGw7XG5cbiAgdHJ5IHtcbiAgICBjb25zdCB7IHN0YXRlLCBzYXZlQ3JlZHMgfSA9IGF3YWl0IHVzZU11bHRpRmlsZUF1dGhTdGF0ZShhdXRoRm9sZGVyKTtcbiAgICBzb2NrID0gbWFrZVdBU29ja2V0KHsgYXV0aDogc3RhdGUsIGxvZ2dlcjogcGlubyh7IGxldmVsOiAnaW5mbycgfSksIHByaW50UVJJblRlcm1pbmFsOiBmYWxzZSB9KTtcblxuICAgIHNvY2suZXYub24oJ2Nvbm5lY3Rpb24udXBkYXRlJywgKHVwZGF0ZSkgPT4ge1xuICAgICAgY29uc3QgeyBjb25uZWN0aW9uLCBsYXN0RGlzY29ubmVjdCwgcXIgfSA9IHVwZGF0ZTtcblxuICAgICAgaWYgKHFyKSB7XG4gICAgICAgIC8vIC0tLSBOVUVTVFJPIEVTUFx1MDBDREEgLS0tXG4gICAgICAgIGNvbnNvbGUubG9nKCc8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8Jyk7XG4gICAgICAgIGNvbnNvbGUubG9nKCc+Pj4+Pj4gQ1x1MDBEM0RJR08gUVIgUkVDSUJJRE8gREUgQkFJTEVZUyA8PDw8PDwnKTtcbiAgICAgICAgY29uc29sZS5sb2coJzw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDwnKTtcbiAgICAgICAgbGFzdEtub3duUVIgPSBxcjtcbiAgICAgIH1cbiAgICAgIFxuICAgICAgaWYgKGNvbm5lY3Rpb24pIHtcbiAgICAgICAgY29ubmVjdGlvblN0YXRlID0gY29ubmVjdGlvbjtcbiAgICAgIH1cblxuICAgICAgaWYgKGNvbm5lY3Rpb24gPT09ICdjbG9zZScpIHtcbiAgICAgICAgY29uc3Qgc3RhdHVzQ29kZSA9IGxhc3REaXNjb25uZWN0Py5lcnJvciBpbnN0YW5jZW9mIEJvb20gPyBsYXN0RGlzY29ubmVjdC5lcnJvci5vdXRwdXQuc3RhdHVzQ29kZSA6IDA7XG4gICAgICAgIHNvY2sgPSBudWxsO1xuICAgICAgICBcbiAgICAgICAgaWYgKHN0YXR1c0NvZGUgPT09IERpc2Nvbm5lY3RSZWFzb24uY29ubmVjdGlvblJlcGxhY2VkKSB7XG4gICAgICAgICAgY29uc29sZS5sb2coJ1tGQVRBTF0gQ29uZmxpY3RvIGRlIFNlc2lcdTAwRjNuOiBMYSBjb25leGlcdTAwRjNuIGZ1ZSByZWVtcGxhemFkYS4nKTtcbiAgICAgICAgICBjb25uZWN0aW9uU3RhdGUgPSAnY29uZmxpY3QnO1xuICAgICAgICB9IGVsc2UgaWYgKHN0YXR1c0NvZGUgPT09IERpc2Nvbm5lY3RSZWFzb24ubG9nZ2VkT3V0KSB7XG4gICAgICAgICAgY29uc29sZS5sb2coJ1tGQVRBTF0gU2VzaVx1MDBGM24gUmVtb3ZpZGE6IEVsIGRpc3Bvc2l0aXZvIGZ1ZSBkZXNjb25lY3RhZG8gZGVzZGUgZWwgdGVsXHUwMEU5Zm9uby4nKTtcbiAgICAgICAgICBjb25uZWN0aW9uU3RhdGUgPSAnc3RvcHBlZCc7XG4gICAgICAgICAgaWYgKGZzLmV4aXN0c1N5bmMoYXV0aEZvbGRlcikpIHtcbiAgICAgICAgICAgIGZzLnJtU3luYyhhdXRoRm9sZGVyLCB7IHJlY3Vyc2l2ZTogdHJ1ZSwgZm9yY2U6IHRydWUgfSk7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGNvbnNvbGUuZXJyb3IoYFtXQVJOXSBDb25leGlcdTAwRjNuIGNlcnJhZGEgaW5lc3BlcmFkYW1lbnRlIChDXHUwMEYzZGlnbzogJHtzdGF0dXNDb2RlfSkuYCk7XG4gICAgICAgICAgY29ubmVjdGlvblN0YXRlID0gJ3N0b3BwZWQnO1xuICAgICAgICB9XG5cbiAgICAgIH0gZWxzZSBpZiAoY29ubmVjdGlvbiA9PT0gJ29wZW4nKSB7XG4gICAgICAgIGxhc3RLbm93blFSID0gbnVsbDtcbiAgICAgICAgY29uc29sZS5sb2coYFxcbltPS10gU2VzaVx1MDBGM24gV2hhdHNBcHAgXCIke3Nlc3Npb25OYW1lfVwiIGNvbmVjdGFkYSBjb24gXHUwMEU5eGl0by5gKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHNvY2suZXYub24oJ2NyZWRzLnVwZGF0ZScsIHNhdmVDcmVkcyk7XG5cbiAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICBjb25zb2xlLmVycm9yKGBbRkFUQUxdIEVycm9yIGlycmVjdXBlcmFibGUgZW4gV2hhdHNBcHA6YCwgZXJyb3IpO1xuICB9IGZpbmFsbHkge1xuICAgIGlzSW5pdGlhbGl6aW5nID0gZmFsc2U7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldFN0YXR1cygpIHtcbiAgcmV0dXJuIHsgc3RhdHVzOiBjb25uZWN0aW9uU3RhdGUsIHFyOiBsYXN0S25vd25RUiB9O1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gY2xvc2VXaGF0c0FwcFNlc3Npb24oKSB7XG4gIGNvbnNvbGUubG9nKCdbSU5GT10gU29saWNpdHVkIHBhcmEgY2VycmFyIGxhIHNlc2lcdTAwRjNuLicpO1xuICBpZiAoc29jaykge1xuICAgIGF3YWl0IHNvY2subG9nb3V0KCk7XG4gIH0gZWxzZSB7XG4gICAgaWYgKGZzLmV4aXN0c1N5bmMoYXV0aEZvbGRlcikpIHtcbiAgICAgIGZzLnJtU3luYyhhdXRoRm9sZGVyLCB7IHJlY3Vyc2l2ZTogdHJ1ZSwgZm9yY2U6IHRydWUgfSk7XG4gICAgfVxuICAgIGluaXRpYWxpemVXaGF0c0FwcCgpO1xuICB9XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzaHV0ZG93bldoYXRzQXBwKCkge1xuICAgIGlmIChzb2NrKSB7XG4gICAgICAgIGNvbnNvbGUubG9nKCdbSU5GT10gQXBhZ2FkbyBsaW1waW86IERlc2NvbmVjdGFuZG8gV2hhdHNBcHAuLi4nKTtcbiAgICAgICAgYXdhaXQgc29jay5sb2dvdXQoKTtcbiAgICB9XG59XG4iLCAiY29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2Rpcm5hbWUgPSBcIi9ob21lL3VzZXIvd2hhdHNhcHBwcm92aWRlcnMvc2VydmVyL3doYXRzYXBwXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ZpbGVuYW1lID0gXCIvaG9tZS91c2VyL3doYXRzYXBwcHJvdmlkZXJzL3NlcnZlci93aGF0c2FwcC9yb3V0ZXMuanNcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfaW1wb3J0X21ldGFfdXJsID0gXCJmaWxlOi8vL2hvbWUvdXNlci93aGF0c2FwcHByb3ZpZGVycy9zZXJ2ZXIvd2hhdHNhcHAvcm91dGVzLmpzXCI7LyoqXG4gKiBBcmNoaXZvOiBzZXJ2ZXIvd2hhdHNhcHAvcm91dGVzLmpzXG4gKlxuICogRGVzY3JpcGNpXHUwMEYzbjpcbiAqICAgRGVmaW5lIGxhcyBydXRhcyBkZSBsYSBBUEkgcGFyYSBsYSBmdW5jaW9uYWxpZGFkIGRlIFdoYXRzQXBwICh2ZXJzaVx1MDBGM24gRVNNKS5cbiAqL1xuaW1wb3J0IHsgUm91dGVyIH0gZnJvbSAnZXhwcmVzcyc7XG5pbXBvcnQgeyBnZXRTdGF0dXMsIGNsb3NlV2hhdHNBcHBTZXNzaW9uIH0gZnJvbSAnLi9jb25uZWN0aW9uLmpzJztcbmltcG9ydCB7XG4gIHNlbmRUZXh0TWVzc2FnZSxcbiAgc2VuZEltYWdlTWVzc2FnZSxcbiAgcmVwbHlXaXRoUXVvdGUsXG4gIHNlbmRNZW50aW9ucyxcbiAgY3JlYXRlR3JvdXAsXG4gIHVwZGF0ZUdyb3VwU3ViamVjdCxcbiAgc3Vic2NyaWJlVG9QcmVzZW5jZSxcbiAgc2VuZENvbXBvc2luZ1ByZXNlbmNlLFxuICBzZW5kUGF1c2VkUHJlc2VuY2UsXG4gIGJsb2NrQ29udGFjdCxcbiAgdW5ibG9ja0NvbnRhY3QsXG4gIGFyY2hpdmVDaGF0LFxuICB1bmFyY2hpdmVDaGF0LFxuICBkZWxldGVNZXNzYWdlLFxufSBmcm9tICcuL3NlcnZpY2VzLmpzJztcblxuY29uc3Qgcm91dGVyID0gUm91dGVyKCk7XG5cbi8vIFJ1dGEgdW5pZmljYWRhIHBhcmEgb2J0ZW5lciBlbCBlc3RhZG8geSBlbCBRUlxucm91dGVyLmdldChcIi9zdGF0dXNcIiwgKHJlcSwgcmVzKSA9PiB7XG4gICAgY29uc3Qgc3RhdHVzID0gZ2V0U3RhdHVzKCk7XG4gICAgcmVzLnN0YXR1cygyMDApLmpzb24oc3RhdHVzKTtcbn0pO1xuXG4vLyBSdXRhIHBhcmEgcmVpbmljaWFyIGxhIHNlc2lcdTAwRjNuICh1c2FkYSBwb3IgZWwgYm90XHUwMEYzbiBcIlJlaW5pY2lhciBTZXNpXHUwMEYzblwiKVxucm91dGVyLnBvc3QoXCIvbG9nb3V0XCIsIGFzeW5jIChyZXEsIHJlcykgPT4ge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjbG9zZVdoYXRzQXBwU2Vzc2lvbigpO1xuICAgICAgcmVzLnN0YXR1cygyMDApLmpzb24oeyBtZXNzYWdlOiBcIlNlc3Npb24gcmVzZXQgc3VjY2Vzc2Z1bGx5XCIgfSk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoXCJFcnJvciByZXNldHRpbmcgc2Vzc2lvbjpcIiwgZXJyb3IpO1xuICAgICAgcmVzLnN0YXR1cyg1MDApLmpzb24oeyBlcnJvcjogXCJGYWlsZWQgdG8gcmVzZXQgc2Vzc2lvblwiIH0pO1xuICAgIH1cbiAgfSk7XG5cbi8vIE51ZXZhcyBydXRhcyBwYXJhIGxhcyBmdW5jaW9uYWxpZGFkZXMgZGUgV2hhdHNBcHBcblxucm91dGVyLnBvc3QoJy9zZW5kLXRleHQnLCBhc3luYyAocmVxLCByZXMpID0+IHtcbiAgY29uc3QgeyB0bywgdGV4dCB9ID0gcmVxLmJvZHk7XG4gIHRyeSB7XG4gICAgYXdhaXQgc2VuZFRleHRNZXNzYWdlKHRvLCB0ZXh0KTtcbiAgICByZXMuc3RhdHVzKDIwMCkuanNvbih7IG1lc3NhZ2U6ICdUZXh0IG1lc3NhZ2Ugc2VudCBzdWNjZXNzZnVsbHknIH0pO1xuICB9IGNhdGNoIChlcnJvcikge1xuICAgIGNvbnNvbGUuZXJyb3IoJ0Vycm9yIHNlbmRpbmcgdGV4dCBtZXNzYWdlOicsIGVycm9yKTtcbiAgICByZXMuc3RhdHVzKDUwMCkuanNvbih7IGVycm9yOiAnRmFpbGVkIHRvIHNlbmQgdGV4dCBtZXNzYWdlJyB9KTtcbiAgfVxufSk7XG5cbnJvdXRlci5wb3N0KCcvc2VuZC1pbWFnZScsIGFzeW5jIChyZXEsIHJlcykgPT4ge1xuICBjb25zdCB7IHRvLCBpbWFnZVBhdGgsIGNhcHRpb24gfSA9IHJlcS5ib2R5O1xuICB0cnkge1xuICAgIGF3YWl0IHNlbmRJbWFnZU1lc3NhZ2UodG8sIGltYWdlUGF0aCwgY2FwdGlvbik7XG4gICAgcmVzLnN0YXR1cygyMDApLmpzb24oeyBtZXNzYWdlOiAnSW1hZ2UgbWVzc2FnZSBzZW50IHN1Y2Nlc3NmdWxseScgfSk7XG4gIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgY29uc29sZS5lcnJvcignRXJyb3Igc2VuZGluZyBpbWFnZSBtZXNzYWdlOicsIGVycm9yKTtcbiAgICByZXMuc3RhdHVzKDUwMCkuanNvbih7IGVycm9yOiAnRmFpbGVkIHRvIHNlbmQgaW1hZ2UgbWVzc2FnZScgfSk7XG4gIH1cbn0pO1xuXG5yb3V0ZXIucG9zdCgnL3JlcGx5LXdpdGgtcXVvdGUnLCBhc3luYyAocmVxLCByZXMpID0+IHtcbiAgY29uc3QgeyB0bywgdGV4dCwgcXVvdGVkTWVzc2FnZSB9ID0gcmVxLmJvZHk7XG4gIHRyeSB7XG4gICAgYXdhaXQgcmVwbHlXaXRoUXVvdGUodG8sIHRleHQsIHF1b3RlZE1lc3NhZ2UpO1xuICAgIHJlcy5zdGF0dXMoMjAwKS5qc29uKHsgbWVzc2FnZTogJ1JlcGxpZWQgd2l0aCBxdW90ZSBzdWNjZXNzZnVsbHknIH0pO1xuICB9IGNhdGNoIChlcnJvcikge1xuICAgIGNvbnNvbGUuZXJyb3IoJ0Vycm9yIHJlcGx5aW5nIHdpdGggcXVvdGU6JywgZXJyb3IpO1xuICAgIHJlcy5zdGF0dXMoNTAwKS5qc29uKHsgZXJyb3I6ICdGYWlsZWQgdG8gcmVwbHkgd2l0aCBxdW90ZScgfSk7XG4gIH1cbn0pO1xuXG5yb3V0ZXIucG9zdCgnL3NlbmQtbWVudGlvbnMnLCBhc3luYyAocmVxLCByZXMpID0+IHtcbiAgY29uc3QgeyB0bywgdGV4dCwgbWVudGlvbnMgfSA9IHJlcS5ib2R5O1xuICB0cnkge1xuICAgIGF3YWl0IHNlbmRNZW50aW9ucyh0bywgdGV4dCwgbWVudGlvbnMpO1xuICAgIHJlcy5zdGF0dXMoMjAwKS5qc29uKHsgbWVzc2FnZTogJ1NlbnQgbWVudGlvbnMgc3VjY2Vzc2Z1bGx5JyB9KTtcbiAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICBjb25zb2xlLmVycm9yKCdFcnJvciBzZW5kaW5nIG1lbnRpb25zOicsIGVycm9yKTtcbiAgICByZXMuc3RhdHVzKDUwMCkuanNvbih7IGVycm9yOiAnRmFpbGVkIHRvIHNlbmQgbWVudGlvbnMnIH0pO1xuICB9XG59KTtcblxucm91dGVyLnBvc3QoJy9jcmVhdGUtZ3JvdXAnLCBhc3luYyAocmVxLCByZXMpID0+IHtcbiAgY29uc3QgeyBncm91cE5hbWUsIHBhcnRpY2lwYW50cyB9ID0gcmVxLmJvZHk7XG4gIHRyeSB7XG4gICAgY29uc3QgZ3JvdXAgPSBhd2FpdCBjcmVhdGVHcm91cChncm91cE5hbWUsIHBhcnRpY2lwYW50cyk7XG4gICAgcmVzLnN0YXR1cygyMDApLmpzb24oeyBtZXNzYWdlOiAnR3JvdXAgY3JlYXRlZCBzdWNjZXNzZnVsbHknLCBncm91cElkOiBncm91cC5pZCB9KTtcbiAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICBjb25zb2xlLmVycm9yKCdFcnJvciBjcmVhdGluZyBncm91cDonLCBlcnJvcik7XG4gICAgcmVzLnN0YXR1cyg1MDApLmpzb24oeyBlcnJvcjogJ0ZhaWxlZCB0byBjcmVhdGUgZ3JvdXAnIH0pO1xuICB9XG59KTtcblxucm91dGVyLnBvc3QoJy91cGRhdGUtZ3JvdXAtc3ViamVjdCcsIGFzeW5jIChyZXEsIHJlcykgPT4ge1xuICBjb25zdCB7IGdyb3VwSWQsIG5ld1N1YmplY3QgfSA9IHJlcS5ib2R5O1xuICB0cnkge1xuICAgIGF3YWl0IHVwZGF0ZUdyb3VwU3ViamVjdChncm91cElkLCBuZXdTdWJqZWN0KTtcbiAgICByZXMuc3RhdHVzKDIwMCkuanNvbih7IG1lc3NhZ2U6ICdHcm91cCBzdWJqZWN0IHVwZGF0ZWQgc3VjY2Vzc2Z1bGx5JyB9KTtcbiAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICBjb25zb2xlLmVycm9yKCdFcnJvciB1cGRhdGluZyBncm91cCBzdWJqZWN0OicsIGVycm9yKTtcbiAgICByZXMuc3RhdHVzKDUwMCkuanNvbih7IGVycm9yOiAnRmFpbGVkIHRvIHVwZGF0ZSBncm91cCBzdWJqZWN0JyB9KTtcbiAgfVxufSk7XG5cbnJvdXRlci5wb3N0KCcvc3Vic2NyaWJlLXRvLXByZXNlbmNlJywgYXN5bmMgKHJlcSwgcmVzKSA9PiB7XG4gIGNvbnN0IHsgY29udGFjdElkIH0gPSByZXEuYm9keTtcbiAgdHJ5IHtcbiAgICBhd2FpdCBzdWJzY3JpYmVUb1ByZXNlbmNlKGNvbnRhY3RJZCk7XG4gICAgcmVzLnN0YXR1cygyMDApLmpzb24oeyBtZXNzYWdlOiAnU3Vic2NyaWJlZCB0byBwcmVzZW5jZSBzdWNjZXNzZnVsbHknIH0pO1xuICB9IGNhdGNoIChlcnJvcikge1xuICAgIGNvbnNvbGUuZXJyb3IoJ0Vycm9yIHN1YnNjcmliaW5nIHRvIHByZXNlbmNlOicsIGVycm9yKTtcbiAgICByZXMuc3RhdHVzKDUwMCkuanNvbih7IGVycm9yOiAnRmFpbGVkIHRvIHN1YnNjcmliZSB0byBwcmVzZW5jZScgfSk7XG4gIH1cbn0pO1xuXG5yb3V0ZXIucG9zdCgnL3NlbmQtY29tcG9zaW5nJywgYXN5bmMgKHJlcSwgcmVzKSA9PiB7XG4gIGNvbnN0IHsgY2hhdElkIH0gPSByZXEuYm9keTtcbiAgdHJ5IHtcbiAgICBhd2FpdCBzZW5kQ29tcG9zaW5nUHJlc2VuY2UoY2hhdElkKTtcbiAgICByZXMuc3RhdHVzKDIwMCkuanNvbih7IG1lc3NhZ2U6ICdTZW50IGNvbXBvc2luZyBwcmVzZW5jZSBzdWNjZXNzZnVsbHknIH0pO1xuICB9IGNhdGNoIChlcnJvcikge1xuICAgIGNvbnNvbGUuZXJyb3IoJ0Vycm9yIHNlbmRpbmcgY29tcG9zaW5nIHByZXNlbmNlOicsIGVycm9yKTtcbiAgICByZXMuc3RhdHVzKDUwMCkuanNvbih7IGVycm9yOiAnRmFpbGVkIHRvIHNlbmQgY29tcG9zaW5nIHByZXNlbmNlJyB9KTtcbiAgfVxufSk7XG5cbnJvdXRlci5wb3N0KCcvc2VuZC1wYXVzZWQnLCBhc3luYyAocmVxLCByZXMpID0+IHtcbiAgY29uc3QgeyBjaGF0SWQgfSA9IHJlcS5ib2R5O1xuICB0cnkge1xuICAgIGF3YWl0IHNlbmRQYXVzZWRQcmVzZW5jZShjaGF0SWQpO1xuICAgIHJlcy5zdGF0dXMoMjAwKS5qc29uKHsgbWVzc2FnZTogJ1NlbnQgcGF1c2VkIHByZXNlbmNlIHN1Y2Nlc3NmdWxseScgfSk7XG4gIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgY29uc29sZS5lcnJvcignRXJyb3Igc2VuZGluZyBwYXVzZWQgcHJlc2VuY2U6JywgZXJyb3IpO1xuICAgIHJlcy5zdGF0dXMoNTAwKS5qc29uKHsgZXJyb3I6ICdGYWlsZWQgdG8gc2VuZCBwYXVzZWQgcHJlc2VuY2UnIH0pO1xuICB9XG59KTtcblxucm91dGVyLnBvc3QoJy9ibG9jay1jb250YWN0JywgYXN5bmMgKHJlcSwgcmVzKSA9PiB7XG4gIGNvbnN0IHsgY29udGFjdElkIH0gPSByZXEuYm9keTtcbiAgdHJ5IHtcbiAgICBhd2FpdCBibG9ja0NvbnRhY3QoY29udGFjdElkKTtcbiAgICByZXMuc3RhdHVzKDIwMCkuanNvbih7IG1lc3NhZ2U6ICdDb250YWN0IGJsb2NrZWQgc3VjY2Vzc2Z1bGx5JyB9KTtcbiAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICBjb25zb2xlLmVycm9yKCdFcnJvciBibG9ja2luZyBjb250YWN0OicsIGVycm9yKTtcbiAgICByZXMuc3RhdHVzKDUwMCkuanNvbih7IGVycm9yOiAnRmFpbGVkIHRvIGJsb2NrIGNvbnRhY3QnIH0pO1xuICB9XG59KTtcblxucm91dGVyLnBvc3QoJy91bmJsb2NrLWNvbnRhY3QnLCBhc3luYyAocmVxLCByZXMpID0+IHtcbiAgICBjb25zdCB7IGNvbnRhY3RJZCB9ID0gcmVxLmJvZHk7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IHVuYmxvY2tDb250YWN0KGNvbnRhY3RJZCk7XG4gICAgICByZXMuc3RhdHVzKDIwMCkuanNvbih7IG1lc3NhZ2U6ICdDb250YWN0IHVuYmxvY2tlZCBzdWNjZXNzZnVsbHknIH0pO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdFcnJvciB1bmJsb2NraW5nIGNvbnRhY3Q6JywgZXJyb3IpO1xuICAgICAgcmVzLnN0YXR1cyg1MDApLmpzb24oeyBlcnJvcjogJ0ZhaWxlZCB0byB1bmJsb2NrIGNvbnRhY3QnIH0pO1xuICAgIH1cbiAgfSk7XG5cbnJvdXRlci5wb3N0KCcvYXJjaGl2ZS1jaGF0JywgYXN5bmMgKHJlcSwgcmVzKSA9PiB7XG4gIGNvbnN0IHsgY2hhdElkIH0gPSByZXEuYm9keTtcbiAgdHJ5IHtcbiAgICBhd2FpdCBhcmNoaXZlQ2hhdChjaGF0SWQpO1xuICAgIHJlcy5zdGF0dXMoMjAwKS5qc29uKHsgbWVzc2FnZTogJ0NoYXQgYXJjaGl2ZWQgc3VjY2Vzc2Z1bGx5JyB9KTtcbiAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICBjb25zb2xlLmVycm9yKCdFcnJvciBhcmNoaXZpbmcgY2hhdDonLCBlcnJvcik7XG4gICAgcmVzLnN0YXR1cyg1MDApLmpzb24oeyBlcnJvcjogJ0ZhaWxlZCB0byBhcmNoaXZlIGNoYXQnIH0pO1xuICB9XG59KTtcblxucm91dGVyLnBvc3QoJy91bmFyY2hpdmUtY2hhdCcsIGFzeW5jIChyZXEsIHJlcykgPT4ge1xuICAgIGNvbnN0IHsgY2hhdElkIH0gPSByZXEuYm9keTtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgdW5hcmNoaXZlQ2hhdChjaGF0SWQpO1xuICAgICAgcmVzLnN0YXR1cygyMDApLmpzb24oeyBtZXNzYWdlOiAnQ2hhdCB1bmFyY2hpdmVkIHN1Y2Nlc3NmdWxseScgfSk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ0Vycm9yIHVuYXJjaGl2aW5nIGNoYXQ6JywgZXJyb3IpO1xuICAgICAgcmVzLnN0YXR1cyg1MDApLmpzb24oeyBlcnJvcjogJ0ZhaWxlZCB0byB1bmFyY2hpdmUgY2hhdCcgfSk7XG4gICAgfVxuICB9KTtcblxucm91dGVyLnBvc3QoJy9kZWxldGUtbWVzc2FnZScsIGFzeW5jIChyZXEsIHJlcykgPT4ge1xuICBjb25zdCB7IGNoYXRJZCwgbWVzc2FnZUlkIH0gPSByZXEuYm9keTtcbiAgdHJ5IHtcbiAgICBhd2FpdCBkZWxldGVNZXNzYWdlKGNoYXRJZCwgbWVzc2FnZUlkKTtcbiAgICByZXMuc3RhdHVzKDIwMCkuanNvbih7IG1lc3NhZ2U6ICdNZXNzYWdlIGRlbGV0ZWQgc3VjY2Vzc2Z1bGx5JyB9KTtcbiAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICBjb25zb2xlLmVycm9yKCdFcnJvciBkZWxldGluZyBtZXNzYWdlOicsIGVycm9yKTtcbiAgICByZXMuc3RhdHVzKDUwMCkuanNvbih7IGVycm9yOiAnRmFpbGVkIHRvIGRlbGV0ZSBtZXNzYWdlJyB9KTtcbiAgfVxufSk7XG5cblxuZXhwb3J0IGRlZmF1bHQgcm91dGVyOyIsICJjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZGlybmFtZSA9IFwiL2hvbWUvdXNlci93aGF0c2FwcHByb3ZpZGVycy9zZXJ2ZXIvd2hhdHNhcHBcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZmlsZW5hbWUgPSBcIi9ob21lL3VzZXIvd2hhdHNhcHBwcm92aWRlcnMvc2VydmVyL3doYXRzYXBwL3NlcnZpY2VzLmpzXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ltcG9ydF9tZXRhX3VybCA9IFwiZmlsZTovLy9ob21lL3VzZXIvd2hhdHNhcHBwcm92aWRlcnMvc2VydmVyL3doYXRzYXBwL3NlcnZpY2VzLmpzXCI7LyoqXG4gKiBBcmNoaXZvOiBzZXJ2ZXIvd2hhdHNhcHAvc2VydmljZXMuanNcbiAqXG4gKiBEZXNjcmlwY2lcdTAwRjNuOlxuICogICBDb250aWVuZSBsYSBsXHUwMEYzZ2ljYSBkZSBuZWdvY2lvIHBhcmEgaW50ZXJhY3R1YXIgY29uIGxhIEFQSSBkZSBXaGF0c0FwcC5cbiAqL1xuXG5pbXBvcnQgeyBzb2NrIH0gZnJvbSAnLi9jb25uZWN0aW9uLmpzJztcbmltcG9ydCBmcyBmcm9tICdmcyc7XG5cbi8vIEVudmlhciBNZW5zYWplIGRlIFRleHRvXG5leHBvcnQgY29uc3Qgc2VuZFRleHRNZXNzYWdlID0gYXN5bmMgKHRvLCB0ZXh0KSA9PiB7XG4gIGF3YWl0IHNvY2suc2VuZE1lc3NhZ2UodG8sIHsgdGV4dCB9KTtcbn07XG5cbi8vIEVudmlhciBJbWFnZW5cbmV4cG9ydCBjb25zdCBzZW5kSW1hZ2VNZXNzYWdlID0gYXN5bmMgKHRvLCBpbWFnZVBhdGgsIGNhcHRpb24pID0+IHtcbiAgY29uc3QgaW1hZ2UgPSBmcy5yZWFkRmlsZVN5bmMoaW1hZ2VQYXRoKTtcbiAgYXdhaXQgc29jay5zZW5kTWVzc2FnZSh0bywgeyBpbWFnZSwgY2FwdGlvbiB9KTtcbn07XG5cbi8vIFJlc3BvbmRlciBjb24gQ2l0YVxuZXhwb3J0IGNvbnN0IHJlcGx5V2l0aFF1b3RlID0gYXN5bmMgKHRvLCB0ZXh0LCBxdW90ZWRNZXNzYWdlKSA9PiB7XG4gIGF3YWl0IHNvY2suc2VuZE1lc3NhZ2UodG8sIHsgdGV4dCB9LCB7IHF1b3RlZDogcXVvdGVkTWVzc2FnZSB9KTtcbn07XG5cbi8vIEVudmlhciBNZW5jaW9uZXNcbmV4cG9ydCBjb25zdCBzZW5kTWVudGlvbnMgPSBhc3luYyAodG8sIHRleHQsIG1lbnRpb25zKSA9PiB7XG4gIGF3YWl0IHNvY2suc2VuZE1lc3NhZ2UodG8sIHsgdGV4dCwgbWVudGlvbnMgfSk7XG59O1xuXG4vLyBDcmVhciBHcnVwb1xuZXhwb3J0IGNvbnN0IGNyZWF0ZUdyb3VwID0gYXN5bmMgKGdyb3VwTmFtZSwgcGFydGljaXBhbnRzKSA9PiB7XG4gIGNvbnN0IGdyb3VwID0gYXdhaXQgc29jay5ncm91cENyZWF0ZShncm91cE5hbWUsIHBhcnRpY2lwYW50cyk7XG4gIHJldHVybiBncm91cDtcbn07XG5cbi8vIENhbWJpYXIgQXN1bnRvIGRlIEdydXBvXG5leHBvcnQgY29uc3QgdXBkYXRlR3JvdXBTdWJqZWN0ID0gYXN5bmMgKGdyb3VwSWQsIG5ld1N1YmplY3QpID0+IHtcbiAgYXdhaXQgc29jay5ncm91cFVwZGF0ZVN1YmplY3QoZ3JvdXBJZCwgbmV3U3ViamVjdCk7XG59O1xuXG4vLyBTdXNjcmliaXJzZSBhIGxhIFByZXNlbmNpYSBkZSB1biBDb250YWN0b1xuZXhwb3J0IGNvbnN0IHN1YnNjcmliZVRvUHJlc2VuY2UgPSBhc3luYyAoY29udGFjdElkKSA9PiB7XG4gIGF3YWl0IHNvY2sucHJlc2VuY2VTdWJzY3JpYmUoY29udGFjdElkKTtcbn07XG5cbi8vIFNpbXVsYXIgcXVlIHNlIGVzdFx1MDBFMSBFc2NyaWJpZW5kb1xuZXhwb3J0IGNvbnN0IHNlbmRDb21wb3NpbmdQcmVzZW5jZSA9IGFzeW5jIChjaGF0SWQpID0+IHtcbiAgYXdhaXQgc29jay5zZW5kUHJlc2VuY2VVcGRhdGUoJ2NvbXBvc2luZycsIGNoYXRJZCk7XG59O1xuXG4vLyBTaW11bGFyIHF1ZSBzZSBoYSBQYXVzYWRvIGxhIEVzY3JpdHVyYVxuZXhwb3J0IGNvbnN0IHNlbmRQYXVzZWRQcmVzZW5jZSA9IGFzeW5jIChjaGF0SWQpID0+IHtcbiAgYXdhaXQgc29jay5zZW5kUHJlc2VuY2VVcGRhdGUoJ3BhdXNlZCcsIGNoYXRJZCk7XG59O1xuXG4vLyBCbG9xdWVhciBDb250YWN0b1xuZXhwb3J0IGNvbnN0IGJsb2NrQ29udGFjdCA9IGFzeW5jIChjb250YWN0SWQpID0+IHtcbiAgYXdhaXQgc29jay51cGRhdGVCbG9ja1N0YXR1cyhjb250YWN0SWQsICdibG9jaycpO1xufTtcblxuLy8gRGVzYmxvcXVlYXIgQ29udGFjdG9cbmV4cG9ydCBjb25zdCB1bmJsb2NrQ29udGFjdCA9IGFzeW5jIChjb250YWN0SWQpID0+IHtcbiAgYXdhaXQgc29jay51cGRhdGVCbG9ja1N0YXR1cyhjb250YWN0SWQsICd1bmJsb2NrJyk7XG59O1xuXG5cbi8vIEFyY2hpdmFyIENoYXRcbmV4cG9ydCBjb25zdCBhcmNoaXZlQ2hhdCA9IGFzeW5jIChjaGF0SWQpID0+IHtcbiAgYXdhaXQgc29jay5jaGF0TW9kaWZ5KHsgYXJjaGl2ZTogdHJ1ZSB9LCBjaGF0SWQpO1xufTtcblxuLy8gRGVzYXJjaGl2YXIgQ2hhdFxuZXhwb3J0IGNvbnN0IHVuYXJjaGl2ZUNoYXQgPSBhc3luYyAoY2hhdElkKSA9PiB7XG4gIGF3YWl0IHNvY2suY2hhdE1vZGlmeSh7IGFyY2hpdmU6IGZhbHNlIH0sIGNoYXRJZCk7XG59O1xuXG4vLyBCb3JyYXIgTWVuc2FqZVxuZXhwb3J0IGNvbnN0IGRlbGV0ZU1lc3NhZ2UgPSBhc3luYyAoY2hhdElkLCBtZXNzYWdlSWQpID0+IHtcbiAgYXdhaXQgc29jay5zZW5kTWVzc2FnZShjaGF0SWQsIHtcbiAgICBkZWxldGU6IHtcbiAgICAgIGlkOiBtZXNzYWdlSWQsXG4gICAgICBmcm9tTWU6IHRydWUsIC8vIEFzdW1lIHF1ZSBlbCBtZW5zYWplIGEgYm9ycmFyIGZ1ZSBlbnZpYWRvIHBvciBlbCBib3RcbiAgICB9LFxuICB9KTtcbn07Il0sCiAgIm1hcHBpbmdzIjogIjtBQUFzUSxTQUFTLG9CQUFvQjtBQUNuUyxPQUFPLFdBQVc7QUFDbEIsT0FBT0EsV0FBVTtBQUNqQixTQUFTLGVBQWU7OztBQ0h1UCxPQUFPO0FBQ3RSLE9BQU8sYUFBYTtBQUNwQixPQUFPLFVBQVU7OztBQ0NWLElBQU0sYUFBNkIsQ0FBQyxLQUFLLFFBQVE7QUFDdEQsUUFBTSxXQUF5QjtBQUFBLElBQzdCLFNBQVM7QUFBQSxFQUNYO0FBQ0EsTUFBSSxPQUFPLEdBQUcsRUFBRSxLQUFLLFFBQVE7QUFDL0I7OztBQ0RBLE9BQU87QUFDUCxPQUFPLFFBQVE7QUFDZixPQUFPLFVBQVU7QUFDakIsT0FBTyxVQUFVO0FBQ2pCLFNBQVMsWUFBWTtBQUNyQixPQUFPO0FBQUEsRUFDTDtBQUFBLEVBQ0E7QUFBQSxPQUNLO0FBZndMLElBQU0sMkNBQTJDO0FBaUJoUCxJQUFNQyxhQUFZLEtBQUssUUFBUSxJQUFJLElBQUksd0NBQWUsRUFBRSxRQUFRO0FBRXpELElBQUksT0FBTztBQUNsQixJQUFJLGNBQWM7QUFDbEIsSUFBSSxrQkFBa0I7QUFDdEIsSUFBSSxpQkFBaUI7QUFFckIsSUFBTSxjQUFjLFFBQVEsSUFBSSxvQkFBb0I7QUFDcEQsSUFBTSxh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QUN0QixNQUFJLElBQUksUUFBUSxXQUFXLEVBQUUsVUFBVSxLQUFLLENBQUMsQ0FBQztBQUU5QyxNQUFJLElBQUksYUFBYSxDQUFDLE1BQU0sUUFBUTtBQUNsQyxVQUFNLE9BQU8sUUFBUSxJQUFJLGdCQUFnQjtBQUN6QyxRQUFJLEtBQUssRUFBRSxTQUFTLEtBQUssQ0FBQztBQUFBLEVBQzVCLENBQUM7QUFFRCxNQUFJLElBQUksYUFBYSxVQUFVO0FBQy9CLE1BQUksSUFBSSxpQkFBaUIsY0FBYztBQUd2QyxRQUFNLFVBQVUsWUFBWTtBQUMxQixZQUFRLElBQUksdURBQW9EO0FBQ2hFLFVBQU0saUJBQWlCO0FBQ3ZCLFlBQVEsS0FBSyxDQUFDO0FBQUEsRUFDaEI7QUFFQSxVQUFRLEdBQUcsVUFBVSxPQUFPO0FBQzVCLFVBQVEsR0FBRyxXQUFXLE9BQU87QUFFN0IsU0FBTztBQUNUOzs7QUR0Q0EsSUFBTSxtQ0FBbUM7QUFPekMsSUFBTSxnQkFBZ0IsQ0FBQ0MsaUJBQXlCO0FBQUEsRUFDOUMsTUFBTTtBQUFBLEVBQ04sZ0JBQWdCLFFBQVE7QUFDdEIsV0FBTyxZQUFZLElBQUlBLFdBQVU7QUFBQSxFQUNuQztBQUNGO0FBS0EsSUFBTSxhQUFhLGFBQWE7QUFHaEMsSUFBTyxzQkFBUSxhQUFhO0FBQUEsRUFDMUIsUUFBUTtBQUFBO0FBQUEsSUFFTixNQUFNO0FBQUEsRUFDUjtBQUFBLEVBQ0EsT0FBTztBQUFBLElBQ0wsUUFBUTtBQUFBLEVBQ1Y7QUFBQSxFQUNBLFNBQVM7QUFBQSxJQUNQLE1BQU07QUFBQSxJQUNOLFFBQVE7QUFBQSxNQUNOLGNBQWM7QUFBQSxNQUNkLFVBQVU7QUFBQSxRQUNSLE1BQU07QUFBQSxRQUNOLFlBQVk7QUFBQSxRQUNaLGFBQWE7QUFBQSxRQUNiLGFBQWE7QUFBQSxRQUNiLE9BQU87QUFBQSxVQUNMO0FBQUEsWUFDRSxLQUFLO0FBQUEsWUFDTCxPQUFPO0FBQUEsWUFDUCxNQUFNO0FBQUEsVUFDUjtBQUFBLFVBQ0E7QUFBQSxZQUNFLEtBQUs7QUFBQSxZQUNMLE9BQU87QUFBQSxZQUNQLE1BQU07QUFBQSxVQUNSO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQSxJQUNGLENBQUM7QUFBQSxJQUNELGNBQWMsVUFBVTtBQUFBLEVBQzFCO0FBQUEsRUFDQSxTQUFTO0FBQUEsSUFDUCxPQUFPO0FBQUEsTUFDTCxLQUFLQyxNQUFLLFFBQVEsa0NBQVcsVUFBVTtBQUFBLE1BQ3ZDLFdBQVdBLE1BQUssUUFBUSxrQ0FBVyxVQUFVO0FBQUEsSUFDL0M7QUFBQSxFQUNGO0FBQ0YsQ0FBQzsiLAogICJuYW1lcyI6IFsicGF0aCIsICJfX2Rpcm5hbWUiLCAiZnMiLCAiZnMiLCAiZXhwcmVzc0FwcCIsICJwYXRoIl0KfQo=
