import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
    const baseUrl = "https://allamericanboutique.com";

    return {
        rules: [
            {
                userAgent: "*",
                allow: "/",
                disallow: [
                    "/admin/",
                    "/auth/",
                    "/api/",
                    "/login",
                    "/register",
                    "/account/",
                    "/checkout/",
                    "/cart",
                ],
            },
        ],
        sitemap: `${baseUrl}/sitemap.xml`,
    };
}
