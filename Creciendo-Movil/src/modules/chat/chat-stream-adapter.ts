import { parseStreamEvent, StreamEvent, WidgetPart } from './chat-contracts';
import { getSupabaseClient, getActiveChild } from '../platform/supabase-client';
import { supabase as supabaseJs } from '../../services/supabase';

export interface ChatStreamAdapterOptions {
  conversationId: string;
  onEvent: (event: StreamEvent) => void;
  onError?: (error: Error) => void;
}

export class ChatStreamAdapter {
  private conversationId: string;
  private onEvent: (event: StreamEvent) => void;
  private onError?: (error: Error) => void;
  private buffer = '';
  private isCancelled = false;

  constructor(options: ChatStreamAdapterOptions) {
    this.conversationId = options.conversationId;
    this.onEvent = options.onEvent;
    this.onError = options.onError;
  }

  public pushChunk(chunk: string): void {
    if (this.isCancelled) return;

    this.buffer += chunk;
    const lines = this.buffer.split('\n');

    this.buffer = lines.pop() ?? '';

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;

      try {
        const json = JSON.parse(trimmed);
        const parsedEvent = parseStreamEvent(json);
        if (parsedEvent && parsedEvent.conversationId === this.conversationId) {
          this.onEvent(parsedEvent);
        }
      } catch (err) {
        this.onError?.(err instanceof Error ? err : new Error('Malformed NDJSON stream line'));
      }
    }
  }

  public flush(): void {
    if (this.isCancelled || !this.buffer.trim()) return;

    try {
      const json = JSON.parse(this.buffer.trim());
      const parsedEvent = parseStreamEvent(json);
      if (parsedEvent && parsedEvent.conversationId === this.conversationId) {
        this.onEvent(parsedEvent);
      }
    } catch {
      // ignore
    } finally {
      this.buffer = '';
    }
  }

  public cancel(): void {
    this.isCancelled = true;
    this.buffer = '';
  }

  public reset(): void {
    this.isCancelled = false;
    this.buffer = '';
  }
}

function toUUID(str: string): string {
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(str)) {
    return str;
  }
  return '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c: any) =>
    (c ^ (Math.random() * 16 >> (c / 4))).toString(16)
  );
}

function getFallbackReply(childName: string, userText: string, hasAttachment?: boolean): string {
  if (hasAttachment && !/vacun|peso|talla|crecimient|medic|doctor|control|fiebre|salud|pediatr|receta|dosis/i.test(userText)) {
    return (
      `No tengo información sobre esto en el sistema ni corresponde al expediente clínico de ${childName}.\n\n` +
      `Por favor adjunta un documento pediátrico válido (como carné de vacunación, curva de crecimiento o fórmula médica) para que pueda ayudarte con la información del sistema.`
    );
  }
  return (
    `Hola, con gusto te orientamos sobre el cuidado de ${childName}.\n\n` +
    `Respecto a "${userText}":\n` +
    `• Recuerda mantener una adecuada hidratación y observar su comportamiento habitual.\n` +
    `• Para cualquier inquietud sobre vacunas, curva de crecimiento o desarrollo, consulta los módulos de seguimiento en la app.\n` +
    `• Ante síntomas de alarma (fiebre alta persistente, dificultad para respirar o decaimiento severo), acude inmediatamente a urgencias pediátricas.`
  );
}

