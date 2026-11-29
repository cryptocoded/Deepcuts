import type { NextConfig } from "next";

const config: NextConfig = {
  // PGlite ships WASM and must not be bundled.
  serverExternalPackages: ["@electric-sql/pglite"],
  // Content packs are read from disk at runtime, so make sure they ship with the server build.
  outputFileTracingIncludes: { "/**": ["./content/**/*"] },
};

export default config;
