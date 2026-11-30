export type DialogAction = {
  text?: string;
  style?: 'default' | 'cancel' | 'destructive';
  onPress?: () => void | Promise<void>;
};

type Dialog = {
  title: string;
  message?: string;
  actions: readonly DialogAction[];
};

let queue: readonly Dialog[] = [];
let surfaces: readonly symbol[] = [];
let snapshot = { dialog: undefined as Dialog | undefined, surface: undefined as symbol | undefined };
const listeners = new Set<() => void>();

function publish() {
  snapshot = { dialog: queue[0], surface: surfaces[surfaces.length - 1] };
  for (const listener of listeners) listener();
}

export const AppAlert = {
  alert(title: string, message?: string, actions?: readonly DialogAction[]) {
    queue = [...queue, { title, message, actions: actions?.length ? actions : [{ text: 'Entendido' }] }];
    publish();
  },
};

export const dialogStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => { listeners.delete(listener); };
  },
  getSnapshot: () => snapshot,
  attach(surface: symbol) {
    surfaces = [...surfaces, surface];
    publish();
    return () => {
      surfaces = surfaces.filter(id => id !== surface);
      publish();
    };
  },
  close(dialog: Dialog, action?: DialogAction) {
    if (queue[0] !== dialog) return;
    queue = queue.slice(1);
    publish();
    void action?.onPress?.();
  },
  reset() {
    queue = [];
    publish();
  },
};
