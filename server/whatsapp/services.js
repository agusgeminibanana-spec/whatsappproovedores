

// Función principal para obtener y formatear los chats desde Firestore
export async function getFormattedChats(firestore) {
  try {
    const chatsSnapshot = await firestore.collection('chats').get();
    if (chatsSnapshot.empty) {
      console.log('No se encontraron chats en Firestore.');
      return [];
    }

    const chatList = chatsSnapshot.docs.map(doc => {
      const chat = doc.data();
      const timestamp = new Date((chat.conversationTimestamp || 0) * 1000);
      const timeString = !chat.conversationTimestamp || isNaN(timestamp.getTime()) ? '' : timestamp.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });

      return {
        id: chat.id,
        name: chat.name || chat.id.split('@')[0],
        avatar: (chat.name || 'C').charAt(0).toUpperCase(),
        lastMessage: chat.lastMessageText || 'No hay mensajes aún',
        timestamp: timeString,
        unread: chat.unreadCount || 0,
      };
    });

    // Ordenar los chats por el timestamp más reciente
    return chatList.sort((a, b) => {
      const chatA = chatsSnapshot.docs.find(doc => doc.id === a.id)?.data();
      const chatB = chatsSnapshot.docs.find(doc => doc.id === b.id)?.data();
      return (chatB?.conversationTimestamp || 0) - (chatA?.conversationTimestamp || 0);
    });

  } catch (error) {
    console.error("Error al obtener los chats desde Firestore:", error);
    return []; // Devolver un array vacío en caso de error
  }
}
