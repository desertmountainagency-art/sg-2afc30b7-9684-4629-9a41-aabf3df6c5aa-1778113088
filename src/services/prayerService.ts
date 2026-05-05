import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export type Prayer = Tables<"prayers">;
export type PrayerResponse = Tables<"prayer_responses">;

export interface PrayerWithResponse extends Prayer {
  prayer_responses?: PrayerResponse[];
}

export const prayerService = {
  async createPrayer(content: string, mood?: string): Promise<Prayer | null> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("User must be authenticated");

    const { data, error } = await supabase
      .from("prayers")
      .insert({ user_id: user.id, content, mood })
      .select()
      .single();

    console.log("Create prayer:", { data, error });
    if (error) {
      console.error("Error creating prayer:", error);
      throw error;
    }
    return data;
  },

  async createPrayerResponse(
    prayerId: string,
    prayerText: string,
    verseReference: string,
    verseText: string,
    actionStep: string
  ): Promise<PrayerResponse | null> {
    const { data, error } = await supabase
      .from("prayer_responses")
      .insert({
        prayer_id: prayerId,
        prayer_text: prayerText,
        verse_reference: verseReference,
        verse_text: verseText,
        action_step: actionStep,
      })
      .select()
      .single();

    console.log("Create prayer response:", { data, error });
    if (error) {
      console.error("Error creating prayer response:", error);
      throw error;
    }
    return data;
  },

  async getUserPrayers(): Promise<PrayerWithResponse[]> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return [];

    const { data, error } = await supabase
      .from("prayers")
      .select(`
        *,
        prayer_responses (*)
      `)
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    console.log("Get user prayers:", { data, error });
    if (error) {
      console.error("Error fetching prayers:", error);
      return [];
    }

    return data?.map(p => ({
      ...p,
      prayer_responses: Array.isArray(p.prayer_responses) ? p.prayer_responses : []
    })) || [];
  },

  async deletePrayer(prayerId: string): Promise<boolean> {
    const { error } = await supabase
      .from("prayers")
      .delete()
      .eq("id", prayerId);

    console.log("Delete prayer:", { error });
    if (error) {
      console.error("Error deleting prayer:", error);
      return false;
    }
    return true;
  },
};