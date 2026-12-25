const number = new Intl.NumberFormat("sl-SI", { maximumFractionDigits: 1 });
const plural = new Intl.PluralRules("sl-SI");

export const fmt = (n: number) => number.format(n);

type Forms = { one: string; two: string; few: string; other: string };
export const count = (n: number, forms: Forms) => `${fmt(n)} ${forms[plural.select(n) as keyof Forms] ?? forms.other}`;

export const LIFTS: Forms = { one: "žičniška naprava", two: "žičniški napravi", few: "žičniške naprave", other: "žičniških naprav" };

export const LIFT_TYPES: Record<string, string> = {
  chair_lift: "sedežnica", gondola: "kabinska žičnica", cable_car: "nihalka", "t-bar": "vlečnica", drag_lift: "vlečnica",
  platter: "vlečnica", "j-bar": "vlečnica", rope_tow: "vlečnica", magic_carpet: "tekoči trak",
};
