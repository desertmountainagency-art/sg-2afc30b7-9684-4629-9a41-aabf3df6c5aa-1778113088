import { useState, useEffect } from "react";
import { AuthGuard } from "@/components/AuthGuard";
import { PrayerInput } from "@/components/PrayerInput";
import { PrayerResponse } from "@/components/PrayerResponse";
import { SEO } from "@/components/SEO";
import { prayerService, type PrayerWithResponse, type Prayer, type PrayerResponse as DBPrayerResponse } from "@/services/prayerService";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Loader2, LogOut, History, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";

export default function Home() {
  const [isLoading, setIsLoading] = useState(false);
  const [currentResponse, setCurrentResponse] = useState<DBPrayerResponse | null>(null);
  const [prayerHistory, setPrayerHistory] = useState<PrayerWithResponse[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    loadPrayers();
  }, []);

  const loadPrayers = async () => {
    const userPrayers = await prayerService.getUserPrayers();
    setPrayerHistory(userPrayers);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  const handlePrayerSubmit = async (content: string) => {
    setIsLoading(true);
    setCurrentResponse(null);

    try {
      // Check authentication first
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast({
          title: "Sign in required",
          description: "Please sign in to save your prayers and receive responses.",
          variant: "destructive"
        });
        router.push("/auth");
        return;
      }

      // Call OpenAI API to generate personalized prayer
      const apiResponse = await fetch("/api/generate-prayer", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ prayer_text: content }),
      });

      if (!apiResponse.ok) {
        const errorData = await apiResponse.json().catch(() => ({ error: "Unknown error" }));
        throw new Error(errorData.error || "Failed to generate prayer");
      }

      const aiResponse = await apiResponse.json();

      // Save to database - first the prayer, then the response
      const savedPrayer = await prayerService.createPrayer(content);

      if (savedPrayer) {
        const savedResponse = await prayerService.createPrayerResponse(
          savedPrayer.id,
          aiResponse.prayer,
          aiResponse.verse_reference,
          aiResponse.verse,
          aiResponse.action_step
        );

        if (savedResponse) {
          setCurrentResponse(savedResponse);
          
          // Add to history
          const prayerWithResp: PrayerWithResponse = {
            ...savedPrayer,
            prayer_responses: [savedResponse]
          };
          setPrayerHistory((prev) => [prayerWithResp, ...prev]);
        }
      }
    } catch (error) {
      console.error("Error generating prayer:", error);
      toast({ 
        title: "Error", 
        description: error instanceof Error ? error.message : "Failed to generate prayer response. Please try again.",
        variant: "destructive" 
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (prayerId: string) => {
    const success = await prayerService.deletePrayer(prayerId);
    if (success) {
      toast({ title: "Prayer deleted" });
      await loadPrayers();
      if (currentResponse?.prayer_id === prayerId) {
        setCurrentResponse(null);
      }
    }
  };

  return (
    <AuthGuard>
      <SEO 
        title="Grace & Ground - Your Prayer Companion"
        description="A sacred space for honest prayers and gentle spiritual guidance"
      />
      <div className="min-h-screen bg-background">
        <header className="border-b border-border/50 bg-card/30 backdrop-blur-sm">
          <div className="container py-6 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-serif font-bold text-primary tracking-tight">
                Grace & Ground
              </h1>
              <p className="text-sm text-muted-foreground mt-1">
                Your quiet sanctuary
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowHistory(!showHistory)}
                className="border-border/50"
              >
                <History className="h-4 w-4 mr-2" />
                {showHistory ? "New Prayer" : "History"}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleSignOut}
                className="border-border/50"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </div>
        </header>

        <main className="container py-12">
          {showHistory ? (
            <div className="space-y-6">
              <div className="text-center space-y-2">
                <h2 className="text-3xl font-serif font-semibold text-primary">
                  Your Prayer History
                </h2>
                <p className="text-muted-foreground">
                  Revisit the moments you've shared with God
                </p>
              </div>

              {prayerHistory.length === 0 ? (
                <Card className="p-12 text-center border-border/50">
                  <p className="text-muted-foreground">
                    No prayers yet. Begin your first conversation with God.
                  </p>
                </Card>
              ) : (
                <div className="space-y-6">
                  {prayerHistory.map((prayer) => (
                    <Card key={prayer.id} className="p-6 border-border/50 bg-card/50 backdrop-blur-sm">
                      <div className="flex items-start justify-between gap-4 mb-4">
                        <div className="flex-1">
                          <p className="text-sm text-muted-foreground mb-2">
                            {new Date(prayer.created_at).toLocaleDateString("en-US", {
                              weekday: "long",
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            })}
                          </p>
                          <p className="text-foreground/80 leading-relaxed">
                            {prayer.content}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(prayer.id)}
                          className="text-destructive hover:text-destructive hover:bg-destructive/10"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                      {prayer.prayer_responses && prayer.prayer_responses.length > 0 && (
                        <div className="mt-6 pt-6 border-t border-border/30">
                          <PrayerResponse response={prayer.prayer_responses[0]} />
                        </div>
                      )}
                    </Card>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-8">
              <div className="text-center space-y-3 max-w-2xl mx-auto">
                <h2 className="text-4xl font-serif font-semibold text-primary leading-tight">
                  No judgment. No expectations.
                </h2>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  Just honest conversation with God. Share what's weighing on your heart tonight—the messy parts, the worried thoughts, the things you can't say out loud anywhere else.
                </p>
              </div>

              <div className="max-w-2xl mx-auto">
                <PrayerInput onSubmit={handlePrayerSubmit} isLoading={isLoading} />
              </div>

              {isLoading && !currentResponse && (
                <div className="max-w-2xl mx-auto">
                  <Card className="p-12 text-center border-border/50 bg-card/50 backdrop-blur-sm">
                    <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
                    <p className="text-muted-foreground">
                      Preparing a prayer for you...
                    </p>
                  </Card>
                </div>
              )}

              {currentResponse && (
                <div className="max-w-2xl mx-auto">
                  <PrayerResponse response={currentResponse} />
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </AuthGuard>
  );
}