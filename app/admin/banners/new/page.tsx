import { BannerForm } from "../_components/BannerForm";

export default function NewBannerPage() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold">Create New Banner</h1>
                <p className="text-muted-foreground">
                    Add a new hero banner to your homepage carousel
                </p>
            </div>

            <div className="bg-card rounded-lg border p-6">
                <BannerForm mode="create" />
            </div>
        </div>
    );
}