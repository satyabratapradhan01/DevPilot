import { useState, useEffect } from 'react';
import { WebContainer } from '@webcontainer/api';

let webcontainerInstance = null;

/**
 * Custom hook that boots a single WebContainer instance.
 * WebContainers only allow one instance per page, so we use a singleton.
 */
export function useWebContainer() {
  const [webcontainer, setWebcontainer] = useState(null);

  useEffect(() => {
    async function boot() {
      if (!webcontainerInstance) {
        webcontainerInstance = await WebContainer.boot();
      }
      setWebcontainer(webcontainerInstance);
    }
    boot();
  }, []);

  return webcontainer;
}
