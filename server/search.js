// Turns what people type ("womens black jaket under 2000") into filters, and counts what each filter would show.
// Colours and types are read from a product's name, so a product the admin adds is found without extra work.

const CATEGORIES = {
  women: ['women', 'womens', 'woman', 'ladies', 'lady', 'female'],
  men: ['men', 'mens', 'man', 'gents', 'male'],
  kid: ['kids', 'kid', 'child', 'children', 'boy', 'boys', 'girl', 'girls'],
};
const CATEGORY_NAMES = { women: 'Women', men: 'Men', kid: 'Kids' };

const TYPES = {
  'T-Shirts': ['tshirt', 'tshirts', 'tee', 'tees', 'polo', 'polos'],
  Shirts: ['shirt', 'shirts'],
  Jeans: ['jeans', 'jean'],
  Trousers: ['trousers', 'trouser', 'pants', 'pant', 'chinos', 'chino', 'cargos'],
  Shorts: ['shorts', 'short', 'bermuda', 'bermudas'],
  Suits: ['suit', 'suits', 'blazer', 'blazers', 'tuxedo'],
  Kurtas: ['kurta', 'kurtas', 'kurti', 'kurtis', 'salwar', 'kameez'],
  Sarees: ['saree', 'sarees', 'sari', 'saris'],
  Lehengas: ['lehenga', 'lehengas', 'lehnga', 'ghagra', 'choli'],
  Sherwanis: ['sherwani', 'sherwanis'],
  Dresses: ['dress', 'dresses', 'gown', 'gowns', 'frock', 'frocks'],
  Hoodies: ['hoodie', 'hoodies'],
  Sweatshirts: ['sweatshirt', 'sweatshirts'],
  Sweaters: ['sweater', 'sweaters', 'pullover', 'pullovers', 'jumper'],
  Blouses: ['blouse', 'blouses'],
  Jackets: ['jacket', 'jackets', 'windbreaker', 'windbreakers', 'coat', 'coats', 'outerwear'],
  Tops: ['top', 'tops', 'camisole', 'camisoles', 'turtleneck', 'turtlenecks'],
};

// The first word is the filter; the others are shades that belong to it.
const COLORS = {
  Black: ['black'], White: ['white'], Grey: ['grey', 'gray'], Navy: ['navy'], Blue: ['blue', 'denim'], Red: ['red'], Maroon: ['maroon', 'burgundy'],
  Pink: ['pink'], Purple: ['purple', 'mauve', 'lavender', 'violet'], Orange: ['orange', 'rust', 'terracotta'], Yellow: ['yellow', 'mustard'], Beige: ['beige', 'cream', 'khaki', 'gold', 'golden'], Green: ['green', 'olive', 'mint', 'teal'], Brown: ['brown'],
};

const WARM = ['Jackets', 'Hoodies', 'Sweatshirts', 'Sweaters'];
const ETHNIC = ['Kurtas', 'Sarees', 'Lehengas', 'Sherwanis'];
const TYPE_GROUPS = {
  ethnic: ETHNIC, traditional: ETHNIC, festive: ETHNIC, wedding: ETHNIC, indian: ETHNIC,
  winter: WARM, winterwear: WARM, warm: WARM,
};
const SORT_WORDS = { cheap: 'price-low', cheapest: 'price-low', new: 'newest', newest: 'newest', latest: 'newest' };
const IGNORED = new Set('a s an and the for with in of on to by or my me i is ka ke ki liye wear clothes clothing cloth collection products product buy online shop rs inr rupees rupee'.split(' '));

const entriesOf = (map) => Object.entries(map).flatMap(([name, words]) => words.map((word) => [word, name]));
const categoryOf = new Map(entriesOf(CATEGORIES));
const typeOf = new Map(entriesOf(TYPES));
const colorOf = new Map(entriesOf(COLORS));
const known = [...categoryOf.keys(), ...typeOf.keys(), ...colorOf.keys(), ...Object.keys(TYPE_GROUPS), ...Object.keys(SORT_WORDS)];

