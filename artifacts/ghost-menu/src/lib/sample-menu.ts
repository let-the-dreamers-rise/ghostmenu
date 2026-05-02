import { AnalyzeMenuBodyMood, type AnalyzeMenuBody } from "@workspace/api-client-react";

export interface SampleMenu {
  label: string;
  body: AnalyzeMenuBody;
}

export const SAMPLE_MENUS: SampleMenu[] = [
  {
    label: "Pizzeria Bianco · Phoenix",
    body: {
      menuText: `PIZZAS
Margherita — tomato sauce, fresh mozzarella, basil. $16
Marinara — tomato sauce, oregano, garlic. $14
Wiseguy — wood-roasted onion, smoked mozzarella, fennel sausage. $20
Rosa — red onion, parmigiano-reggiano, rosemary, Arizona pistachios. $18
Sonny Boy — tomato sauce, fresh mozzarella, salami, gaeta olives. $20

ANTIPASTI
Spuntini — chef's selection of small bites. $14
Bianco insalata — local greens, marinated cucumber, olive oil, sea salt. $11
Wood-roasted local vegetables. market

DOLCI
Affogato — vanilla gelato, espresso. $9
Olive oil cake — citrus, candied pistachio. $10`,
      mood: AnalyzeMenuBodyMood.adventurous,
      restaurantName: "Pizzeria Bianco",
      location: "Phoenix, AZ",
      cuisineContext: "Wood-fired Neapolitan pizza",
    },
  },
  {
    label: "Joe's Shanghai · NYC",
    body: {
      menuText: `SOUP DUMPLINGS
Pork soup dumplings (8 pc). $9.95
Crab and pork soup dumplings (8 pc). $13.95

NOODLES
Shanghai pan-fried noodles with chicken. $14.95
Cold sesame noodles. $9.95

CLASSICS
Scallion pancakes. $7.95
Sautéed pea shoots with garlic. $18.95
Hot and sour soup (large). $9.95
Salt and pepper shrimp. $26.95
Braised pork belly with preserved vegetable. $22.95`,
      mood: AnalyzeMenuBodyMood.hungry,
      restaurantName: "Joe's Shanghai",
      location: "NYC",
      cuisineContext: "Shanghainese",
    },
  },
];
