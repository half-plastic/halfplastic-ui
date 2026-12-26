export type Unit = 'cup' | 'tsp';

export type Ingredient = {
  id: string;
  /** For the recipe as written, 12 servings. */
  amount: number;
  unit?: Unit;
  name: string;
  /** Name for one or less, where it differs. */
  one?: string;
};

export const INGREDIENTS: Ingredient[] = [
  { id: 'butter', amount: 1, unit: 'cup', name: 'unsalted butter, softened' },
  { id: 'granulated', amount: 1, unit: 'cup', name: 'granulated sugar' },
  { id: 'brown', amount: 1, unit: 'cup', name: 'packed brown sugar' },
  { id: 'eggs', amount: 2, name: 'large eggs', one: 'large egg' },
  { id: 'vanilla', amount: 1, unit: 'tsp', name: 'vanilla extract' },
  { id: 'flour', amount: 3, unit: 'cup', name: 'all-purpose flour' },
  { id: 'soda', amount: 1, unit: 'tsp', name: 'baking soda' },
  { id: 'salt', amount: 0.5, unit: 'tsp', name: 'salt' },
  { id: 'chips', amount: 2, unit: 'cup', name: 'chocolate chips' },
];

export const ingredient = (id: string) => INGREDIENTS.find((i) => i.id === id) ?? INGREDIENTS[0];

/** A run of a step's text: plain, an ingredient, an oven temperature, or a time to set a timer for. */
export type Run =
  | { text: string; kind?: undefined }
  | { text: string; kind: 'ingredient'; id: string }
  | { text: string; kind: 'heat' }
  | { text: string; kind: 'time'; seconds: number };

const ing = (text: string, id: string): Run => ({ text, kind: 'ingredient', id });
const heat = (text: string): Run => ({ text, kind: 'heat' });
const time = (text: string, minutes: number): Run => ({ text, kind: 'time', seconds: minutes * 60 });
const t = (text: string): Run => ({ text });

export const STEPS: Run[][] = [
  [t('Preheat your oven to '), heat('350°F'), t(' ('), heat('175°C'), t('). Line a baking sheet with parchment paper or lightly grease it.')],
  [
    t('In a large mixing bowl, cream together the softened '),
    ing('butter', 'butter'),
    t(', '),
    ing('granulated sugar', 'granulated'),
    t(', and '),
    ing('brown sugar', 'brown'),
    t(' until light and fluffy.'),
  ],
  [t('Add the '), ing('eggs', 'eggs'), t(' one at a time, beating well after each addition. Stir in the '), ing('vanilla extract', 'vanilla'), t('.')],
  [
    t('In a separate bowl, whisk together the '),
    ing('flour', 'flour'),
    t(', '),
    ing('baking soda', 'soda'),
    t(', and '),
    ing('salt', 'salt'),
    t('. Gradually add the dry ingredients to the '),
    ing('butter', 'butter'),
    t(' mixture, mixing until just combined. Be careful not to overmix.'),
  ],
  [t('Fold in the '), ing('chocolate chips', 'chips'), t(' until they are evenly distributed throughout the dough.')],
  [t('Drop rounded tablespoons of dough onto the prepared baking sheet, spacing them about 2 inches apart.')],
  [
    t('Bake for '),
    time('10-12 minutes', 10),
    t(', or until the edges are golden brown. The centers may still appear slightly soft, but they will firm up as they cool.'),
  ],
  [t('Allow the cookies to cool on the baking sheet for '), time('5 minutes', 5), t(', then transfer them to a wire rack to cool completely.')],
  [t('Repeat with the remaining dough until all the cookies are baked.')],
  [t('Serve and enjoy!')],
];

export const RECIPE = {
  title: 'Chocolate Chip Cookies',
  servings: 12,
  prep: '10 min',
  photo: require('@/assets/crouton/cookies.webp'),
};
