// Interactive screens from the original website demo, with sample data.
import { React as _, jsxRuntime as d, createRoot } from "./react-runtime.js";

const sampleTotals = {
    cal: 1240,
    protein: 98,
    carbs: 142,
    fat: 38,
  },
  sampleTargets = {
    cal: 2e3,
    protein: 160,
    carbs: 200,
    fat: 65,
  },
  sampleFoods = [
    {
      id: "f1",
      name: "Greek Yogurt",
      cal: 130,
      protein: 17,
      carbs: 9,
      fat: 3,
      emoji: "🥛",
    },
    {
      id: "f2",
      name: "Chicken Bowl",
      cal: 480,
      protein: 42,
      carbs: 52,
      fat: 11,
      emoji: "🍗",
    },
    {
      id: "f3",
      name: "Protein Shake",
      cal: 160,
      protein: 25,
      carbs: 8,
      fat: 3,
      emoji: "🥤",
    },
    {
      id: "f4",
      name: "Apple",
      cal: 95,
      protein: 0,
      carbs: 25,
      fat: 0,
      emoji: "🍎",
    },
  ],
  sampleMeals = [
    {
      id: "s1",
      name: "Greek Yogurt Power Bowl",
      cal: 420,
      protein: 38,
      emoji: "🥣",
    },
    {
      id: "s2",
      name: "Salmon & Greens Bowl",
      cal: 510,
      protein: 44,
      emoji: "🐟",
    },
    {
      id: "s3",
      name: "Chicken Shawarma Bowl",
      cal: 490,
      protein: 41,
      emoji: "🍗",
    },
  ],
  nH = [
    {
      name: "Jordan S. (demo)",
      steps: 11240,
    },
    {
      name: "Taylor M. (demo)",
      steps: 9870,
    },
    {
      name: "You (demo)",
      steps: 8432,
    },
    {
      name: "Casey R. (demo)",
      steps: 7310,
    },
    {
      name: "Riley K. (demo)",
      steps: 6050,
    },
  ],
  aH = [6200, 9100, 10400, 7800, 8432, 0, 0],
  iH = ["M", "T", "W", "T", "F", "S", "S"],
  ac = 1e4,
  sampleMessages = [
    {
      id: "c1",
      author: "Sample coach",
      text: "Proud of this crew — hit your protein today. 💪",
      sampleCoach: !0,
    },
    {
      id: "c2",
      author: "Jordan S. (demo)",
      text: "Just hit 11k steps — new personal best!",
      sampleCoach: !1,
    },
    {
      id: "c3",
      author: "Taylor M. (demo)",
      text: "Chicken bowl for the third day in a row lol",
      sampleCoach: !1,
    },
    {
      id: "c4",
      author: "Casey R. (demo)",
      text: "Protein shake + apple = easy 25g protein",
      sampleCoach: !1,
    },
  ],
  quizQuestions = [
    {
      a: {
        name: "Avocado (100g)",
        cal: 160,
      },
      b: {
        name: "Banana (100g)",
        cal: 89,
      },
    },
    {
      a: {
        name: "Almonds (30g)",
        cal: 174,
      },
      b: {
        name: "Cheddar (30g)",
        cal: 121,
      },
    },
    {
      a: {
        name: "Salmon (150g)",
        cal: 248,
      },
      b: {
        name: "Chicken (150g)",
        cal: 165,
      },
    },
    {
      a: {
        name: "Greek Yogurt (200g)",
        cal: 130,
      },
      b: {
        name: "Cottage Cheese (200g)",
        cal: 180,
      },
    },
  ];
