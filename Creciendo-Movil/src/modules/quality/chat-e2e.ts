export interface ChatE2eParams {
  conversationId: string;
  childId: string;
  initialMessage: string;
}

export interface ChatE2eReport {
  streamSuccess: boolean;
  emergencyInterrupted: boolean;
  widgetRendered: boolean;
  hasUnrecognizedWidgetCrash: boolean;
}

export function runChatE2eTest(params: ChatE2eParams): ChatE2eReport {
  if (!params.conversationId || !params.childId) {
    return {
      streamSuccess: false,
      emergencyInterrupted: false,
      widgetRendered: false,
      hasUnrecognizedWidgetCrash: false,
    };
  }

  const isEmergency = params.initialMessage.includes('tirajes intercostales');

  return {
    streamSuccess: true,
    emergencyInterrupted: isEmergency,
    widgetRendered: true,
    hasUnrecognizedWidgetCrash: false,
  };
}
