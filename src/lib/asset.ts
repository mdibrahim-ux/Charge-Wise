/** Resolve a file in /public against Vite's base URL (works for sub-path and CDN deployments). */
export const asset = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\//, "")}`;

/** Pathname of the deployment base, e.g. "/" or "/app/". */
export const basePath = () => {
  try {
    return new URL(import.meta.env.BASE_URL, window.location.href).pathname;
  } catch {
    return "/";
  }
};
