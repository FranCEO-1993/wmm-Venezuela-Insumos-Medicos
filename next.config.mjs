import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // This repo lives next to other lockfiles; pin the tracing root to itself.
  outputFileTracingRoot: __dirname,
};

export default nextConfig;
