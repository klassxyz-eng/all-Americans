import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "About Us",
    description:
        "Learn about All American Boutique — our story, mission, and commitment to luxury fashion for the modern woman. Located in Richmond, Virginia.",
    alternates: {
        canonical: "https://allamericanboutique.com/about",
    },
    openGraph: {
        title: "About All American Boutique",
        description:
            "Learn about All American Boutique — our story, mission, and commitment to luxury fashion.",
        url: "https://allamericanboutique.com/about",
    },
};

export default function AboutLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <>{children}</>;
}
