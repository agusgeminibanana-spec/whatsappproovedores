
import makeWASocket, { DisconnectReason, proto, initAuthCreds, BufferJSON } from '@whiskeysockets/baileys';
import { Boom } from '@hapi/boom';
import { getMessageContent } from '../../shared/utils.js';

let socket;
let qrCode;
let connectionStatus = 'loading';

async function useFirestoreAuthState(firestore) {
  const collection = firestore.collection('whatsapp_auth_sessions');
  const docRef = collection.doc('singleton_session');

  const writeData = async (data, id) => {
    const docId = id.replace(/\//g, '--').replace(/\./g, '__');
    const subcollection = docRef.collection('creds');
    return subcollection.doc(docId).set({ data: JSON.stringify(data, BufferJSON.replacer) });
  };

  const readData = async (id) => {
    try {
      const docId = id.replace(/\//g, '--').replace(/\./g, '__');
      const doc = await docRef.collection('creds').doc(docId).get();
      if (!doc.exists) return null;
      const data = doc.data()?.data;
      return JSON.parse(data, BufferJSON.reviver);
    } catch (error) {
      console.error('Failed to read auth data from Firestore:', error);
      return null;
    }
  };

  const removeData = async (id) => {
    try {
        const docId = id.replace(/\//g, '--').replace(/\./g, '__');
        await docRef.collection('creds').doc(docId).delete();
    } catch (error) {
        console.error('Failed to remove auth data from Firestore:', error);
    }
  };

  const creds = await readData('creds') || initAuthCreds();

  return {
    state: {
      creds,
      keys: {
        get: async (type, ids) => {
          const data = {};
          await Promise.all(
            ids.map(async (id) => {
              let value = await readData(`${type}-${id}`);
              if (type === 'app-state-sync-key') {
                value = proto.Message.AppStateSyncKeyData.fromObject(value);
              }
              data[id] = value;
            })
          );
          return data;
        },
        set: async (data) => {
          const tasks = [];
          for (const category in data) {
            for (const id in data[category]) {
              const value = data[category][id];
              const file = `${category}-${id}`;
              tasks.push(value ? writeData(value, file) : removeData(file));
            }
          }
          await Promise.all(tasks);
        },
      },
    },
    saveCreds: () => writeData(creds, 'creds'),
  };
}

async function connectToWhatsApp(firestore) {
  connectionStatus = 'loading';
  qrCode = undefined;

  const { state, saveCreds } = await useFirestoreAuthState(firestore);

  socket = makeWASocket({
    auth: state,
    printQRInTerminal: false,
  });

  socket.ev.on('chats.upsert', async (chats) => {
    const batch = firestore.batch();
    for (const chat of chats) {
      const chatRef = firestore.collection('chats').doc(chat.id);
      const plainChat = JSON.parse(JSON.stringify(chat));
      batch.set(chatRef, plainChat, { merge: true });
    }
    await batch.commit();
  });

  socket.ev.on('messages.upsert', async ({ messages: newMessages }) => {
    const batch = firestore.batch();
    for (const msg of newMessages) {
      if (!msg.key.remoteJid) continue;
      const chatId = msg.key.remoteJid;
      const chatRef = firestore.collection('chats').doc(chatId);
      const msgRef = firestore.collection('messages').doc(chatId).collection('msgs').doc(msg.key.id);
      
      const plainMsg = JSON.parse(JSON.stringify(msg));
      batch.set(msgRef, plainMsg);

      const lastMessageText = getMessageContent(msg.message);
      const lastMessageTimestamp = typeof msg.messageTimestamp === 'number' ? msg.messageTimestamp : Date.now() / 1000;
      batch.set(chatRef, { lastMessageText, conversationTimestamp: lastMessageTimestamp }, { merge: true });
    }
    await batch.commit();
  });

  socket.ev.on('connection.update', (update) => {
    const { connection, lastDisconnect, qr } = update;
    qrCode = qr;

    if (connection === 'close') {
      const statusCode = lastDisconnect?.error?.output?.statusCode;

      if (statusCode === DisconnectReason.connectionReplaced) {
        console.log('Connection conflict. Another session is active.');
        connectionStatus = 'conflict';
        return; 
      }

      const shouldReconnect = statusCode !== DisconnectReason.loggedOut;
      console.log('Connection closed, reconnecting:', shouldReconnect);
      if (shouldReconnect) {
        connectToWhatsApp(firestore);
      } else {
        console.log('Logged out, session will be cleared on next init.');
        connectionStatus = 'stopped';
      }
    } else {
      connectionStatus = connection;
      if (connection === 'open') {
        console.log('Conexión con WhatsApp establecida.');
      }
    }
  });

  socket.ev.on('creds.update', saveCreds);
}

function getStatus() {
  return { status: connectionStatus, qr: qrCode };
}

async function clearSession(firestore) {
  try {
    const docRef = firestore.collection('whatsapp_auth_sessions').doc('singleton_session');
    const collections = await docRef.listCollections();
    for (const collection of collections) {
      const snapshot = await collection.get();
      if (!snapshot.empty) {
        const batch = firestore.batch();
        snapshot.docs.forEach(doc => batch.delete(doc.ref));
        await batch.commit();
      }
    }
    await docRef.delete();
    console.log('Firestore session data cleared successfully.');
  } catch (error) {
    console.error('CRITICAL: Failed to clear session from Firestore.', error);
    throw error;
  }
}

async function logout(firestore) {
    if (socket) {
        console.log('Starting graceful logout...');
        // Remove all listeners to prevent any lingering processes
        socket.ev.removeAllListeners();
        try {
            // End the socket connection without logging out from the phone
            socket.end(new Error('Connection closed for reinitialization'));
            console.log('Socket connection ended.');
        } catch (error) {
            console.error('Error during socket.end():', error);
        }
        socket = undefined;
    }
    await clearSession(firestore);
    connectionStatus = 'stopped';
    qrCode = undefined;
}

async function reinitialize(firestore) {
  console.log('Reinitializing WhatsApp connection...');
  await logout(firestore);
  // Add a small delay to ensure all cleanup operations are complete
  await new Promise(resolve => setTimeout(resolve, 100));
  connectToWhatsApp(firestore);
}

function getSocket() {
  return socket;
}

export { connectToWhatsApp, getStatus, reinitialize, getSocket, logout };
