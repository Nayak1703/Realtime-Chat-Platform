import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    /* config options here */
    reactStrictMode: false,
    allowedDevOrigins: ["192.168.0.113:3000", "localhost:3000"],
    experimental: {
        serverActions: {
            allowedOrigins: ["192.168.0.113:3000", "localhost:3000"],
        },
    },
};

export default nextConfig;