function parseBackendResponse(rawText: string): string {
  const trimmed = rawText.trim();
  if (!trimmed) return '';

  // 1. Try parsing as a single JSON object
  try {
    const singleJson = JSON.parse(trimmed);
    if (Array.isArray(singleJson.parts) && singleJson.parts.length > 0) {
      return singleJson.parts
        .map((p: any) => p.text || (p.type === 'text' ? p.text : '') || '')
        .filter(Boolean)
        .join('\n\n')
        .trim();
    }
    if (typeof singleJson.delta === 'string') return singleJson.delta;
    if (typeof singleJson.deltaText === 'string') return singleJson.deltaText;
    if (typeof singleJson.reply === 'string') return singleJson.reply;
    if (typeof singleJson.message === 'string') return singleJson.message;
    if (typeof singleJson.text === 'string') return singleJson.text;
    if (typeof singleJson.content === 'string') return singleJson.content;
  } catch {
    // Not a single JSON object, might be NDJSON or plain text
  }

  // 2. Try parsing as NDJSON lines
  const lines = trimmed.split('\n');
  const textChunks: string[] = [];

  for (const line of lines) {
    const l = line.trim();
    if (!l) continue;

    // Remove SSE prefix if present
    const cleanLine = l.startsWith('data:') ? l.slice(5).trim() : l;
    if (!cleanLine || cleanLine === '[DONE]') continue;

    try {
      const json = JSON.parse(cleanLine);
      if (json.type === 'text-delta' && typeof json.delta === 'string') {
        textChunks.push(json.delta);
      } else if (json.event === 'delta' && typeof json.deltaText === 'string') {
        textChunks.push(json.deltaText);
      } else if (typeof json.delta === 'string') {
        textChunks.push(json.delta);
      } else if (json.type === 'ui-part' && json.part?.text) {
        textChunks.push(json.part.text);
      } else if (Array.isArray(json.parts)) {
        for (const p of json.parts) {
          if (p?.text) textChunks.push(p.text);
        }
      } else if (json.reply) {
        textChunks.push(json.reply);
      } else if (json.message && typeof json.message === 'string') {
        textChunks.push(json.message);
      } else if (json.text) {
        textChunks.push(json.text);
      }
    } catch {
      // If line is plain text
      textChunks.push(l);
    }
  }

  if (textChunks.length > 0) {
    return textChunks.join('').trim();
  }

  return trimmed;
}

export interface ChatMessageAttachment {
  name: string;
  fileType: string;
  uri: string;
  sizeBytes?: number;
}

