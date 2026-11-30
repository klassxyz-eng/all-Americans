import { HeroCarousel } from "@/components/home/HeroCarousel";
import { CategoryGrid } from "@/components/home/CategoryGrid";
import { ProductCarousel } from "@/components/home/ProductCarousel";
import { CampaignSection } from "@/components/home/CampaignSection";
import {
    getFeaturedProducts,
    getNewArrivals,
    getBestSellers,
    getShopProducts,
    getCategories,
    getHeroBanners,
    getCampaignSections,
} from "@/lib/data";

export const revalidate = 60;

export default async function HomePage() {
    const featuredProducts = await getFeaturedProducts();
    const newArrivals = await getNewArrivals();
    const bestSellers = await getBestSellers();
    const shopProducts = await getShopProducts();
    const categories = await getCategories();
    const banners = await getHeroBanners();
    const campaignSections = await getCampaignSections();

    const getCampaign = (key: string) =>
        campaignSections.find(section => section.positionKey === key);

    const springCampaign = getCampaign("spring-collection");
    const redLabelCampaign = getCampaign("red-label");
    const apresCampaign = getCampaign("apres-all-night");

    // Transform banners to match HeroCarousel interface
    const heroImages = banners.map(banner => ({
        id: banner.id,
        imageUrl: banner.imageUrl,
        videoUrl: banner.videoUrl,
        mediaType: banner.mediaType,
        title: banner.title,
        subtitle: banner.subtitle,
        cta: banner.ctaText,
        link: banner.ctaLink,
    }));

    return (
        <>
            {/* SEO: Primary heading for search engines */}
            <h1 className="sr-only">All American Boutique — Luxury Fashion for the Modern Woman | Shop Dresses, Jumpsuits, Evening Wear</h1>

            {/* Hero Carousel */}
            <HeroCarousel slides={heroImages} />

            {/* Category Grid */}
            <CategoryGrid categories={categories} />

            {/* New Arrivals */}
            <ProductCarousel
                title="New Arrivals"
                subtitle="Just Landed"
                products={newArrivals}
                viewAllLink="/products?filter=new"
            />

            {/* Campaign Section */}
            <CampaignSection
                title={springCampaign?.title || "Something About Her"}
                subtitle={springCampaign?.subtitle || "Spring Collection"}
                description={
                    springCampaign?.description ||
                    "Discover the art of effortless elegance with our Spring collection. Each piece is designed to celebrate the modern woman's unique style."
                }
                mediaUrl={
                    springCampaign?.mediaUrl ||
                    "https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=1200&q=80"
                }
                mediaType={springCampaign?.mediaType || "image"}
                link={springCampaign?.ctaLink || "/products?category=wedding-dresses"}
                ctaText={springCampaign?.ctaText || "Shop the Collection"}
                imagePosition={springCampaign?.imagePosition || "left"}
                theme={springCampaign?.theme || "light"}
            />

            {/* Best Sellers */}
            <ProductCarousel
                title="Best Sellers"
                subtitle="Customer Favorites"
                products={bestSellers}
                viewAllLink="/products?filter=bestsellers"
            />

            {/* Featured Collection */}
            <div className="bg-luxury-charcoal">
                <CampaignSection
                    title={redLabelCampaign?.title || "Red Label"}
                    subtitle={redLabelCampaign?.subtitle || "Premium Collection"}
                    description={
                        redLabelCampaign?.description ||
                        "Our most exclusive designs, crafted with the finest materials and meticulous attention to detail. For moments that demand nothing less than perfection."
                    }
                    mediaUrl={
                        redLabelCampaign?.mediaUrl ||
                        "https://images.unsplash.com/photo-1509631179647-0177331693ae?w=1200&q=80"
                    }
                    mediaType={redLabelCampaign?.mediaType || "image"}
                    link={redLabelCampaign?.ctaLink || "/products?category=jumpsuit"}
                    ctaText={redLabelCampaign?.ctaText || "Explore Red Label"}
                    imagePosition={redLabelCampaign?.imagePosition || "right"}
                    theme={redLabelCampaign?.theme || "dark"}
                />
            </div>

            {/* Shop */}
            {shopProducts.length > 0 && (
                <ProductCarousel
                    title="Shop"
                    subtitle="Curated Selection"
                    products={shopProducts}
                    viewAllLink="/products?filter=shop"
                />
            )}

            {/* Featured Products */}
            <ProductCarousel
                title="Featured"
                subtitle="Editor's Picks"
                products={featuredProducts}
                viewAllLink="/products?filter=featured"
            />

            {/* Another Campaign */}
            <CampaignSection
                title={apresCampaign?.title || "Après All Night"}
                subtitle={apresCampaign?.subtitle || "Evening Collection"}
                description={
                    apresCampaign?.description ||
                    "From intimate dinners to grand celebrations, discover pieces that make every evening unforgettable."
                }
                mediaUrl={
                    apresCampaign?.mediaUrl ||
                    "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=1200&q=80"
                }
                mediaType={apresCampaign?.mediaType || "image"}
                link={apresCampaign?.ctaLink || "/products?category=e"}
                ctaText={apresCampaign?.ctaText || "Shop Evening Wear"}
                imagePosition={apresCampaign?.imagePosition || "left"}
                theme={apresCampaign?.theme || "light"}
            />

            {/* Newsletter / Social Proof Section */}
            <section className="py-16 lg:py-24 bg-luxury-cream">
                <div className="container mx-auto px-4 text-center">
                    <h2 className="font-serif text-3xl lg:text-4xl font-semibold mb-4">
                        Join Over 50,000 Women
                    </h2>
                    <p className="text-muted-foreground max-w-2xl mx-auto mb-8">
                        Who have discovered their signature style with All American Boutique. Follow us for
                        exclusive access to new arrivals, styling tips, and special offers.
                    </p>
                    <div className="flex justify-center gap-8 text-center">
                        <div>
                            <p className="font-serif text-4xl font-semibold mb-1">50K+</p>
                            <p className="text-sm uppercase tracking-wider text-muted-foreground">
                                Happy Customers
                            </p>
                        </div>
                        <div>
                            <p className="font-serif text-4xl font-semibold mb-1">4.8</p>
                            <p className="text-sm uppercase tracking-wider text-muted-foreground">
                                Average Rating
                            </p>
                        </div>
                        <div>
                            <p className="font-serif text-4xl font-semibold mb-1">100+</p>
                            <p className="text-sm uppercase tracking-wider text-muted-foreground">
                                New Styles Monthly
                            </p>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}
