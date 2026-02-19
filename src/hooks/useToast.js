import { useState } from "react";

export function useToast(duration = 2500) {
  const [toast, setToast] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), duration);
  };

  return [toast, showToast];
}
