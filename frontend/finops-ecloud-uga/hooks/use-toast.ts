"use client";

// Minimal toast hook — compatible with the shadcn/ui toaster
// Replace with a real implementation (e.g. sonner) when needed.

import * as React from "react";

const TOAST_LIMIT = 5;
const TOAST_REMOVE_DELAY = 4000;

type ToasterToast = {
  id: string;
  title?: string;
  description?: string;
  variant?: "default" | "destructive";
  open: boolean;
};

type Action =
  | { type: "ADD_TOAST";    toast: ToasterToast }
  | { type: "UPDATE_TOAST"; toast: Partial<ToasterToast> & { id: string } }
  | { type: "DISMISS_TOAST";id?: string }
  | { type: "REMOVE_TOAST"; id?: string };

interface State { toasts: ToasterToast[] }

let count = 0;
function genId() { return String(++count); }

const listeners: Array<(s: State) => void> = [];
let memoryState: State = { toasts: [] };

function dispatch(action: Action) {
  memoryState = reducer(memoryState, action);
  listeners.forEach((l) => l(memoryState));
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "ADD_TOAST":
      return { toasts: [action.toast, ...state.toasts].slice(0, TOAST_LIMIT) };
    case "UPDATE_TOAST":
      return { toasts: state.toasts.map((t) => t.id === action.toast.id ? { ...t, ...action.toast } : t) };
    case "DISMISS_TOAST": {
      const { id } = action;
      if (id) {
        setTimeout(() => dispatch({ type: "REMOVE_TOAST", id }), TOAST_REMOVE_DELAY);
      } else {
        state.toasts.forEach((t) => setTimeout(() => dispatch({ type: "REMOVE_TOAST", id: t.id }), TOAST_REMOVE_DELAY));
      }
      return { toasts: state.toasts.map((t) => (!id || t.id === id) ? { ...t, open: false } : t) };
    }
    case "REMOVE_TOAST":
      return { toasts: action.id ? state.toasts.filter((t) => t.id !== action.id) : [] };
  }
}

type ToastInput = Omit<ToasterToast, "id" | "open">;

function toast(props: ToastInput) {
  const id = genId();
  dispatch({ type: "ADD_TOAST", toast: { ...props, id, open: true } });
  setTimeout(() => dispatch({ type: "DISMISS_TOAST", id }), TOAST_REMOVE_DELAY);
  return { id, dismiss: () => dispatch({ type: "DISMISS_TOAST", id }) };
}

function useToast() {
  const [state, setState] = React.useState<State>(memoryState);
  React.useEffect(() => {
    listeners.push(setState);
    return () => { const i = listeners.indexOf(setState); if (i > -1) listeners.splice(i, 1); };
  }, []);
  return { ...state, toast, dismiss: (id?: string) => dispatch({ type: "DISMISS_TOAST", id }) };
}

export { useToast, toast };
export type { ToasterToast };
