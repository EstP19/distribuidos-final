export interface ChildSwitchParams {
  previousChildId: string | null;
  nextChildId: string;
  activeConversationId?: string | null;
  cancelActiveStream?: (conversationId: string, reason: 'child_switch') => void;
  clearActiveSession?: () => void;
  clearDraft?: () => void;
}

export interface ChildSwitchResult {
  switched: boolean;
  targetChildId: string;
}

export function handleActiveChildSwitch(params: ChildSwitchParams): ChildSwitchResult {
  if (params.previousChildId === params.nextChildId) {
    return { switched: false, targetChildId: params.nextChildId };
  }

  // Cancel active streaming on previous child's conversation
  if (params.activeConversationId && params.cancelActiveStream) {
    params.cancelActiveStream(params.activeConversationId, 'child_switch');
  }

  // Clear active session selection and local draft state
  params.clearActiveSession?.();
  params.clearDraft?.();

  return {
    switched: true,
    targetChildId: params.nextChildId,
  };
}
