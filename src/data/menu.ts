// Thực đơn Gulango 7 — chép từ menu in 8 trang (bản tiếng Hungary), có thêm bản tiếng Anh.
// Giá tính bằng forint, đã gồm VAT; chưa gồm 13% phí phục vụ.

export type Lang = 'en' | 'hu';
export type T = { en: string; hu: string };

export interface MenuItem {
  id: string;
  name: T;
  desc?: T;
  price: number | string; // số = Ft; chuỗi cho giá đặc biệt (vang: ly / chai)
  allergens?: number[];
  portion?: string;
  signature?: boolean;
}

export interface MenuGroup {
  title?: T;
  items: MenuItem[];
}

export interface MenuCategory {
  id: string;
  title: T;
  groups: MenuGroup[];
}

export const ALLERGENS: Record<number, T> = {
  1: { en: 'Gluten', hu: 'Glutén' },
  3: { en: 'Egg', hu: 'Tojás' },
  4: { en: 'Fish', hu: 'Hal' },
  7: { en: 'Milk', hu: 'Tej' },
  8: { en: 'Nuts', hu: 'Diófélék' },
  9: { en: 'Celery', hu: 'Zeller' },
};

const glass = (g: string, b: string): T => ({ en: `${g} Ft / glass · ${b} Ft / bottle`, hu: `${g} Ft / pohár · ${b} Ft / palack` });
const bottle = (b: string): T => ({ en: `${b} Ft / bottle`, hu: `${b} Ft / palack` });