// "T-Shirt", "t shirt", "T.SHIRT" and "tee shirts" all become one word.
const wordsOf = (text) => text.toLowerCase().replace(/['’]s\b/g, 's').replace(/\bt(?:ee)?[^a-z0-9]*(sh\w*)/g, 't$1').match(/[a-z0-9]+/g) ?? [];
const colorsIn = (words) => [...new Set(words.map((w) => colorOf.get(w)).filter(Boolean))];

/** Adds what the filters need to a product from the database. */
const describe = (product) => {
  const words = wordsOf(product.name);
  const named = colorsIn(words);
  return {
    product,
    words,
    category: product.category,
    type: typeOf.get(words.findLast((w) => typeOf.has(w))) ?? 'Other',
    colors: named.length ? named : colorsIn(wordsOf(product.description)),
    price: product.price / 100,
    discount: product.oldPrice > product.price ? Math.round((1 - product.price / product.oldPrice) * 100) : 0,
  };
};

/** How many letters differ, where two swapped neighbours count as one. */
const distance = (a, b) => {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 0; j <= b.length; j += 1) d[0][j] = j;
  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
};

const NOT_SOLD = new Set(['skirt', 'skirts']); // one letter away from a shirt, but something else

const closest = (word, vocabulary) => {
  if (word.length < 4 || NOT_SOLD.has(word)) return undefined;
  let best;
  let left = word.length >= 8 ? 3 : 2; // the distance has to be below this
  for (const other of vocabulary) {
    if (other[0] !== word[0] || other.length < 4 || Math.abs(other.length - word.length) >= left) continue;
    const far = distance(word, other);
    if (far < left) { best = other; left = far; }
  }
  return best;
};

/** Repairs spaces: "jea ns" becomes "jeans", and "mensjeans" becomes "mens jeans". */
const respace = (words, vocabulary) => {
  const joined = [];
  for (let i = 0; i < words.length; i += 1) {
    const both = words[i] + (words[i + 1] ?? '');
    const isBroken = i + 1 < words.length && vocabulary.has(both) && !(vocabulary.has(words[i]) && vocabulary.has(words[i + 1]));
    joined.push(isBroken ? both : words[i]);
    if (isBroken) i += 1;
  }
  const split = (word) => {
    if (vocabulary.has(word) || IGNORED.has(word)) return [word];
    for (let at = word.length - 3; at >= 3; at -= 1) {
      if (!vocabulary.has(word.slice(0, at))) continue;
      const rest = split(word.slice(at));
      if (rest) return [word.slice(0, at), ...rest];
    }
    return undefined;
  };
  return joined.flatMap((word) => split(word) ?? [word]);
};

const PRICE = '(?:rs\\.?|inr|₹)?\\s*(\\d+(?:\\.\\d+)?)(k?)\\b';
const PRICE_RULES = [
  [new RegExp(`(?:between|from)?\\s*${PRICE}\\s*(?:-|to|and)\\s*${PRICE}`), (a, b) => ({ min: a, max: b })],
  [new RegExp(`(?:under|below|less than|within|up ?to|max|<)\\s*${PRICE}`), (a) => ({ max: a })],
  [new RegExp(`(?:above|over|more than|min|>)\\s*${PRICE}`), (a) => ({ min: a })],
];

/** Reads a search. `terms` are words that have to be in the name; `missing` are words this shop knows nothing about. */
const understand = (text, items) => {
  const found = { category: [], type: [], color: [], terms: [], missing: [] };
  let rest = text.toLowerCase().replace(/(\d),(?=\d)/g, '$1');
  for (const [rule, read] of PRICE_RULES) {
    const match = rest.match(rule);
    if (match) {
      const amounts = [[match[1], match[2]], [match[3], match[4]]].map(([n, k]) => Number(n) * (k ? 1000 : 1));
      Object.assign(found, read(...amounts));
      rest = rest.replace(match[0], ' ');
      break;
    }
  }
  const nameWords = new Set(items.flatMap((i) => i.words));
  const vocabulary = new Set([...known, ...nameWords]);
  const words = respace(wordsOf(rest), vocabulary);
  const add = (list, ...values) => values.forEach((v) => { if (!list.includes(v)) list.push(v); });

  const isSalwarSuit = words.some((w) => ['salwar', 'kameez', 'kurta', 'kurti'].includes(w));
  const isEthnic = words.some((w) => TYPE_GROUPS[vocabulary.has(w) ? w : closest(w, vocabulary)] === ETHNIC);

  const spelled = words.map((typed) => {
    if (IGNORED.has(typed)) return typed;
    const partOfName = (typed.length >= 3 || words.length === 1) && [...nameWords].some((w) => w.startsWith(typed));
    const word = vocabulary.has(typed) || partOfName ? typed : closest(typed, vocabulary) ?? typed;
    const color = colorOf.get(word);
    if (isEthnic && typeOf.get(word) === 'Dresses') return word; // in "ethnic dress", dress just means clothes
    if (isSalwarSuit && typeOf.get(word) === 'Suits') return word; // a "salwar suit" is a kurta set
    if (categoryOf.has(word)) add(found.category, categoryOf.get(word));
    else if (typeOf.has(word) && !(nameWords.has(word) && !word.startsWith(wordsOf(typeOf.get(word))[0].slice(0, -1)))) add(found.type, typeOf.get(word));
    else if (TYPE_GROUPS[word]) add(found.type, ...TYPE_GROUPS[word]);
    else if (SORT_WORDS[word]) found.sort = SORT_WORDS[word];
    else if (color && COLORS[color][0] === word) add(found.color, color);
    else if (nameWords.has(word) || partOfName) add(found.terms, word); // "biker", or a shade such as "olive"
    else if (color) add(found.color, color);
    else add(found.missing, typed);
    return word;
  });
  const wrong = words.map((word, i) => [word, spelled[i]]).filter(([word, right]) => word !== right);
  if (wrong.length) {
    const fixed = wrong.reduce((all, [word, right]) => all.replace(new RegExp(`\\b${word}\\b`, 'gi'), right), text);
    found.corrected = fixed === text ? spelled.join(' ') : fixed; // "t shrit" was read as one word
  }
  found.empty = !words.length && found.min === undefined && found.max === undefined;
  return found;
};

const TESTS = {
  category: (item, wanted) => !wanted.category.length || wanted.category.includes(item.category),
  type: (item, wanted) => !wanted.type.length || wanted.type.includes(item.type),
  color: (item, wanted) => !wanted.color.length || item.colors.some((c) => wanted.color.includes(c)),
  price: (item, wanted) => item.price >= (wanted.min ?? 0) && item.price <= (wanted.max ?? Infinity),
  discount: (item, wanted) => item.discount >= (wanted.discount ?? 0),
  terms: (item, wanted) => wanted.terms.every((term) => item.words.some((w) => w.startsWith(term))),
};
const matches = (items, wanted, except) => items.filter((item) => Object.entries(TESTS).every(([name, test]) => name === except || test(item, wanted)));

const count = (items, values, test) => values.map((value) => ({ value, count: items.filter((i) => test(i, value)).length }));

/** `chosen` holds only the filters the shopper set by hand. They win over the ones read from the search. */
const search = (products, text, chosen) => {
  const items = products.map(describe);
  const read = text ? understand(text, items) : { category: [], type: [], color: [], terms: [], missing: [] };
  const { missing, corrected, empty, ...fromText } = read;
  const nothingKnown = text && (empty || (missing.length > 0 && !fromText.terms.length && !fromText.sort && fromText.min === undefined && fromText.max === undefined
    && !['category', 'type', 'color'].some((name) => fromText[name].length)));
  const wanted = { ...fromText, ...chosen };

  // Nothing fits? Let go of one part of the search, or two, but never of a filter set by hand, and never of everything.
  let exact = !missing.length;
  let hits = nothingKnown ? [] : matches(items, wanted);
  if (!hits.length && !nothingKnown) {
    const isSet = (part) => (part === 'price' ? wanted.min !== undefined || wanted.max !== undefined : wanted[part].length > 0);
    const byHand = (part) => (part === 'price' ? ['min', 'max'] : [part]).some((name) => Object.hasOwn(chosen, name));
    const all = ['terms', 'price', 'color', 'type', 'category'].filter(isSet);
    const loose = all.filter((part) => part !== 'category' && !byHand(part));
    const pairs = loose.flatMap((a, i) => loose.slice(i + 1).map((b) => [a, b]));
    for (const parts of [...loose.map((part) => [part]), ...pairs]) {
      if (parts.length === all.length) continue;
      const looser = { ...wanted };
      for (const part of parts) Object.assign(looser, part === 'price' ? { min: undefined, max: undefined } : { [part]: [] });
      hits = matches(items, looser);
      if (hits.length) {
        Object.assign(wanted, looser);
        exact = false;
        break;
      }
    }
  }

  const pool = (except) => (nothingKnown ? [] : matches(items, wanted, except));
  const facets = {
    category: count(pool('category'), Object.keys(CATEGORIES), (i, v) => i.category === v).map((f) => ({ ...f, label: CATEGORY_NAMES[f.value] })),
    type: count(pool('type'), [...Object.keys(TYPES), 'Other'].sort(), (i, v) => i.type === v),
    color: count(pool('color'), Object.keys(COLORS).sort(), (i, v) => i.colors.includes(v)),
    discount: count(pool('discount'), [20, 30, 40, 50], (i, v) => i.discount >= v),
  };
  const { category, type, color, min, max, discount, sort } = wanted;
  return { hits: hits.map((i) => i.product), facets, applied: { category, type, color, min, max, discount, sort }, exact: exact && !nothingKnown, corrected };
};

/** Finishes what someone is typing: "wom ja" becomes "Jackets for women". */
const suggest = (products, text) => {
  const items = products.map(describe);
  const vocabulary = new Set([...known, ...items.flatMap((i) => i.words)]);
  const words = respace(wordsOf(text), vocabulary).filter((w) => !IGNORED.has(w));
  if (!words.length) return { searches: [], products: [] };
  const phrases = new Map();
  for (const { category, type, colors } of items) {
    if (type === 'Other') continue;
    const people = CATEGORY_NAMES[category].toLowerCase();
    for (const phrase of [type, `${type} for ${people}`, ...colors.flatMap((c) => [`${c} ${type.toLowerCase()}`, `${c} ${type.toLowerCase()} for ${people}`])]) {
      phrases.set(phrase, (phrases.get(phrase) ?? 0) + 1);
    }
  }
  const sameAs = (word) => categoryOf.get(word) ?? typeOf.get(word) ?? colorOf.get(word);
  const fixed = words.map((w) => (known.some((k) => k.startsWith(w)) ? w : closest(w, vocabulary) ?? w));
  const fits = (word, phrase) => wordsOf(phrase).some((p) => p.startsWith(word) || (sameAs(word) && sameAs(word) === sameAs(p)));
  const all = [...phrases];
  // A word that fits no phrase ("ethnic") is left out, so the rest still helps.
  const useful = fixed.filter((word) => all.some(([phrase]) => fits(word, phrase)));
  const searches = useful.length
    ? all.filter(([phrase]) => useful.every((word) => fits(word, phrase)))
      .sort(([a, x], [b, y]) => a.split(' ').length - b.split(' ').length || y - x || a.localeCompare(b)).slice(0, 5)
      .map(([phrase, total]) => ({ text: phrase, count: total }))
    : [];
  const { hits } = search(products, text, {});
  return { searches, products: (hits.length || !searches.length ? hits : search(products, searches[0].text, {}).hits).slice(0, 4) };
};

/** Every type the shop sells, with a picture and the lowest price, for the home page. */
const typesOf = (products) => {
  const items = products.map(describe);
  return Object.keys(TYPES).map((name) => items.filter((i) => i.type === name)).filter((found) => found.length)
    .map((found) => ({ name: found[0].type, image: found[0].product.image, from: Math.min(...found.map((i) => i.product.price)) }));
};

module.exports = { search, suggest, typesOf };
