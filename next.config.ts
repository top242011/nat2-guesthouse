import type { NextConfig } from "next";
import { site } from "./src/config/property";

const config: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath: site.basePath,
  images: { unoptimized: true },
  experimental: { globalNotFound: true, inlineCss: true },
};

export default config;
