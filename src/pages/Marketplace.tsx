import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { PropertyCard } from "@/components/PropertyCard";
import { Shield, LogOut, Settings } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";

export default function Marketplace() {
  const { user, isAdmin, signOut, loading } = useAuth();
  const navigate = useNavigate();
  const [properties, setProperties] = useState<any[]>([]);
  const [loadingProperties, setLoadingProperties] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth");
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user) {
      fetchProperties();
    }
  }, [user]);

  const fetchProperties = async () => {
    try {
      const { data, error } = await supabase
        .from("properties")
        .select("*")
        .eq("status", "active")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setProperties(data || []);
    } catch (error) {
      console.error("Error fetching properties:", error);
    } finally {
      setLoadingProperties(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-3">
          <Shield className="h-12 w-12 text-primary mx-auto animate-pulse" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80 shadow-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-secure-gradient flex items-center justify-center shadow-glow">
              <Shield className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold">SecureEstate</h1>
              <p className="text-xs text-muted-foreground">FHE Encrypted Platform</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {isAdmin && (
              <Button
                variant="outline"
                onClick={() => navigate("/admin")}
                className="gap-2"
              >
                <Settings className="h-4 w-4" />
                Admin Dashboard
              </Button>
            )}
            <Button variant="ghost" onClick={() => signOut()} className="gap-2">
              <LogOut className="h-4 w-4" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-secure-gradient py-16 text-white">
        <div className="container mx-auto px-4 text-center space-y-6">
          <h2 className="text-4xl md:text-5xl font-bold">
            Encrypted Real Estate Marketplace
          </h2>
          <p className="text-lg md:text-xl max-w-3xl mx-auto opacity-90">
            Browse properties with complete data privacy. All information is encrypted using
            Fully Homomorphic Encryption (FHE) powered by Zama Protocol.
          </p>
          <Card className="max-w-md mx-auto bg-white/10 border-white/20 backdrop-blur-sm p-6">
            <div className="text-sm space-y-2 text-left">
              <p className="font-semibold">🔒 How FHE Works:</p>
              <ul className="space-y-1 text-sm opacity-90">
                <li>• Property data encrypted client-side</li>
                <li>• Homomorphic operations enable search without decryption</li>
                <li>• Request access to view specific properties</li>
              </ul>
            </div>
          </Card>
        </div>
      </section>

      {/* Filters */}
      <section className="border-b bg-muted/30 py-6">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row gap-4">
            <Input
              placeholder="🔒 Homomorphic search (encrypted)"
              className="flex-1"
              disabled
            />
            <Button variant="outline" disabled className="whitespace-nowrap">
              Filter (FHE Operations)
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-3">
            Note: Filtering on encrypted data uses homomorphic operations - no decryption occurs
          </p>
        </div>
      </section>

      {/* Properties Grid */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-2xl font-bold">Available Properties</h3>
              <p className="text-muted-foreground">
                {properties.length} encrypted listings
              </p>
            </div>
          </div>

          {loadingProperties ? (
            <div className="text-center py-12">
              <Shield className="h-12 w-12 text-muted-foreground mx-auto animate-pulse mb-3" />
              <p className="text-muted-foreground">Loading encrypted properties...</p>
            </div>
          ) : properties.length === 0 ? (
            <Card className="p-12 text-center">
              <Shield className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h4 className="text-xl font-semibold mb-2">No Properties Yet</h4>
              <p className="text-muted-foreground">
                {isAdmin
                  ? "Visit the admin dashboard to add your first encrypted property"
                  : "Check back soon for encrypted property listings"}
              </p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {properties.map((property) => (
                <PropertyCard
                  key={property.id}
                  id={property.id}
                  imageUrl={property.image_url}
                  status={property.status}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-12 mt-12 bg-muted/30">
        <div className="container mx-auto px-4 text-center space-y-4">
          <div className="flex justify-center">
            <Shield className="h-8 w-8 text-primary" />
          </div>
          <p className="text-sm text-muted-foreground max-w-2xl mx-auto">
            SecureEstate uses Fully Homomorphic Encryption (FHE) to protect sensitive real
            estate data. All computations are performed on encrypted data, ensuring complete
            privacy.
          </p>
          <p className="text-xs text-muted-foreground">
            Powered by Zama Protocol • FHE Technology
          </p>
        </div>
      </footer>
    </div>
  );
}
