/** @type {import('next').NextConfig} */
const nextConfig = {
  // Keep native/optional-dep packages external to the server bundle.
  serverExternalPackages: ["@libsql/client", "libsql", "@anthropic-ai/sdk"],
};

export default nextConfig;
