import { useState, useEffect } from "react";
import { AuthGuard } from "@/components/AuthGuard";
import { PrayerInput } from "@/components/PrayerInput";
import { PrayerResponse } from "@/components/PrayerResponse";
import { SEO } from "@/components/SEO";
import { prayerService, type PrayerWithResponse } from "@/services/prayerService";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Loader2, LogOut, History, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [currentResponse, setCurrentResponse] = useState<any>(null);
  const [prayers, setPrayers] = useState<PrayerWithResponse[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadPrayers();
  }, []);

  const loadPrayers = async () => {
    const userPrayers = await prayerService.getUserPrayers();
    setPrayers(userPrayers);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  const handleSubmit = async (content: string) => {
    setLoading(true);
    setCurrentResponse(null);

    try {
      const prayer = await prayerService.createPrayer(content);
      if (!prayer) throw new Error("Failed to create prayer");

      const mockResponse = await prayerService.createPrayerResponse(
        prayer.id,
        `Loving Father, I lift up this dear soul who is carrying the weight of ${content.toLowerCase().includes("work") ? "work demands and deadlines" : content.toLowerCase().includes("parent") || content.toLowerCase().includes("child") ? "parenting and family responsibilities" : "life's many demands"}. Wrap them in Your peace tonight. Remind them that You see every effort, every moment of exhaustion, and that Your grace is sufficient. Help them rest in Your presence, knowing they are held, loved, and never alone. Amen.`,
        content.toLowerCase().includes("overwhelm") ? "Philippians 4:6-7" : content.toLowerCase().includes("parent") || content.toLowerCase().includes("child") ? "Psalm 127:3" : "Matthew 11:28-30",
        content.toLowerCase().includes("overwhelm") ? "Do not be anxious about anything, but in every situation, by prayer and petition, with thanksgiving, present your requests to God. And the peace of God, which transcends all understanding, will guard your hearts and your minds in Christ Jesus." : content.toLowerCase().includes("parent") || content.toLowerCase().includes("child") ? "Children are a heritage from the Lord, offspring a reward from him." : "Come to me, all you who are weary and burdened, and I will give you rest. Take my yoke upon you and learn from me, for I am gentle and humble in heart, and you will find rest for your souls.",
        content.toLowerCase().includes("work") ? "Tomorrow morning, before opening your laptop, take three deep breaths and speak this truth aloud: 'My worth is not in my productivity.'" : content.toLowerCase().includes("parent") || content.toLowerCase().includes("child") ? "Tonight after the kids are asleep, spend five minutes sitting in silence—no phone, no tasks. Just be present with yourself and God." : "Set a gentle reminder on your phone for tomorrow at 3pm: 'Pause. Breathe. You're doing better than you think.'"
      );

      if (mockResponse) {
        setCurrentResponse(mockResponse);
        await loadPrayers();
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to process prayer. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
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

              {prayers.length === 0 ? (
                <Card className="p-12 text-center border-border/50">
                  <p className="text-muted-foreground">
                    No prayers yet. Begin your first conversation with God.
                  </p>
                </Card>
              ) : (
                <div className="space-y-6">
                  {prayers.map((prayer) => (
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
                <PrayerInput onSubmit={handleSubmit} isLoading={loading} />
              </div>

              {loading && !currentResponse && (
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