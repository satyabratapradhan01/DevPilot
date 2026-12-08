import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

/**
 * The editor runs projects in a WebContainer, which needs cross-origin isolation.
 * Only /editor and /preview get these headers: on other pages they would block third-party
 * scripts and frames such as Razorpay Checkout. Production hosting must do the same.
 */
const isolateEditor = () => {
  const middleware = (req, res, next) => {
    // /preview frames the editor's running app in its own tab, so it needs the same isolation.
    if (/^\/(editor|preview)(\/|\?|$)/.test(req.url)) {
      res.setHeader("Cross-Origin-Embedder-Policy", "require-corp");
      res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
    }
    next();
  };
  return {
    name: "isolate-editor",
    configureServer(server) {
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware);
    },
  };
};

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), isolateEditor()],
});
