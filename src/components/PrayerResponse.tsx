import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import type { PrayerResponse as PrayerResponseType } from "@/services/prayerService";

interface PrayerResponseProps {
  response: PrayerResponseType;
}

export function PrayerResponse({ response }: PrayerResponseProps) {
  const [showPrayer, setShowPrayer] = useState(false);
  const [showVerse, setShowVerse] = useState(false);
  const [showAction, setShowAction] = useState(false);

  useEffect(() => {
    const timer1 = setTimeout(() => setShowPrayer(true), 300);
    const timer2 = setTimeout(() => setShowVerse(true), 1200);
    const timer3 = setTimeout(() => setShowAction(true), 2100);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, []);

  return (
    <div className="space-y-6">
      {showPrayer && (
        <Card className="p-6 border-primary/20 bg-primary/5 backdrop-blur-sm animate-in fade-in slide-in-from-bottom-4 duration-700">
          <h3 className="text-sm font-serif font-semibold text-primary/70 mb-3 tracking-wide uppercase">
            A Prayer for You
          </h3>
          <p className="text-foreground/90 leading-relaxed text-lg">
            {response.prayer_text}
          </p>
        </Card>
      )}

      {showVerse && (
        <Card className="p-6 border-border/50 bg-card/50 backdrop-blur-sm animate-in fade-in slide-in-from-bottom-4 duration-700">
          <h3 className="text-sm font-serif font-semibold text-muted-foreground mb-3 tracking-wide uppercase">
            {response.verse_reference}
          </h3>
          <p className="text-foreground/80 leading-relaxed italic text-base">
            "{response.verse_text}"
          </p>
        </Card>
      )}

      {showAction && (
        <Card className="p-6 border-accent/30 bg-accent/5 backdrop-blur-sm animate-in fade-in slide-in-from-bottom-4 duration-700">
          <h3 className="text-sm font-serif font-semibold text-accent mb-3 tracking-wide uppercase">
            A Small Step Forward
          </h3>
          <p className="text-foreground/90 leading-relaxed text-base">
            {response.action_step}
          </p>
        </Card>
      )}
    </div>
  );
}