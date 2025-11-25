import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EncryptedBadge } from "@/components/EncryptedBadge";
import { ArrowLeft, Shield, Lock, MapPin, Ruler, Home, CheckCircle, Clock, Key } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { clientSideDecrypt } from "@/lib/fhe";

export default function PropertyDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const [property, setProperty] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [accessRequest, setAccessRequest] = useState<any>(null);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [decryptedData, setDecryptedData] = useState<any>(null);
  const [showDecrypted, setShowDecrypted] = useState(false);

  useEffect(() => {
    if (user && id) {
      fetchProperty();
      fetchAccessRequest();
    }
  }, [user, id]);

  const fetchProperty = async () => {
    try {
      const { data, error } = await supabase
        .from("properties")
        .select("*")
        .eq("id", id)
        .single();

      if (error) throw error;
      setProperty(data);
    } catch (error) {
      console.error("Error fetching property:", error);
      toast({
        title: "Error",
        description: "Could not load property details",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchAccessRequest = async () => {
    try {
      const { data, error } = await supabase
        .from("access_requests")
        .select("*")
        .eq("property_id", id)
        .eq("requester_id", user?.id)
        .maybeSingle();

      if (error) throw error;
      setAccessRequest(data);
    } catch (error) {
      console.error("Error fetching access request:", error);
    }
  };

  const handleRequestAccess = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const { error } = await supabase.from("access_requests").insert([
        {
          property_id: id,
          requester_id: user?.id,
          message,
          status: "pending",
        },
      ]);

      if (error) throw error;

      toast({
        title: "Access Requested",
        description: "Your request has been sent to the property owner",
      });

      fetchAccessRequest();
      setMessage("");
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDecrypt = () => {
    if (!property || !accessRequest || accessRequest.status !== "approved") {
      toast({
        title: "Unauthorized",
        description: "You need approved access to decrypt this property",
        variant: "destructive",
      });
      return;
    }

    // Client-side decryption using buyer's key (Zama Protocol approach)
    const decrypted = {
      location: clientSideDecrypt(property.encrypted_location, true),
      price: clientSideDecrypt(property.encrypted_price, true),
      size: clientSideDecrypt(property.encrypted_size, true),
      data: clientSideDecrypt(property.encrypted_data, true),
    };

    setDecryptedData(decrypted);
    setShowDecrypted(true);

    toast({
      title: "Decryption Complete",
      description: "Property details decrypted using your private key",
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Shield className="h-12 w-12 text-primary animate-pulse" />
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Property Not Found</h2>
          <Button onClick={() => navigate("/")}>Return to Marketplace</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <Button variant="ghost" onClick={() => navigate("/")} className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back to Marketplace
          </Button>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="grid md:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="md:col-span-2 space-y-6">
            {/* Property Image */}
            <Card className="overflow-hidden">
              <div className="h-96 bg-muted flex items-center justify-center relative overflow-hidden">
                {property.image_url ? (
                  <img
                    src={property.image_url}
                    alt="Property"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Home className="h-32 w-32 text-muted-foreground/20" />
                )}
                <div className="absolute top-4 right-4">
                  <EncryptedBadge size="lg" />
                </div>
                <Badge className="absolute top-4 left-4 bg-accent text-accent-foreground">
                  Active Listing
                </Badge>
              </div>
            </Card>

            {/* Encrypted/Decrypted Details */}
            <Card className="bg-card-gradient">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {showDecrypted ? (
                    <>
                      <Key className="h-5 w-5 text-accent" />
                      Decrypted Property Information
                    </>
                  ) : (
                    <>
                      <Shield className="h-5 w-5 text-encrypted" />
                      Encrypted Property Information
                    </>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {showDecrypted && decryptedData ? (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                          <MapPin className="h-4 w-4" />
                          Location
                        </div>
                        <p className="font-mono text-lg text-accent">
                          {decryptedData.location || "N/A"}
                        </p>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                          <Ruler className="h-4 w-4" />
                          Size
                        </div>
                        <p className="font-mono text-lg text-accent">
                          {decryptedData.size || "N/A"}
                        </p>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                          <Home className="h-4 w-4" />
                          Price
                        </div>
                        <p className="font-mono text-lg text-accent">
                          ${decryptedData.price || "N/A"}
                        </p>
                      </div>

                      <div className="space-y-2">
                        <div className="text-sm font-medium text-muted-foreground">
                          Property Type
                        </div>
                        <p className="font-mono text-lg text-accent">
                          {decryptedData.data || "N/A"}
                        </p>
                      </div>
                    </div>

                    <div className="pt-4 border-t">
                      <p className="text-sm text-muted-foreground">
                        <strong>✓ Decrypted:</strong> Data decrypted using your private key
                        via Zama Protocol FHE.
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                          <MapPin className="h-4 w-4" />
                          Location
                        </div>
                        <p className="font-mono text-lg text-encrypted flex items-center gap-2">
                          <Lock className="h-4 w-4" />
                          Protected
                        </p>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                          <Ruler className="h-4 w-4" />
                          Size
                        </div>
                        <p className="font-mono text-lg text-encrypted flex items-center gap-2">
                          <Lock className="h-4 w-4" />
                          Protected
                        </p>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                          <Home className="h-4 w-4" />
                          Price
                        </div>
                        <p className="font-mono text-lg text-encrypted flex items-center gap-2">
                          <Lock className="h-4 w-4" />
                          Protected
                        </p>
                      </div>

                      <div className="space-y-2">
                        <div className="text-sm font-medium text-muted-foreground">
                          Property Type
                        </div>
                        <p className="font-mono text-lg text-encrypted flex items-center gap-2">
                          <Lock className="h-4 w-4" />
                          Protected
                        </p>
                      </div>
                    </div>

                    <div className="pt-4 border-t">
                      <p className="text-sm text-muted-foreground">
                        <strong>FHE Protection:</strong> All property details are encrypted
                        using Fully Homomorphic Encryption. Request access from the property
                        owner to decrypt and view sensitive information.
                      </p>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar - Access Request */}
          <div className="space-y-6">
            <Card className="shadow-lg border-encrypted/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lock className="h-5 w-5 text-encrypted" />
                  Request Decryption Access
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {!accessRequest ? (
                  <form onSubmit={handleRequestAccess} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="message">Message to Owner</Label>
                      <Textarea
                        id="message"
                        placeholder="Tell the owner why you're interested in this property..."
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        rows={4}
                        required
                      />
                    </div>

                    <Button
                      type="submit"
                      className="w-full bg-secondary hover:bg-secondary/90"
                      size="lg"
                      disabled={submitting}
                    >
                      {submitting ? "Sending..." : "Send Access Request"}
                    </Button>

                    <p className="text-xs text-muted-foreground text-center">
                      The property owner will review your request and authorize decryption
                      if approved
                    </p>
                  </form>
                ) : (
                  <div className="space-y-4">
                    {accessRequest.status === "pending" && (
                      <div className="p-4 bg-secondary/10 border border-secondary/20 rounded-lg space-y-2">
                        <div className="flex items-center gap-2 text-secondary">
                          <Clock className="h-5 w-5" />
                          <span className="font-semibold">Request Pending</span>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Your access request is awaiting approval from the property owner
                        </p>
                      </div>
                    )}

                    {accessRequest.status === "approved" && (
                      <>
                        <div className="p-4 bg-accent/10 border border-accent/20 rounded-lg space-y-2">
                          <div className="flex items-center gap-2 text-accent">
                            <CheckCircle className="h-5 w-5" />
                            <span className="font-semibold">Access Granted</span>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            You now have authorization to view decrypted property details
                          </p>
                        </div>

                        <Button
                          onClick={handleDecrypt}
                          className="w-full bg-accent hover:bg-accent/90"
                          size="lg"
                        >
                          <Key className="h-4 w-4 mr-2" />
                          {showDecrypted ? "Viewing Decrypted Data" : "Decrypt with My Key"}
                        </Button>

                        <p className="text-xs text-muted-foreground text-center">
                          Decryption happens client-side using your private key (Zama Protocol)
                        </p>
                      </>
                    )}

                    {accessRequest.status === "rejected" && (
                      <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg space-y-2">
                        <div className="flex items-center gap-2 text-destructive">
                          <Lock className="h-5 w-5" />
                          <span className="font-semibold">Request Declined</span>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Your access request was not approved
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* FHE Info */}
            <Card className="bg-muted/50">
              <CardContent className="pt-6 space-y-3">
                <div className="flex gap-2">
                  <Shield className="h-5 w-5 text-encrypted flex-shrink-0 mt-0.5" />
                  <div className="space-y-2">
                    <p className="text-sm font-semibold">How FHE Works</p>
                    <ul className="text-xs space-y-1 text-muted-foreground">
                      <li>• Data encrypted client-side before storage</li>
                      <li>• Computations performed on encrypted data</li>
                      <li>• Decryption requires explicit authorization</li>
                      <li>• Powered by Zama Protocol TFHE-rs</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
