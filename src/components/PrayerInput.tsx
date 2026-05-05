import { useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Loader2 } from "lucide-react";

interface PrayerInputProps {
  onSubmit: (content: string) => Promise<void>;
  isLoading: boolean;
}

export function PrayerInput({ onSubmit, isLoading }: PrayerInputProps) {
  const [content, setContent] = useState("");

  const handleSubmit = async () => {
    if (!content.trim()) return;
    await onSubmit(content);
    setContent("");
  };

  return (
    <Card className="p-6 border-border/50 bg-card/50 backdrop-blur-sm">
      <div className="space-y-4">
        <div>
          <label htmlFor="prayer-input" className="block text-sm font-serif font-semibold text-foreground/80 mb-2">
            What's on your heart tonight?
          </label>
          <Textarea
            id="prayer-input"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Pour out your thoughts here... No judgment. No expectations. Just honest conversation with God."
            className="min-h-[180px] resize-none bg-background border-border/50 focus:border-primary/50 text-base leading-relaxed"
            disabled={isLoading}
          />
        </div>
        <Button
          onClick={handleSubmit}
          disabled={!content.trim() || isLoading}
          className="w-full bg-accent hover:bg-accent/90 text-accent-foreground font-serif font-semibold text-lg h-12"
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Listening...
            </>
          ) : (
            "Begin Your Prayer"
          )}
        </Button>
      </div>
    </Card>
  );
}