import { StorageService } from '../../services/storage';
import { Conversation, Message } from './chat-contracts';

const CONVERSATIONS_KEY_PREFIX = 'chat_conversations_child_';
const MESSAGES_KEY_PREFIX = 'chat_messages_sess_';

export class ChatHistoryStorage {
  private static getConversationsKey(childId: string): string {
    return `${CONVERSATIONS_KEY_PREFIX}${childId}`;
  }

  private static getMessagesKey(sessionId: string): string {
    return `${MESSAGES_KEY_PREFIX}${sessionId}`;
  }

  /**
   * Obtiene todas las conversaciones almacenadas para un niño específico.
   */
  public static async getConversations(childId: string): Promise<Conversation[]> {
    if (!childId) return [];
    try {
      const key = this.getConversationsKey(childId);
      const list = await StorageService.getItem<Conversation[]>(key);
      if (!Array.isArray(list)) return [];
      return list.sort((a, b) => {
        if (a.isPinned && !b.isPinned) return -1;
        if (!a.isPinned && b.isPinned) return 1;
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      });
    } catch (err) {
      console.warn('[ChatHistoryStorage.getConversations error]:', err);
      return [];
    }
  }

  /**
   * Guarda o actualiza una conversación y su lista de mensajes.
   */
  public static async saveConversation(
    childId: string,
    conversation: Conversation,
    messages: Message[]
  ): Promise<void> {
    if (!childId || !conversation?.id) return;
    try {
      // 1. Guardar mensajes de la sesión
      const msgKey = this.getMessagesKey(conversation.id);
      await StorageService.setItem(msgKey, messages);

      // 2. Actualizar lista de conversaciones del niño
      const convsKey = this.getConversationsKey(childId);
      const currentList = await this.getConversations(childId);

      const existingIndex = currentList.findIndex((c) => c.id === conversation.id);
      const updatedConv: Conversation = {
        ...conversation,
        updatedAt: new Date().toISOString(),
        lastMessageSnippet:
          messages.length > 0
            ? messages[messages.length - 1].parts
                .filter((p) => p.type === 'text')
                .map((p: any) => p.text)
                .join(' ')
                .slice(0, 80)
            : conversation.lastMessageSnippet,
      };

      let newList: Conversation[];
      if (existingIndex >= 0) {
        newList = [...currentList];
        newList[existingIndex] = updatedConv;
      } else {
        newList = [updatedConv, ...currentList];
      }

      await StorageService.setItem(convsKey, newList);
    } catch (err) {
      console.warn('[ChatHistoryStorage.saveConversation error]:', err);
    }
  }

  /**
   * Carga los mensajes de una conversación dada.
   */
  public static async getMessages(sessionId: string): Promise<Message[]> {
    if (!sessionId) return [];
    try {
      const key = this.getMessagesKey(sessionId);
      const list = await StorageService.getItem<Message[]>(key);
      return Array.isArray(list) ? list : [];
    } catch (err) {
      console.warn('[ChatHistoryStorage.getMessages error]:', err);
      return [];
    }
  }

  /**
   * Elimina una conversación y sus mensajes para un niño.
   */
  public static async deleteConversation(childId: string, conversationId: string): Promise<void> {
    if (!childId || !conversationId) return;
    try {
      // 1. Eliminar mensajes
      const msgKey = this.getMessagesKey(conversationId);
      await StorageService.removeItem(msgKey);

      // 2. Eliminar de la lista de conversaciones
      const convsKey = this.getConversationsKey(childId);
      const currentList = await this.getConversations(childId);
      const filtered = currentList.filter((c) => c.id !== conversationId);
      await StorageService.setItem(convsKey, filtered);
    } catch (err) {
      console.warn('[ChatHistoryStorage.deleteConversation error]:', err);
    }
  }

  /**
   * Elimina todo el historial de conversaciones de un niño.
   */
  public static async clearChildHistory(childId: string): Promise<void> {
    if (!childId) return;
    try {
      const currentList = await this.getConversations(childId);
      for (const conv of currentList) {
        await StorageService.removeItem(this.getMessagesKey(conv.id));
      }
      await StorageService.removeItem(this.getConversationsKey(childId));
    } catch (err) {
      console.warn('[ChatHistoryStorage.clearChildHistory error]:', err);
    }
  }
}
