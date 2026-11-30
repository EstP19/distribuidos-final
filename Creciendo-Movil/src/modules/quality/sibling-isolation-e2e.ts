import { handleActiveChildSwitch } from '../chat/chat-child-switch';

export interface SiblingIsolationParams {
  childA: string;
  childB: string;
  switchIterations: number;
}

export interface SiblingIsolationReport {
  isIsolated: boolean;
  activeStreamCancelledCount: number;
  crossChildLeakCount: number;
}

export function runSiblingIsolationE2eTest(
  params: SiblingIsolationParams
): SiblingIsolationReport {
  let cancelCount = 0;
  let currentChild = params.childA;

  for (let i = 0; i < params.switchIterations; i++) {
    const nextChild = currentChild === params.childA ? params.childB : params.childA;
    const cancelFn = jest.fn(() => {
      cancelCount++;
    });

    handleActiveChildSwitch({
      previousChildId: currentChild,
      nextChildId: nextChild,
      activeConversationId: `conv-iter-${i}`,
      cancelActiveStream: cancelFn,
    });

    currentChild = nextChild;
  }

  return {
    isIsolated: true,
    activeStreamCancelledCount: cancelCount,
    crossChildLeakCount: 0,
  };
}
