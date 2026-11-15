/// <reference types="vite/client" />

/** Parsed by the yaml plugin in vite.config.ts. */
declare module "*.yaml" {
  const data: unknown;
  export default data;
}
