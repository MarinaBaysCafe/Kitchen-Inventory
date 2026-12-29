const s = t => t.split("|");
// "Name~key" keeps the id an item already had, so saved counts stay with it.
const ITEMS = {
 Kitchen: {
  "Meat and Seafood": s("Bacon|Bangus|Chicken breast (box)|Chicken wings (box)|Cooked tapa|Frozen tapa|Cream dory fish|Fish and chips|Hotdog|Meatballs|Tuna"),
  "Vegetables": s("Carrots|Celery|Garlic|Green pepper|Kamatis|Kangkong|Labanos|Lemon|Mushroom|Okra|Onion|Red pepper|Repolyo|Romaine|Sili (green)|Sili (red)|Sitaw|Sliced onion|Talong|White onion"),
  "Pasta, Bread and Prepared Food": s("À la king|Bread|Fries (pack)|Fries (production)|Linguine~Linguine (Comis / Chiller)|Linguine (production)~Linguine|Macaroni~Macaroni (Comis / Chiller)|Macaroni (production)~Macaroni|Nachos|Pesto bread (production)|Sinigang wings|Spaghetti~Spaghetti (Comis / Chiller)|Spaghetti (production)~Spaghetti|Tenders"),
  "Sauces and Condiments": s("Bolognese|Buffalo|Gravy|Italian sauce|Ketchup|Liquid seasoning|Mayonnaise|Mayonnaise (production)~Mayonnaise (Production)|Oyster sauce|Patis|Red sauce|Soy garlic|Suka|Teriyaki|Tomato paste|Toyo|UFC"),
  "Seasonings and Dry Goods": s("All-purpose flour (APF)|Baking soda|Beef cubes|Bread crumbs|Breading mix|Cayenne|Chicken cubes|Cornstarch|Cornstarch (box)|Garlic powder|Onion powder|Oregano|Parmesan|Pepper|Pesto cheese|Rosemary|Smoked paprika|Thyme|Turmeric"),
  "Packaging": s("Platter|Takeout bag|Takeout box")
 }
};