export const MENU: MenuCategory[] = [
  {
    id: 'soups',
    title: { en: 'Soups', hu: 'Levesek' },
    groups: [{ items: [
      { id: 'ujhazi', name: { en: 'Újházi Chicken Soup', hu: 'Újházi tyúkhúsleves' }, desc: { en: 'Traditional chicken broth with chicken, vegetables and fine noodles.', hu: 'Hagyományos tyúkhúsleves csirkehússal, zöldségekkel és finommetélttel.' }, price: 2990, portion: '0,45 l', allergens: [1, 3, 9] },
      { id: 'gulyas', name: { en: 'Goulash Soup', hu: 'Gulyásleves' }, desc: { en: 'Rich beef goulash with potatoes, vegetables and pinched noodles.', hu: 'Marhahúsból készült gazdag gulyásleves burgonyával, zöldségekkel és csipetkével.' }, price: 3990, portion: '0,45 l', allergens: [1, 3, 9], signature: true },
      { id: 'halaszle', name: { en: 'Catfish Fisherman’s Soup', hu: 'Harcsahalászlé' }, desc: { en: 'Spicy Hungarian fish soup with catfish fillet, tomato and green pepper.', hu: 'Pikáns magyar halászlé harcsafilével, paradicsommal és zöldpaprikával.' }, price: 5490, portion: '0,45 l', allergens: [4] },
      { id: 'fokhagyma', name: { en: 'Garlic Cream Soup with Croutons', hu: 'Fokhagymakrémleves krutonnal' }, desc: { en: 'Creamy garlic soup with cream and crunchy croutons.', hu: 'Krémes fokhagymaleves tejszínnel és ropogós krutonnal.' }, price: 2790, portion: '0,40 l', allergens: [1, 7] },
    ] }],
  },
  {
    id: 'mains',
    title: { en: 'Main Courses', hu: 'Főételek' },
    groups: [{ items: [
      { id: 'porkolt', name: { en: 'Beef Pörkölt with Nokedli', hu: 'Marhapörkölt galuskával' }, desc: { en: 'Slow-cooked beef stew in a rich paprika sauce with homemade nokedli.', hu: 'Lassan főtt marhapörkölt gazdag paprikás szaftban, házi galuskával.' }, price: 6490, allergens: [1, 3], signature: true },
      { id: 'paprikas', name: { en: 'Chicken Paprikash with Nokedli', hu: 'Csirkepaprikás galuskával' }, desc: { en: 'Chicken in a sour-cream paprika sauce, served with soft nokedli.', hu: 'Tejfölös-paprikás csirkeragu puha galuskával tálalva.' }, price: 5490, allergens: [1, 3, 7] },
      { id: 'ciganypecsenye', name: { en: 'Gypsy Roast with Steak Fries', hu: 'Cigánypecsenye steakburgonyával' }, desc: { en: 'Seasoned pork loin with garlic, crispy bacon and steak fries.', hu: 'Fűszeres sertéstarja fokhagymával, pirított szalonnával és steakburgonyával.' }, price: 5990 },
      { id: 'rantott', name: { en: 'Breaded Chicken Breast with Fries', hu: 'Rántott csirkemell hasábburgonyával' }, desc: { en: 'Golden breaded chicken breast with crispy fries.', hu: 'Aranybarnára sült rántott csirkemell ropogós hasábburgonyával.' }, price: 5490, allergens: [1, 3, 7] },
      { id: 'toltott-kaposzta', name: { en: 'Stuffed Cabbage', hu: 'Töltött káposzta' }, desc: { en: 'Homemade stuffed cabbage with sour cream, seasoned the traditional Hungarian way.', hu: 'Házi töltött káposzta tejföllel, hagyományos magyar ízesítéssel.' }, price: 5490, allergens: [7] },
      { id: 'lecso', name: { en: 'Lecsó with Sausage and Bacon', hu: 'Lecsó kolbásszal és szalonnával' }, desc: { en: 'Pepper and tomato stew with Hungarian sausage and crispy bacon.', hu: 'Paprikás-paradicsomos lecsó magyar kolbásszal és sült szalonnával.' }, price: 4990 },
    ] }],
  },
  {
    id: 'langos',
    title: { en: 'Lángos', hu: 'Lángosok' },
    groups: [{ items: [
      { id: 'sima', name: { en: 'Classic Lángos', hu: 'Sima lángos' }, desc: { en: 'Freshly fried traditional lángos with garlic oil.', hu: 'Frissen sült hagyományos lángos fokhagymás olajjal.' }, price: 2490, allergens: [1] },
      { id: 'sajtos-tejfolos', name: { en: 'Lángos with Sour Cream & Cheese', hu: 'Sajtos-tejfölös lángos' }, desc: { en: 'Crispy lángos with sour cream and grated cheese.', hu: 'Ropogós lángos tejföllel és reszelt sajttal.' }, price: 3490, allergens: [1, 7], signature: true },
      { id: 'sonkas', name: { en: 'Ham Lángos', hu: 'Sonkás lángos' }, desc: { en: 'Lángos with ham, sour cream and grated cheese.', hu: 'Lángos sonkával, tejföllel és reszelt sajttal.' }, price: 3990, allergens: [1, 7] },
      { id: 'baconos', name: { en: 'Bacon Lángos', hu: 'Baconos lángos' }, desc: { en: 'Lángos with crispy bacon, sour cream and cheese.', hu: 'Lángos ropogós baconnel, tejföllel és sajttal.' }, price: 3990, allergens: [1, 7] },
      { id: 'gorog', name: { en: 'Greek Salad Lángos', hu: 'Görögsalátás lángos' }, desc: { en: 'Lángos topped with tomato, cucumber, feta and olives.', hu: 'Lángos paradicsommal, uborkával, fetával és olívával.' }, price: 4490, allergens: [1, 7] },
      { id: 'hortobagyi', name: { en: 'Hortobágy Meat Lángos', hu: 'Hortobágyi húsos lángos' }, desc: { en: 'Lángos with paprika chicken ragout and sour cream sauce.', hu: 'Lángos paprikás csirkés raguval és tejfölös szósszal.' }, price: 4990, allergens: [1, 7] },
      { id: 'porkoltes', name: { en: 'Beef Pörkölt Lángos', hu: 'Marhapörköltes lángos' }, desc: { en: 'Lángos with rich beef pörkölt and sour cream.', hu: 'Lángos gazdag marhapörkölttel és tejföllel.' }, price: 5990, allergens: [1, 7] },
    ] }],
  },
  {
    id: 'salads',
    title: { en: 'Salads', hu: 'Saláták' },
    groups: [{ items: [
      { id: 'uborka', name: { en: 'Cucumber Salad with Sour Cream', hu: 'Tejfölös uborkasaláta' }, desc: { en: 'Fresh cucumber salad with sour cream, garlic and a light touch of dill.', hu: 'Friss uborkasaláta tejföllel, fokhagymával és enyhe kapros ízesítéssel.' }, price: 1990, allergens: [7] },
      { id: 'gorog-salata', name: { en: 'Greek Salad', hu: 'Görög saláta' }, desc: { en: 'Tomato, cucumber, red onion, olives and feta with olive oil.', hu: 'Paradicsom, uborka, lilahagyma, olívabogyó és feta sajt friss olívaolajjal.' }, price: 3490, allergens: [7] },
      { id: 'cezar', name: { en: 'Caesar Salad with Grilled Chicken', hu: 'Cézár saláta grillezett csirkemellel' }, desc: { en: 'Crisp romaine with grilled chicken, parmesan, croutons and Caesar dressing.', hu: 'Ropogós római saláta grillezett csirkemellel, parmezánnal, krutonnal és Cézár öntettel.' }, price: 4490, allergens: [1, 3, 4, 7] },
      { id: 'kecskesajt', name: { en: 'Grilled Goat Cheese on Salad', hu: 'Grillezett kecskesajt salátaágyon' }, desc: { en: 'Grilled goat cheese with fresh greens, walnuts and balsamic dressing.', hu: 'Grillezett kecskesajt friss salátával, dióval és balzsamecetes öntettel.' }, price: 5490, allergens: [7, 8] },
    ] }],
  },
  {
    id: 'platters',
    title: { en: 'Gulango Platters', hu: 'Gulango tálak' },
    groups: [{ items: [
      { id: 'tal-2', name: { en: 'Gulango Platter for Two', hu: 'GULANGO kétszemélyes tál' }, desc: { en: '2 small goulash soups (2 × 0.25 l), breaded chicken breast, roast pork, Hungarian sausage, steak fries, fresh salad and dip.', hu: '2 kis adag gulyásleves (2 × 0,25 l), rántott csirkemell, sertéssült, magyar kolbász, steakburgonya, friss saláta, mártogatós.' }, price: 15990, allergens: [1, 3, 7, 9], signature: true },
      { id: 'tal-4', name: { en: 'Gulango Platter for Four', hu: 'GULANGO négyszemélyes tál' }, desc: { en: '4 small goulash soups (4 × 0.25 l), breaded chicken breast, roast pork, Hungarian sausage, steak fries, fresh salad, pickles and dip.', hu: '4 kis adag gulyásleves (4 × 0,25 l), rántott csirkemell, sertéssült, magyar kolbász, steakburgonya, friss saláta, savanyúság, mártogatós.' }, price: 27990, allergens: [1, 3, 7, 9] },
    ] }],
  },
  {
    id: 'desserts',
    title: { en: 'Desserts', hu: 'Desszertek' },
    groups: [{ items: [
      { id: 'palacsinta', name: { en: 'Palacsinta (2 pcs)', hu: 'Palacsinta (2 db)' }, desc: { en: 'Hungarian crêpes with your choice of cocoa, apricot jam or sweet cottage cheese.', hu: 'Választható töltelékkel: kakaó, baracklekvár vagy túrókrém.' }, price: 2490, allergens: [1, 3, 7] },
      { id: 'somloi', name: { en: 'Somlói Galuska', hu: 'Somlói galuska' }, desc: { en: 'Sponge cake with vanilla cream, walnuts, chocolate sauce and whipped cream.', hu: 'Piskóta, vaníliakrém, dió, csokoládéöntet és tejszínhab.' }, price: 2790, allergens: [1, 3, 7, 8], signature: true },
      { id: 'tiramisu', name: { en: 'Tiramisu', hu: 'Tiramisu' }, desc: { en: 'Mascarpone cream dessert with coffee-soaked ladyfingers.', hu: 'Mascarponekrémes desszert kávés babapiskótával.' }, price: 2790, allergens: [1, 3, 7] },
    ] }],
  },
  {
    id: 'drinks',
    title: { en: 'Drinks', hu: 'Italok' },
    groups: [
      { title: { en: 'Soft Drinks', hu: 'Üdítők' }, items: [
        { id: 'cola', name: { en: 'Coca-Cola (0.5 l)', hu: 'Coca-Cola (0,5 l)' }, price: 990 },
        { id: 'cola-zero', name: { en: 'Coca-Cola Zero (0.5 l)', hu: 'Coca-Cola Zero (0,5 l)' }, price: 990 },
        { id: 'fanta', name: { en: 'Fanta Orange (0.5 l)', hu: 'Fanta Orange (0,5 l)' }, price: 990 },
        { id: 'fuze', name: { en: 'Fuze Tea Lemon (0.33 l)', hu: 'Fuze Tea Lemon (0,33 l)' }, price: 990 },
      ] },
      { title: { en: 'Lemonades', hu: 'Limonádék' }, items: [
        { id: 'limo-klassz', name: { en: 'Classic Lemonade', hu: 'Klasszikus limonádé' }, price: 1790 },
        { id: 'limo-eper', name: { en: 'Strawberry Lemonade', hu: 'Epres limonádé' }, price: 1990 },
        { id: 'limo-mango', name: { en: 'Mango Lemonade', hu: 'Mangós limonádé' }, price: 1990 },
        { id: 'limo-bodza', name: { en: 'Elderflower Lemonade', hu: 'Bodzás limonádé' }, price: 1990 },
        { id: 'limo-ananasz', name: { en: 'Pineapple Lemonade', hu: 'Ananászos limonádé' }, price: 1990 },
        { id: 'limo-maracuja', name: { en: 'Passion Fruit Lemonade', hu: 'Maracujás limonádé' }, price: 1990 },
      ] },
      { title: { en: 'Mineral Water', hu: 'Ásványvíz' }, items: [
        { id: 'viz-1', name: { en: 'Still Water (0.33 l)', hu: 'Szénsavmentes ásványvíz (0,33 l)' }, price: 990 },
        { id: 'viz-2', name: { en: 'Sparkling Water (0.33 l)', hu: 'Szénsavas ásványvíz (0,33 l)' }, price: 990 },
        { id: 'viz-3', name: { en: 'Still Water (0.75 l)', hu: 'Szénsavmentes ásványvíz (0,75 l)' }, price: 1590 },
        { id: 'viz-4', name: { en: 'Sparkling Water (0.75 l)', hu: 'Szénsavas ásványvíz (0,75 l)' }, price: 1590 },
        { id: 'viz-5', name: { en: 'Still Cucumber Water (0.65 l)', hu: 'Uborkás szénsavmentes víz (0,65 l)' }, price: 1890 },
        { id: 'viz-6', name: { en: 'Sparkling Cucumber Water (0.65 l)', hu: 'Uborkás szénsavas víz (0,65 l)' }, price: 1890 },
      ] },
      { title: { en: 'Coffee', hu: 'Kávék' }, items: [
        { id: 'espresso', name: { en: 'Espresso', hu: 'Espresso' }, price: 790 },
        { id: 'americano', name: { en: 'Americano', hu: 'Americano' }, price: 990 },
        { id: 'cappuccino', name: { en: 'Cappuccino', hu: 'Cappuccino' }, price: 1190 },
        { id: 'latte', name: { en: 'Latte Macchiato', hu: 'Latte Macchiato' }, price: 1290 },
      ] },
      { title: { en: 'Tea', hu: 'Teák' }, items: [
        { id: 'tea', name: { en: 'Gárdonyi Teahouse Selection', hu: 'Gárdonyi teaház válogatás' }, desc: { en: 'Fruit tea with lemon, forest fruits, Earl Grey, green tea.', hu: 'Gyümölcstea citrom, Erdei gyümölcs, Earl Grey, Zöld tea.' }, price: 1190 },
      ] },
    ],
  },
  {
    id: 'bar',
    title: { en: 'Beer, Wine & Cocktails', hu: 'Sörök, borok, koktélok' },
    groups: [
      { title: { en: 'Beer', hu: 'Sörök' }, items: [
        { id: 'dreher-03', name: { en: 'Dreher draught (0.3 l)', hu: 'Dreher csapolt sör (0,3 l)' }, price: 1490 },
        { id: 'dreher-05', name: { en: 'Dreher draught (0.5 l)', hu: 'Dreher csapolt sör (0,5 l)' }, price: 1990 },
        { id: 'heineken', name: { en: 'Heineken (0.33 l)', hu: 'Heineken (0,33 l)' }, price: 1390 },
        { id: 'moretti', name: { en: 'Birra Moretti (0.33 l)', hu: 'Birra Moretti (0,33 l)' }, price: 1490 },
        { id: 'heineken-00', name: { en: 'Heineken 0.0 alcohol-free (0.33 l)', hu: 'Heineken 0.0 / alkoholmentes (0,33 l)' }, price: 1390 },
      ] },
      { title: { en: 'Pálinka', hu: 'Pálinka' }, items: [
        { id: 'kajszi', name: { en: 'Apricot (2 cl)', hu: 'Kajszibarack (2 cl)' }, price: 1490 },
        { id: 'meggy', name: { en: 'Sour Cherry (2 cl)', hu: 'Cigánymeggy (2 cl)' }, price: 1490 },
        { id: 'birs', name: { en: 'Quince (2 cl)', hu: 'Birs (2 cl)' }, price: 1490 },
      ] },
      { title: { en: 'Spirits', hu: 'Röviditalok' }, items: [
        { id: 'unicum', name: { en: 'Unicum (4 cl)', hu: 'Unicum (4 cl)' }, price: 1490 },
        { id: 'jager', name: { en: 'Jägermeister (4 cl)', hu: 'Jägermeister (4 cl)' }, price: 1590 },
        { id: 'greygoose', name: { en: 'Grey Goose Vodka (4 cl)', hu: 'Grey Goose Vodka (4 cl)' }, price: 1990 },
        { id: 'bombay', name: { en: 'Bombay Sapphire Gin (4 cl)', hu: 'Bombay Sapphire Gin (4 cl)' }, price: 1990 },
        { id: 'jameson', name: { en: 'Jameson Irish Whiskey (4 cl)', hu: 'Jameson Irish Whiskey (4 cl)' }, price: 1890 },
        { id: 'bumbu', name: { en: 'Bumbu Rum (4 cl)', hu: 'Bumbu Rum (4 cl)' }, price: 1990 },
        { id: 'hennessy', name: { en: 'Hennessy VS Cognac (4 cl)', hu: 'Hennessy VS Cognac (4 cl)' }, price: 2490 },
      ] },
      { title: { en: 'Cocktails', hu: 'Koktélok' }, items: [
        { id: 'mojito', name: { en: 'Mojito', hu: 'Mojito' }, price: 2490 },
        { id: 'aperol', name: { en: 'Aperol Spritz', hu: 'Aperol Spritz' }, price: 2690 },
        { id: 'maitai', name: { en: 'Mai Tai', hu: 'Mai Tai' }, price: 2690 },
        { id: 'longisland', name: { en: 'Long Island Iced Tea', hu: 'Long Island Iced Tea' }, price: 2990 },
        { id: 'hugo', name: { en: 'Hugo', hu: 'Hugo' }, price: 2490 },
        { id: 'cubalibre', name: { en: 'Cuba Libre', hu: 'Cuba Libre' }, price: 2490 },
        { id: 'pinacolada', name: { en: 'Piña Colada', hu: 'Piña Colada' }, price: 2690 },
        { id: 'margarita', name: { en: 'Margarita', hu: 'Margarita' }, price: 2790 },
        { id: 'espressomartini', name: { en: 'Espresso Martini', hu: 'Espresso Martini' }, price: 2990 },
        { id: 'gintonic', name: { en: 'Gin Tonic', hu: 'Gin Tonic' }, price: 2690 },
      ] },
      { title: { en: 'Hungarian Wines', hu: 'Magyar borok' }, items: [
        { id: 'irsai', name: { en: 'Irsai Olivér (white)', hu: 'Irsai Olivér (fehér)' }, price: '1390|5490' },
        { id: 'olaszrizling', name: { en: 'Olaszrizling (white)', hu: 'Olaszrizling (fehér)' }, price: '1490|5990' },
        { id: 'furmint', name: { en: 'Tokaji Furmint (white)', hu: 'Tokaji Furmint (fehér)' }, price: '1590|6490' },
        { id: 'kekfrankos-rose', name: { en: 'Kékfrankos Rosé', hu: 'Kékfrankos Rosé' }, price: '1390|5490' },
        { id: 'bikaver', name: { en: 'Egri Bikavér (red)', hu: 'Egri Bikavér (vörös)' }, price: '1490|5990' },
        { id: 'villanyi-cab', name: { en: 'Villányi Cabernet Sauvignon (red)', hu: 'Villányi Cabernet Sauvignon (vörös)' }, price: '1690|6990' },
        { id: 'aldas', name: { en: 'St. Andrea Áldás (red)', hu: 'St. Andrea Áldás (vörös)' }, price: '|14990' },
        { id: 'merengo', name: { en: 'St. Andrea Merengő (red)', hu: 'St. Andrea Merengő (vörös)' }, price: '|19990' },
        { id: 'kopar', name: { en: 'Gere Kopar (red)', hu: 'Gere Kopar (vörös)' }, price: '|24990' },
        { id: 'torley', name: { en: 'Törley sparkling wine', hu: 'Törley pezsgő' }, price: '|6490' },
      ] },
    ],
  },
];

// Hiển thị giá: 6490 → "6.490 Ft"; '1390|5490' → ly / chai
export function formatPrice(price: number | string, lang: Lang): string {
  const fmt = (n: number) => n.toLocaleString('de-DE');
  if (typeof price === 'number') return `${fmt(price)} Ft`;
  const [g, b] = price.split('|');
  const gs = g ? fmt(Number(g)) : '';
  const bs = fmt(Number(b));
  return g ? glass(gs, bs)[lang] : bottle(bs)[lang];
}
