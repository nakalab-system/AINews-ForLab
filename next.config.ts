import type {NextConfig} from 'next';
const config:NextConfig={devIndicators:false,turbopack:{root:process.cwd()},outputFileTracingExcludes:{'*':['./.lab-data/**/*','./.video-data/**/*','./.env*']}};
export default config;
