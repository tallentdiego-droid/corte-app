import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.58.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface PolicyRow {
  id: string;
  bank: string;
  card_name: string;
  country: string;
  source_url: string;
  annual_fee: number;
  interest_rate_min: number;
  interest_rate_max: number;
  rewards_type: string;
  rewards_details: Record<string, unknown>;
  benefits: Record<string, unknown>;
  last_updated: string;
}

interface ScrapeResult {
  annual_fee?: number;
  interest_rate_min?: number;
  interest_rate_max?: number;
  rewards_type?: string;
  rewards_details?: Record<string, unknown>;
  benefits?: Record<string, unknown>;
  is_active?: boolean;
}

async function scrapePolicy(policy: PolicyRow): Promise<{
  status: "success" | "error" | "unchanged";
  changes: Record<string, { old: unknown; new: unknown }>;
  error?: string;
  scraped?: ScrapeResult;
}> {
  try {
    if (!policy.source_url) {
      return { status: "unchanged", changes: {} };
    }

    const response = await fetch(policy.source_url, {
      headers: {
        "User-Agent":
          "Corte-App-Bot/1.0 (card-policy-updater; contact@corteapp.com)",
        Accept: "text/html,application/xhtml+xml",
      },
      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) {
      return {
        status: "error",
        changes: {},
        error: `HTTP ${response.status}: ${response.statusText}`,
      };
    }

    const html = await response.text();

    const scraped = parseCardPolicyFromHTML(html, policy);

    if (!scraped) {
      return {
        status: "unchanged",
        changes: {},
      };
    }

    const changes: Record<string, { old: unknown; new: unknown }> = {};

    if (
      scraped.annual_fee !== undefined &&
      scraped.annual_fee !== policy.annual_fee
    ) {
      changes["annual_fee"] = {
        old: policy.annual_fee,
        new: scraped.annual_fee,
      };
    }
    if (
      scraped.interest_rate_min !== undefined &&
      scraped.interest_rate_min !== policy.interest_rate_min
    ) {
      changes["interest_rate_min"] = {
        old: policy.interest_rate_min,
        new: scraped.interest_rate_min,
      };
    }
    if (
      scraped.interest_rate_max !== undefined &&
      scraped.interest_rate_max !== policy.interest_rate_max
    ) {
      changes["interest_rate_max"] = {
        old: policy.interest_rate_max,
        new: scraped.interest_rate_max,
      };
    }

    if (Object.keys(changes).length === 0) {
      return { status: "unchanged", changes: {} };
    }

    return { status: "success", changes, scraped };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return { status: "error", changes: {}, error: message };
  }
}

function parseCardPolicyFromHTML(
  html: string,
  policy: PolicyRow
): ScrapeResult | null {
  const result: ScrapeResult = {};

  const annualFeePatterns = [
    /anualidad[:\s]*\$?\s*([\d,]+(?:\.\d{2})?)/i,
    /annual\s*fee[:\s]*\$?\s*([\d,]+(?:\.\d{2})?)/i,
    /cuota\s*anual[:\s]*\$?\s*([\d,]+(?:\.\d{2})?)/i,
    /membresía[:\s]*\$?\s*([\d,]+(?:\.\d{2})?)/i,
  ];

  for (const pattern of annualFeePatterns) {
    const match = html.match(pattern);
    if (match) {
      result.annual_fee = parseFloat(match[1].replace(/,/g, ""));
      break;
    }
  }

  const interestPatterns = [
    /tasa[:\s]*(?:de\s*)?inter[eé]s[:\s]*([\d.]+)%?\s*(?:a|al|-)\s*([\d.]+)%/i,
    /interest\s*rate[:\s]*([\d.]+)%?\s*(?:to|-)\s*([\d.]+)%/i,
    /cat[:\s]*([\d.]+)%/i,
    /tasa\s*anual[:\s]*([\d.]+)%/i,
  ];

  for (const pattern of interestPatterns) {
    const match = html.match(pattern);
    if (match) {
      result.interest_rate_min = parseFloat(match[1]);
      result.interest_rate_max = match[2]
        ? parseFloat(match[2])
        : parseFloat(match[1]);
      break;
    }
  }

  if (Object.keys(result).length === 0) {
    return null;
  }

  return result;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const url = new URL(req.url);
    const country = url.searchParams.get("country");
    const policyId = url.searchParams.get("policy_id");

    let query = supabase
      .from("card_policies")
      .select("*")
      .eq("is_active", true);

    if (country) {
      query = query.eq("country", country);
    }
    if (policyId) {
      query = query.eq("id", policyId);
    }

    const { data: policies, error: fetchError } = await query;

    if (fetchError) {
      return new Response(
        JSON.stringify({ error: "Failed to fetch policies", detail: fetchError.message }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    if (!policies || policies.length === 0) {
      return new Response(
        JSON.stringify({ message: "No policies to scrape", processed: 0 }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const results = [];

    for (const policy of policies) {
      const result = await scrapePolicy(policy as PolicyRow);

      await supabase.from("policy_scrape_log").insert({
        policy_id: policy.id,
        status: result.status,
        changes_detected: result.changes,
        error_message: result.error ?? "",
      });

      await supabase
        .from("card_policies")
        .update({
          scrape_status: result.status,
          scrape_error: result.error ?? "",
          last_updated: new Date().toISOString(),
        })
        .eq("id", policy.id);

      if (result.status === "success" && result.scraped) {
        const updateData: Record<string, unknown> = {};
        if (result.scraped.annual_fee !== undefined)
          updateData.annual_fee = result.scraped.annual_fee;
        if (result.scraped.interest_rate_min !== undefined)
          updateData.interest_rate_min = result.scraped.interest_rate_min;
        if (result.scraped.interest_rate_max !== undefined)
          updateData.interest_rate_max = result.scraped.interest_rate_max;
        if (result.scraped.rewards_type !== undefined)
          updateData.rewards_type = result.scraped.rewards_type;

        if (Object.keys(updateData).length > 0) {
          await supabase
            .from("card_policies")
            .update(updateData)
            .eq("id", policy.id);
        }

        const { data: affectedCards } = await supabase
          .from("credit_cards")
          .select("user_id")
          .eq("bank", policy.bank)
          .eq("network", policy.network);

        if (affectedCards) {
          const alertInserts = affectedCards.map((card: { user_id: string }) => {
            const changeKeys = Object.keys(result.changes);
            const changeType = changeKeys.includes("annual_fee")
              ? "fee_change"
              : changeKeys.includes("interest_rate_min") ||
                changeKeys.includes("interest_rate_max")
              ? "rate_change"
              : "benefit_change";

            return {
              user_id: card.user_id,
              policy_id: policy.id,
              change_type: changeType,
              old_value: JSON.stringify(
                Object.fromEntries(
                  Object.entries(result.changes).map(([k, v]) => [
                    k,
                    (v as { old: unknown }).old,
                  ])
                )
              ),
              new_value: JSON.stringify(
                Object.fromEntries(
                  Object.entries(result.changes).map(([k, v]) => [
                    k,
                    (v as { new: unknown }).new,
                  ])
                )
              ),
            };
          });

          if (alertInserts.length > 0) {
            await supabase
              .from("policy_change_alerts")
              .insert(alertInserts);
          }
        }
      }

      results.push({
        policy_id: policy.id,
        bank: policy.bank,
        card: policy.card_name,
        status: result.status,
        changes: Object.keys(result.changes).length,
        error: result.error,
      });
    }

    const summary = {
      processed: results.length,
      success: results.filter((r) => r.status === "success").length,
      unchanged: results.filter((r) => r.status === "unchanged").length,
      errors: results.filter((r) => r.status === "error").length,
      results,
    };

    return new Response(JSON.stringify(summary), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