function clamp(e, t, i) {
  return Math.min(i, Math.max(t, e));
}
function toPercent(e, t) {
  return clamp(Math.round((e / t) * 100), 0, 100);
}
function MacroProgress({ label: e, eaten: t, target: i, color: r }) {
  const o = toPercent(t, i);
  return d.jsxs("div", {
    className: "mb-1.5",
    children: [
      d.jsxs("div", {
        className: "mb-0.5 flex justify-between",
        style: {
          fontSize: 9,
        },
        children: [
          d.jsx("span", {
            className: "text-gray-700",
            children: e,
          }),
          d.jsxs("span", {
            className: "text-gray-500",
            children: [t, "g / ", i, "g"],
          }),
        ],
      }),
      d.jsx("div", {
        className: "h-1.5 w-full overflow-hidden rounded-full bg-gray-100",
        children: d.jsx("div", {
          className: `h-full rounded-full transition-all duration-500 ${r}`,
          style: {
            width: `${o}%`,
          },
        }),
      }),
    ],
  });
}
function CalorieRing({ fillPct: e }) {
  const t = clamp(e, 0, 100),
    i = 2 * Math.PI * 28,
    r = (t / 100) * i;
  return d.jsxs("svg", {
    viewBox: "0 0 72 72",
    className: "w-16 drop-shadow-sm",
    "aria-hidden": "true",
    children: [
      d.jsx("circle", {
        cx: "36",
        cy: "36",
        r: "28",
        fill: "none",
        stroke: "#eaf7f5",
        strokeWidth: "6",
      }),
      d.jsx("circle", {
        cx: "36",
        cy: "36",
        r: "28",
        fill: "none",
        stroke: "#0e9384",
        strokeWidth: "6",
        strokeLinecap: "round",
        strokeDasharray: `${r} ${i}`,
        transform: "rotate(-90 36 36)",
      }),
      d.jsxs("text", {
        x: "36",
        y: "40",
        textAnchor: "middle",
        fontSize: "11",
        fontWeight: "800",
        fill: "#0a0a0a",
        children: [t, "%"],
      }),
    ],
  });
}
function DemoButton({ children: e, onClick: t, className: i = "" }) {
  return d.jsx("button", {
    type: "button",
    onClick: t,
    className: `inline-flex items-center justify-center rounded-full px-3 py-1 text-[10px] font-bold transition-colors ${i}`,
    children: e,
  });
}
function SectionLabel({ children: e }) {
  return d.jsx("p", {
    className:
      "mb-1 font-mono text-[8px] uppercase tracking-[0.18em] text-gray-500",
    children: e,
  });
}
const demoChoices = [
  {
    id: "calories",
    emoji: "🥣",
    label: "Calories",
    sub: "Daily targets",
  },
  {
    id: "meals",
    emoji: "🍽️",
    label: "Meal suggestions",
    sub: "Log & swap",
  },
  {
    id: "steps",
    emoji: "👟",
    label: "Step counting",
    sub: "Ring & crew",
  },
  {
    id: "games",
    emoji: "🎮",
    label: "Games",
    sub: "Higher or lower",
  },
];
function DemoMenu({ onSelect: e }) {
  return d.jsxs("div", {
    className: "flex h-full flex-col overflow-y-auto px-3 pb-3 pt-2",
    children: [
      d.jsx("p", {
        className:
          "mb-3 text-center font-mono text-[9px] uppercase tracking-widest text-amber-500",
        children: "Demo · sample data",
      }),
      d.jsx("p", {
        className:
          "mb-3 text-center text-[13px] font-black uppercase tracking-wide text-gray-900",
        style: {
          fontFamily: "Bebas Neue, sans-serif",
          letterSpacing: "0.08em",
        },
        children: "Try the good stuff",
      }),
      d.jsx("div", {
        className: "grid grid-cols-2 gap-2",
        children: demoChoices.map((t) =>
          d.jsxs(
            "button",
            {
              type: "button",
              onClick: () => e(t.id),
              className:
                "flex flex-col items-start rounded-2xl bg-gray-50 p-3 text-left transition-colors hover:bg-gray-100 active:bg-gray-200",
              children: [
                d.jsx("span", {
                  className: "mb-1.5 text-xl",
                  children: t.emoji,
                }),
                d.jsx("p", {
                  className: "text-[11px] font-bold text-gray-800",
                  children: t.label,
                }),
                d.jsx("p", {
                  className: "text-[9px] text-gray-400",
                  children: t.sub,
                }),
              ],
            },
            t.id,
          ),
        ),
      }),
      d.jsxs("div", {
        className: "mt-3 rounded-2xl bg-black p-3 text-center",
        children: [
          d.jsx("p", {
            className:
              "text-[9px] font-mono uppercase tracking-widest text-amber-400",
            children: "F1 Nutrition",
          }),
          d.jsx("p", {
            className: "mt-0.5 text-[11px] font-bold text-white",
            children: "Nutrition tracking by F1",
          }),
          d.jsxs("p", {
            className: "mt-1 text-[10px] text-gray-400",
            children: "Explore your sample day.",
          }),
        ],
      }),
    ],
  });
}
function TargetsPreview() {
  return d.jsxs("div", {
    className: "flex h-full flex-col overflow-y-auto px-3 pb-3 pt-2",
    children: [
      d.jsx("p", {
        className:
          "mb-2 text-center font-mono text-[9px] uppercase tracking-widest text-amber-500",
        children: "Demo · sample data",
      }),
      d.jsx("p", {
        className:
          "mb-2 text-[13px] font-black uppercase tracking-wide text-gray-900",
        style: {
          fontFamily: "Bebas Neue, sans-serif",
        },
        children: "Today's numbers",
      }),
      d.jsx("div", {
        className: "grid grid-cols-2 gap-2 mb-3",
        children: [
          {
            label: "Calories",
            value: "2,140 kcal",
            color: "text-amber-500",
          },
          {
            label: "Protein",
            value: "180g",
            color: "text-blue-500",
          },
          {
            label: "Carbs",
            value: "200g",
            color: "text-green-500",
          },
          {
            label: "Fat",
            value: "60g",
            color: "text-rose-400",
          },
        ].map(({ label: e, value: t, color: i }) =>
          d.jsxs(
            "div",
            {
              className: "rounded-2xl bg-gray-50 p-2.5",
              children: [
                d.jsx("p", {
                  className: "text-[9px] text-gray-400",
                  children: e,
                }),
                d.jsx("p", {
                  className: `text-[15px] font-black ${i}`,
                  children: t,
                }),
              ],
            },
            e,
          ),
        ),
      }),
      d.jsxs("div", {
        className: "rounded-2xl bg-gray-50 p-2.5 mb-2",
        children: [
          d.jsx("p", {
            className: "text-[9px] font-semibold text-gray-500 mb-1",
            children: "How we calculate this",
          }),
          d.jsx("p", {
            className: "text-[9px] leading-relaxed text-gray-400",
            children:
              "BMR 1,850 + movement 650 = TDEE 2,500. Your target is 2,000 — a 500 kcal deficit.",
          }),
        ],
      }),
    ],
  });
}
function MealPreview({ eaten: e, loggedMeals: t, onLog: i }) {
  return d.jsxs("div", {
    className: "flex h-full flex-col overflow-y-auto px-3 pb-3 pt-2",
    children: [
      d.jsx("p", {
        className:
          "mb-2 text-center font-mono text-[9px] uppercase tracking-widest text-amber-500",
        children: "Demo · sample data",
      }),
      d.jsx("p", {
        className:
          "mb-1 text-[13px] font-black uppercase tracking-wide text-gray-900",
        style: {
          fontFamily: "Bebas Neue, sans-serif",
        },
        children: "Meal suggestions",
      }),
      d.jsxs("p", {
        className: "mb-3 text-[9px] text-gray-400",
        children: [
          "Built around your goal · ",
          sampleTargets.cal,
          " kcal target",
        ],
      }),
      d.jsxs("div", {
        className: "mb-3 flex gap-2 rounded-2xl bg-gray-50 p-2",
        children: [
          d.jsxs("div", {
            className: "flex-1 text-center",
            children: [
              d.jsx("p", {
                className: "text-[9px] text-gray-400",
                children: "Eaten",
              }),
              d.jsx("p", {
                className: "text-[13px] font-black text-gray-800",
                children: e.cal,
              }),
            ],
          }),
          d.jsx("div", {
            className: "w-px bg-gray-200",
          }),
          d.jsxs("div", {
            className: "flex-1 text-center",
            children: [
              d.jsx("p", {
                className: "text-[9px] text-gray-400",
                children: "Remaining",
              }),
              d.jsx("p", {
                className: "text-[13px] font-black text-amber-500",
                children: sampleTargets.cal - e.cal,
              }),
            ],
          }),
          d.jsx("div", {
            className: "w-px bg-gray-200",
          }),
          d.jsxs("div", {
            className: "flex-1 text-center",
            children: [
              d.jsx("p", {
                className: "text-[9px] text-gray-400",
                children: "Protein",
              }),
              d.jsxs("p", {
                className: "text-[13px] font-black text-blue-500",
                children: [e.protein, "g"],
              }),
            ],
          }),
        ],
      }),
      d.jsx("div", {
        className: "space-y-2",
        children: sampleMeals.map((r) => {
          const o = t.has(r.id);
          return d.jsx(
            "div",
            {
              className: "rounded-2xl bg-white p-2.5 shadow-sm",
              children: d.jsxs("div", {
                className: "flex items-start justify-between gap-2",
                children: [
                  d.jsxs("div", {
                    className: "flex items-center gap-2",
                    children: [
                      d.jsx("span", {
                        className: "text-lg",
                        children: r.emoji,
                      }),
                      d.jsxs("div", {
                        children: [
                          d.jsx("p", {
                            className: "text-[11px] font-bold text-gray-800",
                            children: r.name,
                          }),
                          d.jsxs("p", {
                            className: "text-[9px] text-gray-400",
                            children: [
                              r.cal,
                              " kcal · ",
                              r.protein,
                              "g protein",
                            ],
                          }),
                        ],
                      }),
                    ],
                  }),
                  d.jsxs("div", {
                    className: "flex gap-1 shrink-0",
                    children: [
                      d.jsx(DemoButton, {
                        onClick: () => !o && i(r.id, r.cal, r.protein),
                        className: o
                          ? "bg-green-100 text-green-600"
                          : "bg-black text-white hover:bg-gray-800",
                        children: o ? "✓ Logged" : "Log",
                      }),
                      !o &&
                        d.jsx(DemoButton, {
                          className:
                            "bg-gray-100 text-gray-500 hover:bg-gray-200",
                          children: "Swap",
                        }),
                    ],
                  }),
                ],
              }),
            },
            r.id,
          );
        }),
      }),
    ],
  });
}
function NutritionQuiz() {
  const [e, t] = _.useState(0),
    [i, r] = _.useState(0),
    [o, c] = _.useState(null),
    [u, h] = _.useState(!1),
    p = quizQuestions[e % quizQuestions.length],
    g = (x) => {
      if (u) return;
      const b = p.a.cal >= p.b.cal ? "a" : "b",
        w = x === b;
      (c(w ? "correct" : "wrong"), w && r((S) => S + 1), h(!0));
    },
    y = () => {
      (t((x) => x + 1), c(null), h(!1));
    };
  return d.jsxs("div", {
    className: "flex h-full flex-col overflow-y-auto px-3 pb-3 pt-2",
    children: [
      d.jsx("p", {
        className:
          "mb-2 text-center font-mono text-[9px] uppercase tracking-widest text-amber-500",
        children: "Demo · sample data",
      }),
      d.jsx("p", {
        className:
          "mb-1 text-[13px] font-black uppercase tracking-wide text-gray-900",
        style: {
          fontFamily: "Bebas Neue, sans-serif",
        },
        children: "Games",
      }),
      d.jsx("div", {
        className: "mb-3 grid grid-cols-2 gap-1.5",
        children: [
          {
            label: "Macro match",
            color: "bg-amber-50  text-amber-700",
            emoji: "🃏",
          },
          {
            label: "Higher or lower",
            color: "bg-blue-50   text-blue-700",
            emoji: "📊",
            active: !0,
          },
          {
            label: "Build a bowl",
            color: "bg-green-50  text-green-700",
            emoji: "🥣",
          },
          {
            label: "Read the label",
            color: "bg-rose-50   text-rose-700",
            emoji: "🏷️",
          },
        ].map(({ label: x, color: b, emoji: w, active: S }) =>
          d.jsxs(
            "div",
            {
              className: `rounded-2xl p-2 ${S ? "ring-2 ring-black" : ""} ${b.split(" ")[0]} flex items-center gap-1.5`,
              children: [
                d.jsx("span", {
                  className: "text-sm",
                  children: w,
                }),
                d.jsx("p", {
                  className: `text-[9px] font-bold ${b.split(" ")[1]}`,
                  children: x,
                }),
              ],
            },
            x,
          ),
        ),
      }),
      d.jsxs("div", {
        className: "rounded-2xl bg-gray-50 p-3",
        children: [
          d.jsxs("div", {
            className: "mb-2 flex items-center justify-between",
            children: [
              d.jsx("p", {
                className:
                  "text-[10px] font-bold uppercase tracking-wide text-gray-700",
                children: "Higher or lower?",
              }),
              d.jsxs("p", {
                className: "text-[9px] font-mono text-amber-500",
                children: ["Score: ", i],
              }),
            ],
          }),
          d.jsx("p", {
            className: "mb-2 text-[9px] text-gray-500",
            children: "Which has more calories per serving?",
          }),
          d.jsx("div", {
            className: "flex gap-2",
            children: ["a", "b"].map((x) => {
              const b = p[x],
                w = p.a.cal >= p.b.cal ? "a" : "b";
              let S = "bg-white hover:bg-gray-100";
              return (
                u && (S = x === w ? "bg-green-100" : "bg-red-50"),
                d.jsxs(
                  "button",
                  {
                    type: "button",
                    onClick: () => g(x),
                    disabled: u,
                    className: `flex-1 rounded-xl p-2 text-left transition-colors ${S} border border-gray-200`,
                    children: [
                      d.jsx("p", {
                        className: "text-[10px] font-semibold text-gray-800",
                        children: b.name,
                      }),
                      u &&
                        d.jsxs("p", {
                          className:
                            "mt-0.5 text-[9px] font-bold text-gray-500",
                          children: [b.cal, " kcal"],
                        }),
                    ],
                  },
                  x,
                )
              );
            }),
          }),
          o &&
            d.jsx("div", {
              className: `mt-2 rounded-xl p-2 text-center text-[10px] font-bold ${o === "correct" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`,
              children: o === "correct" ? "✓ Correct!" : "✗ Not quite",
            }),
          u &&
            d.jsx("button", {
              type: "button",
              onClick: y,
              className:
                "mt-2 w-full rounded-full bg-black py-1.5 text-[10px] font-bold text-white hover:bg-gray-800",
              children: "Next round →",
            }),
        ],
      }),
    ],
  });
}
function HomeScreen({ eaten: e, water: t, onAddWater: i, onOpenLog: r }) {
  const [o, c] = _.useState(!1),
    u = sampleTargets.cal - e.cal,
    h = toPercent(e.cal, sampleTargets.cal);
  return d.jsxs("div", {
    className: "flex h-full flex-col overflow-y-auto px-3 pb-3 pt-2",
    children: [
      d.jsxs("div", {
        className: "mb-2 flex items-center justify-between",
        children: [
          d.jsxs("div", {
            children: [
              d.jsx("p", {
                className: "text-[9px] text-gray-400",
                children: "Good morning",
              }),
              d.jsx("p", {
                className: "text-[12px] font-black text-gray-900",
                children: "Sample User (demo)",
              }),
            ],
          }),
        ],
      }),
      d.jsxs("div", {
        className: "mb-2 flex items-center gap-3 rounded-2xl bg-gray-50 p-2.5",
        children: [
          d.jsx(CalorieRing, {
            fillPct: h,
          }),
          d.jsxs("div", {
            className: "flex-1",
            children: [
              d.jsx("p", {
                className: "text-[9px] text-gray-400",
                children: "Calories remaining",
              }),
              d.jsx("p", {
                className: "text-[20px] font-black leading-none text-gray-900",
                children: u,
              }),
              d.jsxs("p", {
                className: "text-[9px] text-gray-400",
                children: ["of ", sampleTargets.cal, " target"],
              }),
            ],
          }),
        ],
      }),
      d.jsxs("div", {
        className: "mb-2 rounded-2xl bg-gray-50 p-2.5",
        children: [
          d.jsx(MacroProgress, {
            label: "Protein",
            eaten: e.protein,
            target: sampleTargets.protein,
            color: "bg-amber-400",
          }),
          d.jsx(MacroProgress, {
            label: "Carbs",
            eaten: e.carbs,
            target: sampleTargets.carbs,
            color: "bg-blue-400",
          }),
          d.jsx(MacroProgress, {
            label: "Fat",
            eaten: e.fat,
            target: sampleTargets.fat,
            color: "bg-rose-400",
          }),
        ],
      }),
      d.jsxs("div", {
        className: "mb-2 rounded-2xl bg-gray-50 p-2.5",
        children: [
          d.jsxs("div", {
            className: "flex items-center justify-between",
            children: [
              d.jsx("p", {
                className: "text-[9px] font-semibold text-gray-700",
                children: "In a deficit",
              }),
              d.jsxs("button", {
                type: "button",
                onClick: () => c((p) => !p),
                className: "text-[8px] text-amber-500 underline",
                children: ["How we calculate this ", o ? "▲" : "▼"],
              }),
            ],
          }),
          o &&
            d.jsx("p", {
              className: "mt-1 text-[9px] leading-relaxed text-gray-400",
              children:
                "BMR 1,850 + movement 650 = TDEE 2,500. Target 2,000 = 500 kcal deficit.",
            }),
        ],
      }),
      d.jsxs("div", {
        className:
          "mb-2 rounded-2xl border border-gray-100 bg-white p-2.5 shadow-sm",
        children: [
          d.jsx(SectionLabel, {
            children: "Today's lesson",
          }),
          d.jsx("p", {
            className: "text-[11px] font-semibold text-gray-800",
            children: "Why protein keeps you full",
          }),
          d.jsx("p", {
            className: "mt-0.5 text-[9px] text-gray-400",
            children:
              "Protein triggers satiety hormones more than carbs or fat. Aim for 30g+ per meal.",
          }),
        ],
      }),
      d.jsxs("div", {
        className: "mb-2 rounded-2xl border border-amber-100 bg-amber-50 p-2.5",
        children: [
          d.jsx(SectionLabel, {
            children: "Label detective",
          }),
          d.jsx("p", {
            className: "text-[11px] font-semibold text-gray-800",
            children: "Read the label game",
          }),
          d.jsx("p", {
            className: "mt-0.5 text-[9px] text-gray-400",
            children: "Spot the hidden sugar in today's label challenge.",
          }),
        ],
      }),
      d.jsxs("div", {
        className: "mb-2",
        children: [
          d.jsx(SectionLabel, {
            children: "Log food",
          }),
          d.jsx("div", {
            className: "flex gap-1.5 flex-wrap",
            children: ["Scan", "Search", "Type it", "Recipes"].map((p) =>
              d.jsx(
                "button",
                {
                  type: "button",
                  onClick: r,
                  className:
                    "rounded-full bg-black px-2.5 py-1 text-[9px] font-bold text-white hover:bg-gray-800",
                  children: p,
                },
                p,
              ),
            ),
          }),
        ],
      }),
      d.jsxs("div", {
        className: "mb-2",
        children: [
          d.jsx(SectionLabel, {
            children: "Meals",
          }),
          ["Breakfast", "Lunch", "Dinner", "Snacks"].map((p, g) =>
            d.jsxs(
              "div",
              {
                className:
                  "mb-1 flex items-center justify-between rounded-xl bg-gray-50 px-2.5 py-1.5",
                children: [
                  d.jsx("p", {
                    className: "text-[10px] font-semibold text-gray-700",
                    children: p,
                  }),
                  d.jsxs("p", {
                    className: "text-[9px] text-gray-400",
                    children: [[310, 480, 0, 130][g], " kcal"],
                  }),
                ],
              },
              p,
            ),
          ),
        ],
      }),
      d.jsxs("div", {
        className: "mb-2 rounded-2xl bg-blue-50 p-2.5",
        children: [
          d.jsx(SectionLabel, {
            children: "Water",
          }),
          d.jsx("div", {
            className: "flex items-center gap-1.5",
            children: Array.from({
              length: 8,
            }).map((p, g) =>
              d.jsx(
                "button",
                {
                  type: "button",
                  onClick: i,
                  className: `h-5 w-5 rounded-full border text-[10px] transition-colors ${g < t ? "border-blue-400 bg-blue-400 text-white" : "border-blue-200 bg-white text-blue-300"}`,
                  children: "💧",
                },
                g,
              ),
            ),
          }),
          d.jsxs("p", {
            className: "mt-1 text-[9px] text-blue-400",
            children: [t, " / 8 glasses"],
          }),
        ],
      }),
      d.jsxs("div", {
        className: "mb-2 rounded-2xl bg-gray-50 p-2.5",
        children: [
          d.jsx(SectionLabel, {
            children: "Daily quests · Bowl Points",
          }),
          [
            {
              label: "Log breakfast",
              done: !0,
              pts: 10,
            },
            {
              label: "Hit protein target",
              done: !1,
              pts: 20,
            },
            {
              label: "Log 8 glasses water",
              done: !1,
              pts: 10,
            },
          ].map(({ label: p, done: g, pts: y }) =>
            d.jsxs(
              "div",
              {
                className: "flex items-center justify-between py-1",
                children: [
                  d.jsxs("div", {
                    className: "flex items-center gap-1.5",
                    children: [
                      d.jsx("span", {
                        className: `text-[10px] ${g ? "text-green-500" : "text-gray-300"}`,
                        children: g ? "✓" : "○",
                      }),
                      d.jsx("p", {
                        className: `text-[9px] ${g ? "text-gray-400 line-through" : "text-gray-700"}`,
                        children: p,
                      }),
                    ],
                  }),
                  d.jsxs("p", {
                    className: "text-[8px] font-mono text-amber-500",
                    children: ["+", y, " pts"],
                  }),
                ],
              },
              p,
            ),
          ),
        ],
      }),
      d.jsxs("div", {
        className: "rounded-2xl bg-gray-50 p-2.5",
        children: [
          d.jsx(SectionLabel, {
            children: "Wins",
          }),
          d.jsx("p", {
            className: "text-[9px] text-gray-400",
            children: "Log a win for today — anything counts.",
          }),
          d.jsx("div", {
            className:
              "mt-1.5 rounded-xl border border-dashed border-gray-200 p-1.5 text-center text-[9px] text-gray-300",
            children: "Demo — no input sent",
          }),
        ],
      }),
    ],
  });
}
function StepsScreen({ steps: e, onAdd: t }) {
  const i = toPercent(e, ac),
    r = 2 * Math.PI * 38,
    o = (i / 100) * r;
  return d.jsxs("div", {
    className: "flex h-full flex-col overflow-y-auto px-3 pb-3 pt-2",
    children: [
      d.jsx("p", {
        className:
          "mb-2 text-center font-mono text-[9px] uppercase tracking-widest text-amber-500",
        children: "Demo · sample data",
      }),
      d.jsxs("div", {
        className: "flex flex-col items-center mb-3",
        children: [
          d.jsxs("svg", {
            viewBox: "0 0 96 96",
            className: "w-24",
            "aria-label": `${e} of ${ac} steps`,
            children: [
              d.jsx("circle", {
                cx: "48",
                cy: "48",
                r: "38",
                fill: "none",
                stroke: "#eaf7f5",
                strokeWidth: "8",
              }),
              d.jsx("circle", {
                cx: "48",
                cy: "48",
                r: "38",
                fill: "none",
                stroke: "#0e9384",
                strokeWidth: "8",
                strokeLinecap: "round",
                strokeDasharray: `${o} ${r}`,
                transform: "rotate(-90 48 48)",
              }),
              d.jsx("text", {
                x: "48",
                y: "44",
                textAnchor: "middle",
                fontSize: "13",
                fontWeight: "800",
                fill: "#0a0a0a",
                children: e.toLocaleString(),
              }),
              d.jsxs("text", {
                x: "48",
                y: "57",
                textAnchor: "middle",
                fontSize: "8",
                fill: "#9ca3af",
                children: ["/ ", ac.toLocaleString(), " goal"],
              }),
            ],
          }),
          d.jsxs("p", {
            className: "text-[10px] text-gray-500",
            children: [Math.max(0, ac - e).toLocaleString(), " steps to goal"],
          }),
          d.jsx("button", {
            type: "button",
            onClick: t,
            className:
              "mt-2 rounded-full bg-black px-4 py-1.5 text-[10px] font-bold text-white hover:bg-gray-800",
            children: "+ 500 steps (demo)",
          }),
        ],
      }),
      d.jsxs("div", {
        className: "mb-3",
        children: [
          d.jsx(SectionLabel, {
            children: "This week",
          }),
          d.jsx("div", {
            className: "flex gap-1",
            children: iH.map((c, u) => {
              const h = u === 4 ? e : aH[u],
                p = toPercent(h, ac);
              return d.jsxs(
                "div",
                {
                  className: "flex flex-1 flex-col items-center gap-0.5",
                  children: [
                    d.jsx("div", {
                      className:
                        "relative h-10 w-full overflow-hidden rounded-full bg-gray-100",
                      children: d.jsx("div", {
                        className:
                          "absolute bottom-0 w-full rounded-full bg-amber-400 transition-all duration-500",
                        style: {
                          height: `${p}%`,
                        },
                      }),
                    }),
                    d.jsx("p", {
                      className: "text-[8px] text-gray-400",
                      children: c,
                    }),
                  ],
                },
                u,
              );
            }),
          }),
        ],
      }),
      d.jsx(SectionLabel, {
        children: "Sample crew",
      }),
      d.jsx("div", {
        className: "space-y-1",
        children: nH.map((c, u) => {
          const h = c.name.startsWith("You"),
            p = h ? e : c.steps;
          return d.jsxs(
            "div",
            {
              className: `flex items-center justify-between rounded-xl px-2.5 py-1.5 ${h ? "bg-amber-50 ring-1 ring-amber-200" : "bg-gray-50"}`,
              children: [
                d.jsxs("div", {
                  className: "flex items-center gap-2",
                  children: [
                    d.jsxs("span", {
                      className:
                        "w-4 text-center text-[9px] font-bold text-gray-400",
                      children: ["#", u + 1],
                    }),
                    d.jsx("p", {
                      className: "text-[10px] font-medium text-gray-700",
                      children: c.name,
                    }),
                  ],
                }),
                d.jsx("p", {
                  className: "text-[10px] font-semibold text-gray-600",
                  children: p.toLocaleString(),
                }),
              ],
            },
            c.name,
          );
        }),
      }),
    ],
  });
}
function FoodLog({ eaten: e, added: t, onAdd: i, onReset: r }) {
  return d.jsxs("div", {
    className: "flex h-full flex-col overflow-y-auto px-3 pb-3 pt-2",
    children: [
      d.jsx("p", {
        className:
          "mb-2 text-center font-mono text-[9px] uppercase tracking-widest text-amber-500",
        children: "Demo · sample data",
      }),
      d.jsx("div", {
        className: "mb-3 grid grid-cols-4 gap-1.5",
        children: [
          {
            label: "Search",
            emoji: "🔍",
          },
          {
            label: "Type it",
            emoji: "✏️",
          },
          {
            label: "Barcode",
            emoji: "📷",
          },
          {
            label: "From plan",
            emoji: "📋",
          },
          {
            label: "Water",
            emoji: "💧",
          },
          {
            label: "Workout",
            emoji: "🏃",
          },
          {
            label: "Win",
            emoji: "🏆",
          },
          {
            label: "Mood",
            emoji: "😊",
          },
        ].map(({ label: o, emoji: c }) =>
          d.jsxs(
            "div",
            {
              className:
                "flex flex-col items-center rounded-xl bg-gray-50 p-1.5",
              children: [
                d.jsx("span", {
                  className: "text-sm",
                  children: c,
                }),
                d.jsx("p", {
                  className: "mt-0.5 text-[8px] text-gray-500",
                  children: o,
                }),
              ],
            },
            o,
          ),
        ),
      }),
      d.jsxs("div", {
        className:
          "mb-2 flex items-center justify-between rounded-2xl bg-gray-50 p-2",
        children: [
          d.jsxs("div", {
            children: [
              d.jsx("p", {
                className: "text-[9px] text-gray-400",
                children: "Eaten today",
              }),
              d.jsxs("p", {
                className: "text-[14px] font-black text-gray-800",
                children: [
                  e.cal,
                  " ",
                  d.jsxs("span", {
                    className: "text-[9px] font-normal text-gray-400",
                    children: ["/ ", sampleTargets.cal],
                  }),
                ],
              }),
            ],
          }),
          d.jsx("button", {
            type: "button",
            onClick: r,
            className:
              "rounded-full bg-gray-200 px-2 py-0.5 text-[8px] font-semibold text-gray-500 hover:bg-gray-300",
            children: "Reset demo",
          }),
        ],
      }),
      d.jsx(SectionLabel, {
        children: "Quick add",
      }),
      d.jsx("div", {
        className: "space-y-1.5",
        children: sampleFoods.map((o) => {
          const c = t.has(o.id);
          return d.jsxs(
            "div",
            {
              className:
                "flex items-center justify-between rounded-xl bg-white px-2.5 py-2 shadow-sm",
              children: [
                d.jsxs("div", {
                  className: "flex items-center gap-2",
                  children: [
                    d.jsx("span", {
                      className: "text-base",
                      children: o.emoji,
                    }),
                    d.jsxs("div", {
                      children: [
                        d.jsx("p", {
                          className: "text-[11px] font-semibold text-gray-800",
                          children: o.name,
                        }),
                        d.jsxs("p", {
                          className: "text-[9px] text-gray-400",
                          children: [
                            o.cal,
                            " cal · P",
                            o.protein,
                            "g C",
                            o.carbs,
                            "g F",
                            o.fat,
                            "g",
                          ],
                        }),
                      ],
                    }),
                  ],
                }),
                d.jsx("button", {
                  type: "button",
                  onClick: () => !c && i(o.id),
                  disabled: c,
                  className: `rounded-full px-2.5 py-1 text-[9px] font-bold transition-colors ${c ? "bg-green-100 text-green-600 cursor-default" : "bg-black text-white hover:bg-gray-800"}`,
                  children: c ? "✓" : "+ Add",
                }),
              ],
            },
            o.id,
          );
        }),
      }),
    ],
  });
}
function ChatPreview() {
  return d.jsxs("div", {
    className: "flex h-full flex-col overflow-y-auto px-3 pb-3 pt-2",
    children: [
      d.jsx("p", {
        className:
          "mb-2 text-center font-mono text-[9px] uppercase tracking-widest text-amber-500",
        children: "Demo · sample data",
      }),
      d.jsx(SectionLabel, {
        children: "Rooms",
      }),
      d.jsx("div", {
        className: "mb-3 space-y-1",
        children: [
          {
            name: "Crew chat (demo)",
            unread: 3,
            isLive: !1,
          },
          {
            name: "LIVE room",
            unread: 0,
            isLive: !0,
          },
          {
            name: "Announcements",
            unread: 1,
            isLive: !1,
          },
        ].map(({ name: e, unread: t, isLive: i }) =>
          d.jsxs(
            "div",
            {
              className:
                "flex items-center justify-between rounded-xl bg-gray-50 px-2.5 py-2",
              children: [
                d.jsxs("div", {
                  className: "flex items-center gap-2",
                  children: [
                    i &&
                      d.jsxs("span", {
                        className:
                          "flex items-center gap-0.5 rounded-full bg-red-500 px-1.5 py-0.5",
                        children: [
                          d.jsx("span", {
                            className: "h-1 w-1 rounded-full bg-white",
                          }),
                          d.jsx("span", {
                            className: "text-[7px] font-bold text-white",
                            children: "LIVE",
                          }),
                        ],
                      }),
                    d.jsx("p", {
                      className: "text-[10px] font-medium text-gray-700",
                      children: e,
                    }),
                  ],
                }),
                t > 0 &&
                  d.jsx("span", {
                    className:
                      "flex h-4 w-4 items-center justify-center rounded-full bg-black text-[8px] font-bold text-white",
                    children: t,
                  }),
              ],
            },
            e,
          ),
        ),
      }),
      d.jsxs("div", {
        className: "mb-3 rounded-2xl bg-black p-3",
        children: [
          d.jsx("p", {
            className:
              "font-mono text-[8px] uppercase tracking-widest text-amber-400",
            children: "Sample coach",
          }),
          d.jsx("p", {
            className: "mt-1 text-[11px] leading-snug text-white",
            children: sampleMessages[0].text,
          }),
        ],
      }),
      d.jsx("div", {
        className: "mb-3 space-y-1.5",
        children: sampleMessages.slice(1).map((e) =>
          d.jsxs(
            "div",
            {
              className: "rounded-xl bg-gray-50 p-2",
              children: [
                d.jsx("p", {
                  className: "text-[8px] font-bold text-gray-400",
                  children: e.author,
                }),
                d.jsx("p", {
                  className: "text-[10px] text-gray-700",
                  children: e.text,
                }),
              ],
            },
            e.id,
          ),
        ),
      }),
      d.jsx(SectionLabel, {
        children: "Help topics",
      }),
      d.jsx("div", {
        className: "mb-3 flex flex-wrap gap-1.5",
        children: [
          "Macros 101",
          "Meal timing",
          "Protein sources",
          "Deficit vs surplus",
        ].map((e) =>
          d.jsx(
            "span",
            {
              className:
                "rounded-full bg-gray-100 px-2 py-0.5 text-[9px] text-gray-600",
              children: e,
            },
            e,
          ),
        ),
      }),
      d.jsxs("div", {
        className: "rounded-2xl border border-amber-200 bg-amber-50 p-2.5",
        children: [
          d.jsx("p", {
            className: "text-[9px] font-bold text-amber-700",
            children: "Ask Sample coaching",
          }),
          d.jsx("p", {
            className: "mt-0.5 text-[9px] text-gray-500",
            children:
              "This sample chat shows how coaching messages can appear in the app.",
          }),
        ],
      }),
      d.jsx("div", {
        className:
          "mt-3 rounded-xl border border-dashed border-gray-200 p-2 text-center",
        children: d.jsx("p", {
          className: "text-[9px] text-gray-300",
          children: "Chat is demo-only — no messages sent",
        }),
      }),
    ],
  });
}
function ProfilePreview() {
  return d.jsxs("div", {
    className: "flex h-full flex-col overflow-y-auto px-3 pb-3 pt-2",
    children: [
      d.jsx("p", {
        className:
          "mb-2 text-center font-mono text-[9px] uppercase tracking-widest text-amber-500",
        children: "Demo · sample data",
      }),
      d.jsxs("div", {
        className: "mb-3 flex items-center gap-3 rounded-2xl bg-gray-50 p-3",
        children: [
          d.jsx("div", {
            className:
              "flex h-10 w-10 items-center justify-center rounded-full bg-black text-sm font-bold text-white",
            children: "S",
          }),
          d.jsxs("div", {
            children: [
              d.jsx("p", {
                className: "text-[12px] font-semibold text-gray-800",
                children: "Sample User",
              }),
              d.jsx("p", {
                className: "text-[9px] text-gray-400",
                children: "Sample member · 🔥 12-day streak",
              }),
            ],
          }),
        ],
      }),
      d.jsx("div", {
        className: "mb-3 grid grid-cols-3 gap-2",
        children: [
          {
            label: "Cal target",
            value: "2,000",
          },
          {
            label: "Protein",
            value: "160g",
          },
          {
            label: "Weight",
            value: "76.2 kg",
          },
          {
            label: "Streak",
            value: "12 days",
          },
          {
            label: "Bowl pts",
            value: "340",
          },
          {
            label: "Plan",
            value: "Custom",
          },
        ].map(({ label: e, value: t }) =>
          d.jsxs(
            "div",
            {
              className: "rounded-xl bg-gray-50 p-2",
              children: [
                d.jsx("p", {
                  className: "text-[8px] text-gray-400",
                  children: e,
                }),
                d.jsx("p", {
                  className: "text-[12px] font-black text-gray-800",
                  children: t,
                }),
              ],
            },
            e,
          ),
        ),
      }),
      d.jsx(SectionLabel, {
        children: "Menu",
      }),
      d.jsx("div", {
        className: "space-y-1",
        children: [
          "My meal plan",
          "Recipes",
          "Lessons & games",
          "Rewards / Bowl Points",
          "My journey",
          "Wins & wraps",
          "Deficit or surplus",
          "Coaching",
          "Profile",
          "Settings",
          "Help",
        ].map((e) =>
          d.jsxs(
            "div",
            {
              className:
                "flex items-center justify-between rounded-xl bg-gray-50 px-2.5 py-2",
              children: [
                d.jsx("p", {
                  className: "text-[10px] text-gray-700",
                  children: e,
                }),
                d.jsx("span", {
                  className: "text-[10px] text-gray-300",
                  children: "›",
                }),
              ],
            },
            e,
          ),
        ),
      }),
    ],
  });
}
function NutritionDemo() {
  const [e, t] = _.useState("home"),
    [i, r] = _.useState(new Set()),
    [o, c] = _.useState(new Set()),
    [u, h] = _.useState(8432),
    [p, g] = _.useState(3),
    [y, x] = _.useState(null),
    [b, w] = _.useState(!1),
    S = {
      ...sampleTotals,
    };
  (i.forEach((Q) => {
    const Z = sampleFoods.find((ue) => ue.id === Q);
    Z &&
      ((S.cal += Z.cal),
      (S.protein += Z.protein),
      (S.carbs += Z.carbs),
      (S.fat += Z.fat));
  }),
    o.forEach((Q) => {
      const Z = sampleMeals.find((ue) => ue.id === Q);
      Z && ((S.cal += Z.cal), (S.protein += Z.protein));
    }));
  const E = (Q) => r((Z) => new Set([...Z, Q])),
    T = (Q, Z, ue) => c((re) => new Set([...re, Q])),
    R = () => {
      (r(new Set()), c(new Set()));
    },
    A = () => h((Q) => Math.min(Q + 500, 15e3)),
    $ = () => g((Q) => Math.min(Q + 1, 8)),
    K = (Q) => {
      (w(!1),
        x(Q),
        t(
          {
            calories: "home",
            meals: "log",
            steps: "steps",
            games: "home",
          }[Q],
        ));
    },
    Y = () => {
      (w(!0), x(null));
    },
    se = () =>
      b
        ? d.jsx(DemoMenu, {
            onSelect: K,
          })
        : y === "calories"
          ? d.jsx(TargetsPreview, {})
          : y === "meals"
            ? d.jsx(MealPreview, {
                eaten: S,
                loggedMeals: o,
                onLog: T,
              })
            : y === "steps"
              ? d.jsx(StepsScreen, {
                  steps: u,
                  onAdd: A,
                })
              : y === "games"
                ? d.jsx(NutritionQuiz, {})
                : e === "home"
                  ? d.jsx(HomeScreen, {
                      eaten: S,
                      water: p,
                      onAddWater: $,
                      onOpenLog: () => t("log"),
                    })
                  : e === "steps"
                    ? d.jsx(StepsScreen, {
                        steps: u,
                        onAdd: A,
                      })
                    : e === "log"
                      ? d.jsx(FoodLog, {
                          eaten: S,
                          added: i,
                          onAdd: E,
                          onReset: R,
                        })
                      : e === "chat"
                        ? d.jsx(ChatPreview, {})
                        : e === "me"
                          ? d.jsx(ProfilePreview, {})
                          : null,
    F = (Q) => {
      (t(Q), x(null), w(!1));
    },
    O = (Q) => e === Q && !y && !b;
  return d.jsxs("div", {
    className: "flex w-full flex-col items-center",
    id: "app-demo",
    children: [
      d.jsxs("div", {
        className:
          "mb-3 flex w-full max-w-[300px] items-center justify-between gap-2",
        children: [
          d.jsx("button", {
            type: "button",
            onClick: Y,
            className:
              "rounded-full border border-black/20 bg-white px-3 py-1.5 text-[10px] font-bold text-black shadow-sm transition-colors hover:bg-gray-50",
            children: "ALL DEMOS",
          }),
        ],
      }),
      d.jsxs("div", {
        className: "relative flex-shrink-0",
        style: {
          width: "min(300px, 92vw)",
        },
        children: [
          d.jsx("div", {
            className: "relative overflow-hidden bg-black shadow-2xl",
            style: {
              borderRadius: 44,
              padding: 6,
              height: "min(640px, 82vh)",
            },
            children: d.jsxs("div", {
              className: "relative flex flex-col overflow-hidden bg-white",
              style: {
                borderRadius: 38,
                height: "100%",
              },
              children: [
                d.jsxs("div", {
                  className: "relative flex-shrink-0 bg-white",
                  style: {
                    paddingTop: 14,
                    paddingBottom: 6,
                    paddingLeft: 16,
                    paddingRight: 16,
                  },
                  children: [
                    d.jsx("div", {
                      className: "absolute left-1/2 -translate-x-1/2 bg-black",
                      style: {
                        top: 8,
                        width: 80,
                        height: 20,
                        borderRadius: 10,
                        zIndex: 10,
                      },
                    }),
                    d.jsxs("div", {
                      className: "flex items-center justify-between",
                      style: {
                        paddingTop: 6,
                      },
                      children: [
                        d.jsx("span", {
                          className: "text-[9px] font-semibold text-gray-800",
                          children: "9:41",
                        }),
                        d.jsx("span", {
                          className: "text-[9px] text-gray-800",
                          children: "●●●",
                        }),
                      ],
                    }),
                    d.jsxs("div", {
                      className: "mt-1.5 flex items-center justify-between",
                      children: [
                        d.jsxs("div", {
                          children: [
                            d.jsx("p", {
                              className:
                                "text-[14px] font-normal leading-none text-gray-900",
                              style: {
                                fontFamily: "Bebas Neue, sans-serif",
                                letterSpacing: "0.1em",
                              },
                              children: d.jsxs("span", {
                                className: "nutrition-phone-brand",
                                children: [
                                  d.jsx("img", {
                                    src: "/assets/fast-finance-mark.svg",
                                    alt: "",
                                  }),
                                  "NUTRITION",
                                ],
                              }),
                            }),
                            d.jsx("p", {
                              className:
                                "mt-0.5 text-[8px] leading-none text-gray-500",
                              style: {
                                fontFamily: "DM Mono, monospace",
                              },
                              children: "Nutrition tracking by F1",
                            }),
                          ],
                        }),
                        d.jsx("span", {
                          className:
                            "rounded-full bg-[hsl(var(--demo-badge-bg))] px-2 py-0.5 text-[7px] font-bold uppercase tracking-widest text-[hsl(var(--demo-badge-text))]",
                          children: "Demo",
                        }),
                      ],
                    }),
                  ],
                }),
                d.jsx("div", {
                  className: "phone-scroll flex-1 overflow-y-auto",
                  style: {
                    scrollbarWidth: "none",
                    paddingBottom: 80,
                  },
                  children: se(),
                }),
                d.jsxs("div", {
                  className:
                    "absolute bottom-0 left-0 right-0 flex items-stretch border-t border-gray-100 bg-white",
                  style: {
                    zIndex: 20,
                    paddingBottom: 8,
                    paddingTop: 5,
                  },
                  children: [
                    d.jsxs("button", {
                      type: "button",
                      onClick: () => F("home"),
                      className: `flex flex-1 flex-col items-center justify-center gap-0.5 transition-colors ${O("home") ? "text-amber-500" : "text-gray-400"}`,
                      children: [
                        d.jsx("span", {
                          className: "text-base leading-none",
                          children: "⌂",
                        }),
                        d.jsx("span", {
                          className: "text-[7px] font-semibold leading-none",
                          children: "Home",
                        }),
                      ],
                    }),
                    d.jsxs("button", {
                      type: "button",
                      onClick: () => F("steps"),
                      className: `flex flex-1 flex-col items-center justify-center gap-0.5 transition-colors ${O("steps") ? "text-amber-500" : "text-gray-400"}`,
                      children: [
                        d.jsx("span", {
                          className: "text-base leading-none",
                          children: "👟",
                        }),
                        d.jsx("span", {
                          className: "text-[7px] font-semibold leading-none",
                          children: "Steps",
                        }),
                      ],
                    }),
                    d.jsxs("button", {
                      type: "button",
                      onClick: () => F("log"),
                      className:
                        "flex flex-1 flex-col items-center justify-center gap-0.5",
                      children: [
                        d.jsx("span", {
                          className:
                            "flex h-7 w-7 items-center justify-center rounded-full bg-black text-white shadow-md",
                          style: {
                            fontSize: 16,
                            lineHeight: 1,
                          },
                          children: "＋",
                        }),
                        d.jsx("span", {
                          className:
                            "text-[7px] font-semibold leading-none text-gray-400",
                          children: "Log",
                        }),
                      ],
                    }),
                    d.jsxs("button", {
                      type: "button",
                      onClick: () => F("chat"),
                      className: `flex flex-1 flex-col items-center justify-center gap-0.5 transition-colors ${O("chat") ? "text-amber-500" : "text-gray-400"}`,
                      children: [
                        d.jsx("span", {
                          className: "text-base leading-none",
                          children: "💬",
                        }),
                        d.jsx("span", {
                          className: "text-[7px] font-semibold leading-none",
                          children: "Chat",
                        }),
                      ],
                    }),
                    d.jsxs("button", {
                      type: "button",
                      onClick: () => F("me"),
                      className: `flex flex-1 flex-col items-center justify-center gap-0.5 transition-colors ${O("me") ? "text-amber-500" : "text-gray-400"}`,
                      children: [
                        d.jsx("span", {
                          className: "text-base leading-none",
                          children: "◉",
                        }),
                        d.jsx("span", {
                          className: "text-[7px] font-semibold leading-none",
                          children: "Me",
                        }),
                      ],
                    }),
                  ],
                }),
              ],
            }),
          }),
          d.jsx("p", {
            className:
              "mt-3 text-center font-mono text-[9px] uppercase tracking-widest text-[hsl(var(--muted-foreground))]",
            children: "Demo · sample data only",
          }),
        ],
      }),
      d.jsx("style", {
        children: ".phone-scroll::-webkit-scrollbar { display: none; }",
      }),
    ],
  });
}

createRoot(document.getElementById("app")).render(d.jsx(NutritionDemo, {}));
