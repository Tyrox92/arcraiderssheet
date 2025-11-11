import React, { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Search, Filter, Upload, Download } from "lucide-react";

/**
 * ARC Raiders Loot Helper
 * --------------------------------------------------------------
 * A single-file React app that mirrors the PDF cheat sheet:
 *  - Categories: Keep for Quests / Keep for Projects / Safe to Recycle / Workshop Upgrades
 *  - Workshop subcategories: Scrappy, Gunsmith, Medical Lab, Explosive Station, Gear Bench, Refiner, Utility Station
 *  - Instant search with highlight and optional “hide non-matching”
 *  - Modern, clean UI using shadcn/ui + Tailwind
 *
 * Notes:
 * 1) The item list below is a structured dataset you can extend. It includes a useful starter set.
 * 2) To add or edit items, update the ITEMS array. 
 * 3) Each item can live in exactly one top-level category. For Workshop Upgrades, set subCategory too.
 */

// ------------------------
// Types
// ------------------------
const TOP_CATEGORIES = [
  "Keep for Quests",
  "Keep for Projects",
  "Safe to Recycle",
  "Workshop Upgrades",
] as const;

const WORKSHOP_SUBS = [
  "Scrappy",
  "Gunsmith",
  "Medical Lab",
  "Explosive Station",
  "Gear Bench",
  "Refiner",
  "Utility Station",
] as const;

/** @typedef {{
 *  name: string,
 *  category: typeof TOP_CATEGORIES[number],
 *  subCategory?: typeof WORKSHOP_SUBS[number],
 *  notes?: string
 * }} Item
 */

// ------------------------
// Data (starter set)
// You can safely expand this list – it drives the whole UI.
// ------------------------
const ITEMS = [
  // Keep for Quests
  { name: "Jumper Power Cells", category: "Keep for Quests", notes: "Common quest turn-in" },
  { name: "Ferral Nail", category: "Keep for Quests" },
  { name: "Energy Transfer Unit", category: "Keep for Quests" },
  { name: "Jackhammer", category: "Keep for Quests" },
  { name: "Injector", category: "Keep for Quests" },
  { name: "Control Driver", category: "Keep for Quests" },
  { name: "Syringe", category: "Keep for Quests" },
  { name: "Wedge Driver", category: "Keep for Quests" },
  { name: "Vacup Pump", category: "Keep for Quests" },
  { name: "Static Hammer", category: "Keep for Quests" },

  // Keep for Projects
  { name: "Lever Pump", category: "Keep for Projects" },
  { name: "Copper Scrap", category: "Keep for Projects" },
  { name: "Rivets", category: "Keep for Projects" },
  { name: "Metal Components", category: "Keep for Projects" },
  { name: "Composite", category: "Keep for Projects" },
  { name: "Solder", category: "Keep for Projects" },
  { name: "Battery", category: "Keep for Projects" },
  { name: "Cooling Fins", category: "Keep for Projects" },
  { name: "Light Bulb", category: "Keep for Projects" },
  { name: "Electrical Components", category: "Keep for Projects" },
  { name: "Wire", category: "Keep for Projects" },
  { name: "Granite Chisel", category: "Keep for Projects" },
  { name: "Steel Spring", category: "Keep for Projects" },
  { name: "ARC Alloy", category: "Keep for Projects" },
  { name: "Rubber Parts", category: "Keep for Projects" },
  { name: "Metal Parts", category: "Keep for Projects" },

  // Safe to Recycle (A–Z sample)
  { name: "Ammonite", category: "Safe to Recycle" },
  { name: "Alarm Clock", category: "Safe to Recycle" },
  { name: "ARC Perf Module", category: "Safe to Recycle" },
  { name: "Gasket", category: "Safe to Recycle" },
  { name: "Grinder Blade", category: "Safe to Recycle" },
  { name: "Ice Cream Scoop", category: "Safe to Recycle" },
  { name: "Industrial Shrapnel", category: "Safe to Recycle" },
  { name: "Metal Rod", category: "Safe to Recycle" },
  { name: "Pliers", category: "Safe to Recycle" },
  { name: "Thermostat", category: "Safe to Recycle" },
  { name: "Torch Handle", category: "Safe to Recycle" },
  { name: "Water Filter", category: "Safe to Recycle" },

  // Workshop Upgrades – Scrappy
  { name: "Duct Tape", category: "Workshop Upgrades", subCategory: "Scrappy" },
  { name: "Bolts", category: "Workshop Upgrades", subCategory: "Scrappy" },
  { name: "Oil Can", category: "Workshop Upgrades", subCategory: "Scrappy" },
  { name: "Wrench", category: "Workshop Upgrades", subCategory: "Scrappy" },

  // Gunsmith
  { name: "Gun Barrel", category: "Workshop Upgrades", subCategory: "Gunsmith" },
  { name: "Trigger Assembly", category: "Workshop Upgrades", subCategory: "Gunsmith" },
  { name: "Scope Lens", category: "Workshop Upgrades", subCategory: "Gunsmith" },

  // Medical Lab
  { name: "Med Gel", category: "Workshop Upgrades", subCategory: "Medical Lab" },
  { name: "Antibiotics", category: "Workshop Upgrades", subCategory: "Medical Lab" },

  // Explosive Station
  { name: "Detonator", category: "Workshop Upgrades", subCategory: "Explosive Station" },
  { name: "Stabilizer", category: "Workshop Upgrades", subCategory: "Explosive Station" },

  // Gear Bench
  { name: "Servo Motor", category: "Workshop Upgrades", subCategory: "Gear Bench" },
  { name: "Kevlar Weave", category: "Workshop Upgrades", subCategory: "Gear Bench" },

  // Refiner
  { name: "Catalyst", category: "Workshop Upgrades", subCategory: "Refiner" },
  { name: "Solvent", category: "Workshop Upgrades", subCategory: "Refiner" },

  // Utility Station
  { name: "Power Converter", category: "Workshop Upgrades", subCategory: "Utility Station" },
  { name: "Coolant", category: "Workshop Upgrades", subCategory: "Utility Station" },
] satisfies Array<any>;

