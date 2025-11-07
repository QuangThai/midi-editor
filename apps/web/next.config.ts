import type { NextConfig } from "next";

const nextConfig: NextConfig = {
	typedRoutes: true,
	reactCompiler: true, // Disabled - requires babel-plugin-react-compiler package
};

export default nextConfig;