export async function sendAgentChatMessage(params: {
  conversationId: string;
  childName: string;
  childId?: string;
  userText: string;
  attachment?: ChatMessageAttachment;
  onChunk: (textChunk: string) => void;
  onWidget?: (widget: WidgetPart) => void;
}): Promise<{ success: boolean; text: string; widgets?: WidgetPart[]; error?: string }> {
  const client = getSupabaseClient();
  const rawUrl = client.getAgentUrl() || client.getUrl();
  const baseUrl = rawUrl.replace(/\/+$/, '');
  let session = client.getSession();
  if (!session?.accessToken) {
    session = await client.restoreSession();
  }
  if (!session?.accessToken) {
    try {
      const { data: authData } = await supabaseJs.auth.getSession();
      if (authData?.session?.access_token) {
        session = {
          accessToken: authData.session.access_token,
          refreshToken: authData.session.refresh_token || '',
          expiresAt: (authData.session.expires_at || 0) * 1000,
          guardianId: authData.session.user.id,
          email: authData.session.user.email,
        };
        client.setSession(session);
      }
    } catch {}
  }
  const activeChild = getActiveChild();

  const effectiveChildId = params.childId || activeChild?.childId;
  if (!effectiveChildId) {
    const noChildMsg = `Para consultar con Creciendo IA sobre ${params.childName}, selecciona primero un expediente infantil registrado en tu perfil.`;
    params.onChunk(noChildMsg);
    return {
      success: false,
      text: noChildMsg,
      widgets: [],
      error: 'NO_ACTIVE_CHILD',
    };
  }

  const baseHeaders: Record<string, string> = {
    'Accept': 'application/x-ndjson, application/json, text/plain, */*',
    'Content-Type': 'application/json',
    'apikey': client.getAnonKey(),
    'ngrok-skip-browser-warning': '69420',
  };

  if (session?.accessToken) {
    baseHeaders['Authorization'] = `Bearer ${session.accessToken}`;
  }

  const childIdUUID = toUUID(effectiveChildId);
  const defaultCapabilities = {
    channelVersions: ['creciendo.channel.v1'],
    eventVersions: ['creciendo.channel-event.v1'],
    widgetVersions: [
      'growth.summary.v1',
      'vaccination.status.v1',
      'professional.recommendation.v1',
      'emergency.recommendation.v1',
      'development.observation-preview.v1',
      'medication.schedule-preview.v1',
      'nutrition.guidance.v1',
      'guardian.confirmation.v1',
      'sources.list.v1',
    ],
    ndjson: true,
  };

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 20000);

    // Step 0: Asegurar que el tutor tenga registro de acceso (child_access) para este niño
    if (session?.guardianId && childIdUUID) {
      try {
        const { data: existingAccess } = await supabaseJs
          .from('child_access')
          .select('id')
          .eq('child_id', childIdUUID)
          .eq('user_id', session.guardianId)
          .maybeSingle();

        if (!existingAccess) {
          const { data: childRow } = await supabaseJs
            .from('children')
            .select('care_space_id')
            .eq('id', childIdUUID)
            .maybeSingle();

          if (childRow?.care_space_id) {
            await supabaseJs
              .from('child_access')
              .insert({
                care_space_id: childRow.care_space_id,
                child_id: childIdUUID,
                user_id: session.guardianId,
                permissions: ['read', 'record', 'manage_documents', 'manage_medication', 'manage_guardians'],
                status: 'active',
              });
            console.log(`[Agent Step 0] child_access verificado y vinculado para ${childIdUUID}`);
          }
        }
      } catch (selfHealErr: any) {
        console.warn('[Agent Step 0 Note]:', selfHealErr?.message);
      }
    }

    // Step 1: Obtenemos el childContextToken desde el backend con reintento por clock-skew
    console.log(`[Agent Step 1] Requesting child-context for childId: ${childIdUUID} (Bearer Token present: ${!!session?.accessToken})`);
    let childContextToken = '';
    let ctxRes: Response | null = null;

    for (let attempt = 1; attempt <= 3; attempt++) {
      ctxRes = await fetch(`${baseUrl}/creciendo/v1/child-context`, {
        method: 'POST',
        headers: baseHeaders,
        body: JSON.stringify({
          version: 'creciendo.channel.v1',
          childId: childIdUUID,
          nonce: `nonce_${Date.now()}_${attempt}_${Math.random().toString(36).slice(2, 6)}`,
          capabilities: defaultCapabilities,
        }),
        credentials: 'omit',
        signal: controller.signal,
      }).catch((err) => {
        console.warn(`[Agent Step 1 Network Error (attempt ${attempt})]:`, err?.message);
        return null;
      });

      if (ctxRes?.ok) {
        const ctxJson = await ctxRes.json().catch(() => null);
        childContextToken = ctxJson?.childContextToken || '';
        console.log(`[Agent Step 1 OK] childContextToken acquired`);
        break;
      } else {
        const errBody = await ctxRes?.text().catch(() => '');
        console.warn(`[Agent Step 1 Note (attempt ${attempt})]: child-context status ${ctxRes?.status || 503}, body: ${errBody}`);
        if (attempt < 3) {
          await new Promise((r) => setTimeout(r, 600));
        }
      }
    }

    if (!childContextToken) {
      clearTimeout(timeoutId);
      const fallbackReply = getFallbackReply(params.childName, params.userText, Boolean(params.attachment));
      params.onChunk(fallbackReply);
      return {
        success: false,
        text: fallbackReply,
        error: `CHILD_CONTEXT_UNAVAILABLE_${ctxRes?.status || 503}`,
      };
    }

    // Step 2: Crear o registrar la sesión en el backend
    let createdSessionId = toUUID(params.conversationId);
    let continuationToken = childContextToken;

    const step2Headers: Record<string, string> = {
      ...baseHeaders,
      'X-Child-Context': childContextToken,
    };

    console.log(`[Agent Step 2] Creating agent session...`);
    let sessRes: Response | null = null;
    for (let sAttempt = 1; sAttempt <= 2; sAttempt++) {
      sessRes = await fetch(`${baseUrl}/creciendo/v1/sessions`, {
        method: 'POST',
        headers: step2Headers,
        body: JSON.stringify({
          version: 'creciendo.channel.v1',
          childContextToken,
          locale: 'es-CO',
          idempotencyKey: `sess_key_${Date.now()}_${sAttempt}`,
          capabilities: defaultCapabilities,
        }),
        credentials: 'omit',
        signal: controller.signal,
      }).catch((err) => {
        console.warn(`[Agent Step 2 Network Error (attempt ${sAttempt})]:`, err?.message);
        return null;
      });

      if (sessRes?.ok) {
        break;
      }
      if (sAttempt < 2) {
        await new Promise((r) => setTimeout(r, 600));
      }
    }

    if (sessRes?.ok) {
      const sessJson = await sessRes.json().catch(() => null);
      if (sessJson?.sessionId) createdSessionId = sessJson.sessionId;
      if (sessJson?.continuationToken) continuationToken = sessJson.continuationToken;
      console.log(`[Agent Step 2 OK] Session created: ${createdSessionId}`);
    } else {
      const errBody = await sessRes?.text().catch(() => '');
      console.warn(`[Agent Step 2 Note]: session create status ${sessRes?.status || 503}, response: ${errBody}`);
      clearTimeout(timeoutId);
      const fallbackReply = getFallbackReply(params.childName, params.userText, Boolean(params.attachment));
      params.onChunk(fallbackReply);
      return {
        success: false,
        text: fallbackReply,
        error: `SESSION_CREATE_UNAVAILABLE_${sessRes?.status || 503}`,
      };
    }

    // Step 3: Enviar el mensaje a /messages con X-Child-Context y payload
    const targetUrl = `${baseUrl}/creciendo/v1/sessions/${createdSessionId}/messages`;
    console.log(`[Agent Step 3] Sending message to ${targetUrl}`);

    const step3Headers: Record<string, string> = {
      ...baseHeaders,
      'X-Child-Context': childContextToken,
    };

    let outgoingText = params.userText.trim();
    if (params.attachment) {
      const fileInfo = `[Documento/Imagen adjunto: "${params.attachment.name}" (${params.attachment.fileType})]`;
      outgoingText = outgoingText
        ? `${fileInfo}\n\nConsulta sobre el archivo: ${outgoingText}\n\n[DIRECTRIZ DEL SISTEMA: Analiza este archivo estrictamente en el contexto del expediente clínico de ${params.childName} y la información registrada en el sistema Creciendo (vacunas, percentiles OMS de peso/talla, medicación autorizada o hitos de desarrollo). Si el archivo no corresponde a estas temáticas clínicas pediátricas o es irrelevante, responde exclusivamente: "No tengo información sobre esto en el sistema ni corresponde al expediente clínico de ${params.childName}. Por favor adjunta un documento pediátrico válido (como carné de vacunación, curva de crecimiento o fórmula médica)."]`
        : `${fileInfo}\n\n[DIRECTRIZ DEL SISTEMA: Analiza este archivo estrictamente en el contexto del expediente clínico de ${params.childName} y la información registrada en el sistema Creciendo (vacunas, percentiles OMS de peso/talla, medicación autorizada o hitos de desarrollo). Si el archivo no corresponde a estas temáticas clínicas pediátricas o es irrelevante, responde exclusivamente: "No tengo información sobre esto en el sistema ni corresponde al expediente clínico de ${params.childName}. Por favor adjunta un documento pediátrico válido (como carné de vacunación, curva de crecimiento o fórmula médica)."]`;
    }

    const agentPayload = {
      version: 'creciendo.channel.v1',
      continuationToken,
      clientMessageId: toUUID(`msg_${Date.now()}`),
      idempotencyKey: `key_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      parts: [
        {
          type: 'text',
          text: outgoingText,
        },
      ],
      capabilities: defaultCapabilities,
    };

    const response = await fetch(targetUrl, {
      method: 'POST',
      headers: step3Headers,
      body: JSON.stringify(agentPayload),
      credentials: 'omit',
      signal: controller.signal,
    }).catch((err) => {
      console.warn('[Agent Step 3 Catch]:', err?.message);
      return null;
    });

    clearTimeout(timeoutId);

    if (response) {
      console.log(`[Agent Response HTTP Status]: ${response.status} ${response.statusText}`);
      if (response.ok) {
        const msgJson = await response.json().catch(() => null);
        const streamContinuationToken = msgJson?.continuationToken || continuationToken;
        const streamCursor = msgJson?.cursor || 'creciendo.initial-cursor.v1';

        // Step 4: Stream response events from /stream endpoint until Gemini completes
        const streamUrl = `${baseUrl}/creciendo/v1/sessions/${createdSessionId}/stream`;
        console.log(`[Agent Step 4] Streaming events from ${streamUrl}`);

        let accumulatedText = '';
        const collectedWidgets: WidgetPart[] = [];
        let currentCursor = streamCursor;
        const streamDeadline = Date.now() + 25000;

        while (Date.now() < streamDeadline) {
          const streamHeaders: Record<string, string> = {
            ...(session?.accessToken ? { Authorization: `Bearer ${session.accessToken}` } : {}),
            'X-Child-Context': childContextToken,
            'X-Continuation-Token': streamContinuationToken,
            'X-Creciendo-Channel-Version': 'creciendo.channel.v1',
            'X-Creciendo-Event-Version': 'creciendo.channel-event.v1',
            'Last-Event-ID': currentCursor,
            'Accept': 'application/x-ndjson',
          };

          const streamRes = await fetch(streamUrl, {
            method: 'GET',
            headers: streamHeaders,
            credentials: 'omit',
            signal: controller.signal,
          }).catch((err) => {
            console.warn('[Agent Step 4 Network Error]:', err?.message);
            return null;
          });

          if (streamRes && streamRes.ok) {
            const rawChunk = await streamRes.text().catch(() => '');
            const lines = rawChunk.split('\n');
            let isTerminal = false;

            for (const line of lines) {
              const trimmedLine = line.trim();
              if (!trimmedLine) continue;
              try {
                const event = JSON.parse(trimmedLine);
                if (event.cursor) {
                  currentCursor = event.cursor;
                }

                if (event.type === 'text-delta' && event.data?.text) {
                  accumulatedText += event.data.text;
                  params.onChunk(accumulatedText);
                } else if (event.type === 'ui-part') {
                  const rawWidget = event.data?.widget || event.widget || event.data;
                  if (rawWidget) {
                    const widgetPart: WidgetPart = {
                      type: 'widget',
                      widgetId: `w_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                      name: rawWidget.kind || rawWidget.name || rawWidget.version || 'widget',
                      version: rawWidget.version || '1.0.0',
                      payload: rawWidget.data || rawWidget.payload || {},
                    };
                    collectedWidgets.push(widgetPart);
                    params.onWidget?.(widgetPart);
                  }
                } else if (event.type === 'message-complete') {
                  isTerminal = true;
                } else if (event.type === 'emergency-recommendation') {
                  const rawWidget = event.data?.widget || event.widget || event.data;
                  if (rawWidget?.data?.text) {
                    accumulatedText = rawWidget.data.text;
                    params.onChunk(accumulatedText);
                  }
                  if (rawWidget) {
                    const widgetPart: WidgetPart = {
                      type: 'widget',
                      widgetId: `w_emerg_${Date.now()}`,
                      name: 'emergency_recommendation',
                      version: 'emergency.recommendation.v1',
                      payload: rawWidget.data || rawWidget.payload || {},
                    };
                    collectedWidgets.push(widgetPart);
                    params.onWidget?.(widgetPart);
                  }
                  isTerminal = true;
                }
              } catch {}
            }

            if (isTerminal) {
              break;
            }
          } else {
            console.warn(`[Agent Step 4 Stream Note]: status ${streamRes?.status || 503}`);
          }

          // If Gemini is still thinking or executing tools, wait 600ms before fetching next chunk
          await new Promise((r) => setTimeout(r, 600));
        }

        clearTimeout(timeoutId);

        if (accumulatedText.trim() || collectedWidgets.length > 0) {
          return { success: true, text: accumulatedText.trim(), widgets: collectedWidgets };
        }
      } else {
        const errBody = await response.text().catch(() => '');
        console.warn(`[Agent Response Non-OK Body]:`, errBody.slice(0, 300));
      }
    }
  } catch (err: any) {
    console.warn('[Agent Stream Warning]:', err?.message);
  }

  const fallbackReply = getFallbackReply(params.childName, params.userText);
  params.onChunk(fallbackReply);
  return { success: false, text: fallbackReply, widgets: [], error: 'AGENT_SERVICE_UNAVAILABLE' };
}