// Map category to color classes
const CAT_COLORS: Record<string, string> = {
  "Keep for Quests": "bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/30",
  "Keep for Projects": "bg-sky-500/15 text-sky-300 ring-1 ring-sky-500/30",
  "Safe to Recycle": "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30",
  "Workshop Upgrades": "bg-violet-500/15 text-violet-300 ring-1 ring-violet-500/30",
};

const SUB_COLORS: Record<string, string> = {
  "Scrappy": "bg-stone-500/20 text-stone-200",
  "Gunsmith": "bg-zinc-500/20 text-zinc-200",
  "Medical Lab": "bg-rose-500/20 text-rose-200",
  "Explosive Station": "bg-orange-500/20 text-orange-200",
  "Gear Bench": "bg-cyan-500/20 text-cyan-200",
  "Refiner": "bg-lime-500/20 text-lime-200",
  "Utility Station": "bg-fuchsia-500/20 text-fuchsia-200",
};

// ------------------------
// Utilities
// ------------------------
function highlight(text: string, term: string) {
  if (!term) return text;
  try {
    const parts = text.split(new RegExp(`(${escapeRegExp(term)})`, "ig"));
    return (
      <>
        {parts.map((p, i) =>
          p.toLowerCase() === term.toLowerCase() ? (
            <mark key={i} className="rounded px-0.5 bg-yellow-400/40 text-yellow-100">
              {p}
            </mark>
          ) : (
            <React.Fragment key={i}>{p}</React.Fragment>
          )
        )}
      </>
    );
  } catch {
    return text;
  }
}
function escapeRegExp(str: string) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// ------------------------
// Main Component
// ------------------------
export default function App() {
  const [term, setTerm] = useState("");
  const [activeTop, setActiveTop] = useState<typeof TOP_CATEGORIES[number] | "All">("All");
  const [activeSub, setActiveSub] = useState<typeof WORKSHOP_SUBS[number] | "All">("All");
  const [hideNonMatches, setHideNonMatches] = useState(true);

  const filtered = useMemo(() => {
    let pool = ITEMS;

    if (activeTop !== "All") {
      pool = pool.filter((i) => i.category === activeTop);
    }
    if (activeTop === "Workshop Upgrades" && activeSub !== "All") {
      pool = pool.filter((i) => i.subCategory === activeSub);
    }

    const t = term.trim();
    if (!t) return pool;

    const rx = new RegExp(escapeRegExp(t), "i");
    const hits = pool.filter((i) => rx.test(i.name));

    if (hideNonMatches) return hits;

    // keep order but annotate what matches
    return pool.map((i) => ({ ...i, __match: rx.test(i.name) }));
  }, [term, activeTop, activeSub, hideNonMatches]);

  const topCounts = useMemo(() => {
    const m: Record<string, number> = {};
    for (const c of TOP_CATEGORIES) m[c] = ITEMS.filter((i) => i.category === c).length;
    return m;
  }, []);

  const subCounts = useMemo(() => {
    const m: Record<string, number> = {};
    for (const s of WORKSHOP_SUBS) m[s] = ITEMS.filter((i) => i.category === "Workshop Upgrades" && i.subCategory === s).length;
    return m;
  }, []);

  const showing = Array.isArray(filtered) ? filtered : [];

  return (
    <div className="min-h-dvh bg-[#0b0f1a] text-slate-100">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0b0f1a]/80 backdrop-blur">
        <div className="mx-auto max-w-7xl px-4 py-4 flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600" />
          <div className="mr-auto">
            <h1 className="text-xl font-semibold tracking-tight">ARC Raiders – Recycling & Workshop Guide</h1>
            <p className="text-xs text-slate-400">Search items, see whether to keep or salvage, and browse workshop upgrades.</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 rounded-xl bg-white/5 p-2 ring-1 ring-white/10">
              <Filter className="h-4 w-4 text-slate-400" />
              <Label htmlFor="hide" className="text-slate-300 text-xs">Hide non-matching</Label>
              <Switch id="hide" checked={hideNonMatches} onCheckedChange={setHideNonMatches} />
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6">
        {/* Search */}
        <div className="mb-6 grid gap-3 md:grid-cols-[1fr_auto]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              className="pl-9 bg-white/5 border-white/10 focus-visible:ring-0 focus-visible:ring-offset-0"
              placeholder="Search item name… e.g. \"pump\", \"syringe\""
              value={term}
              onChange={(e) => setTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-2 justify-end">
            <Button variant="secondary" size="sm" onClick={() => setTerm("")}>Clear</Button>
          </div>
        </div>

        {/* Top category tabs */}
        <Tabs value={activeTop} onValueChange={(v) => setActiveTop(v as any)} className="w-full">
          <TabsList className="w-full grid grid-cols-4 bg-white/5">
            {["All", ...TOP_CATEGORIES].map((c) => (
              <TabsTrigger key={c} value={c as any} className="data-[state=active]:bg-white/10">
                <div className="flex items-center gap-2">
                  <span>{c}</span>
                  {c !== "All" && (
                    <Badge variant="secondary" className="bg-white/10 text-slate-300">
                      {topCounts[c as keyof typeof topCounts]}
                    </Badge>
                  )}
                </div>
              </TabsTrigger>
            ))}
          </TabsList>

          {/* Content is shared – we filter via state */}
          <TabsContent value={activeTop} className="mt-6">
            {activeTop === "Workshop Upgrades" && (
              <div className="mb-6 flex flex-wrap gap-2">
                {(["All", ...WORKSHOP_SUBS] as const).map((s) => (
                  <button
                    key={s}
                    onClick={() => setActiveSub(s as any)}
                    className={`rounded-full px-3 py-1 text-sm ring-1 ring-white/10 transition ${
                      activeSub === s ? "bg-white/15" : "bg-white/5 hover:bg-white/10"
                    }`}
                  >
                    <span>{s}</span>
                    {s !== "All" && (
                      <span className="ml-2 rounded-full bg-white/10 px-2 text-xs text-slate-300">
                        {subCounts[s as keyof typeof subCounts]}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}

            <Grid items={showing} term={term} />
          </TabsContent>
        </Tabs>

        {/* Tips */}
        <section className="mt-10">
          <Card className="bg-white/5 border-white/10">
            <CardHeader>
              <CardTitle className="text-base">Tips</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-slate-300 space-y-2">
              <p>
                Selling beats scrapping most of the time. Keep quest and project items; recycle the rest unless you need credits fast.
              </p>
              <p>
                Use the search to instantly highlight terms. Toggle “Hide non-matching” to either isolate hits or dim the others.
              </p>
              <p>
                The dataset here is editable. Scroll to the top of the file and add items to the <code>ITEMS</code> array.
              </p>
            </CardContent>
          </Card>
        </section>

        <footer className="mt-10 pb-14 text-center text-xs text-slate-500">
          Unofficial fan-made helper. Data placeholders – adjust as the game evolves.
        </footer>
      </main>
    </div>
  );
}

function Grid({ items, term }: { items: any[]; term: string }) {
  if (!items.length) {
    return (
      <div className="rounded-xl border border-white/10 bg-white/5 p-8 text-center text-slate-400">
        No items found. Try a different search or category.
      </div>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
      {items.map((i, idx) => (
        <Card
          key={`${i.name}-${idx}`}
          className={`transition border-white/10 bg-gradient-to-b from-white/5 to-transparent ${
            i.__match === false ? "opacity-40" : "opacity-100"
          }`}
        >
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium leading-tight">
              {highlight(i.name, term)}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center gap-2 text-xs">
            <span className={`rounded-full px-2 py-0.5 ${CAT_COLORS[i.category]}`}>{i.category}</span>
            {i.subCategory && (
              <span className={`rounded-full px-2 py-0.5 ring-1 ring-white/10 ${SUB_COLORS[i.subCategory]}`}>
                {i.subCategory}
              </span>
            )}
            {i.notes && (
              <span className="ml-auto rounded-full bg-white/10 px-2 py-0.5 text-slate-300">{i.notes}</span>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
