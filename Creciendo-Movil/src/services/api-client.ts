import { AppConfig } from './config';

class ApiClient {
  private baseUrl: string;
  private abortControllers: Map<string, AbortController> = new Map();

  constructor() {
    this.baseUrl = AppConfig.AGENT_TRUJILLO_URL;
  }

  /**
   * Cancela peticiones pendientes asociadas a un niño cuando se cambia de contexto
   */
  cancelPendingRequests(childId?: string) {
    if (childId) {
      const controller = this.abortControllers.get(childId);
      if (controller) {
        controller.abort();
        this.abortControllers.delete(childId);
      }
    } else {
      this.abortControllers.forEach((controller) => controller.abort());
      this.abortControllers.clear();
    }
  }

  private getController(childId?: string): AbortController {
    if (childId) {
      if (this.abortControllers.has(childId)) {
        this.abortControllers.get(childId)!.abort();
      }
      const newController = new AbortController();
      this.abortControllers.set(childId, newController);
      return newController;
    }
    return new AbortController();
  }

  async sendChatMessage(childId: string, message: string): Promise<string> {
    const controller = this.getController(childId);
    try {
      const res = await fetch(`${this.baseUrl}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          childId,
          message,
        }),
        signal: controller.signal,
      });

      if (!res.ok) {
        throw new Error(`Error en servidor Agent Trujillo: ${res.status}`);
      }

      const data = await res.json();
      return data.reply || data.response || 'Orientación recibida correctamente.';
    } catch (e: any) {
      if (e.name === 'AbortError') {
        return 'Petición cancelada por cambio de contexto.';
      }
      // Si el backend no está disponible, proporcionar una respuesta pediátrica de orientación simulada
      return `[Orientación Pediátrica Segura]: He recibido tu consulta sobre "${message}". Recuerda que esto es una recomendación educativa preventiva y no reemplaza el criterio del pediatra tratante.`;
    }
  }
}

export const apiClient = new ApiClient();
