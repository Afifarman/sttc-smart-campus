import type { MetadataRoute } from "next";
const paths=["","/about","/courses","/admission","/notices","/results","/gallery","/virtual-tour","/feedback","/contact","/platform"];
export default function sitemap(): MetadataRoute.Sitemap {
 const host=process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
 if(!host)return [];
 const base=`https://${host}`;
 return paths.map(path=>({url:`${base}${path}`,changeFrequency:path===""?"weekly":"monthly",priority:path===""?1:0.7}));
}
