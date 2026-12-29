const s = t => t.split("|");
const ITEMS = {
 Kitchen: {
  "Meat and seafood": s("Bacon|Bangus|Chicken breast (box)|Chicken wings (box)|Cooked tapa|Cream dory fish|Fish and chips|Frozen tapa|Hotdog|Meatballs|Tuna"),
  "Prepared food and pasta": s("À la king|Bread|Fries (pack)|Fries (production)|Linguine|Macaroni|Nachos|Pesto bread (production)|Sinigang wings|Spaghetti|Tenders"),
  "Sauces and condiments": s("Bolognese|Buffalo|Gravy|Italian sauce|Ketchup|Liquid seasoning|Mayonnaise|Oyster sauce|Patis|Red sauce|Soy garlic|Suka|Teriyaki|Tomato paste|Toyo|UFC"),
  "Spices and dry goods": s("All-purpose flour (APF)|Baking soda|Beef cubes|Bread crumbs|Breading mix|Cayenne|Chicken cubes|Cornstarch|Cornstarch (box)|Garlic powder|Onion powder|Oregano|Parmesan|Pepper|Pesto cheese|Rosemary|Smoked paprika|Thyme|Turmeric"),
  "Vegetables": s("Carrots|Celery|Garlic|Green pepper|Kamatis|Kangkong|Labanos|Lemon|Mushroom|Okra|Onion|Red pepper|Repolyo|Romaine|Sili (green)|Sili (red)|Sitaw|Sliced onion|Talong|White onion"),
  "Packaging": s("Platter|Takeout bag|Takeout box")
 },
 Stockroom: {
  "Food and sauces": s("Tuna spicy|Banana ketchup|Pieces & stem mushroom|Sweet chili sauce|Bread crumbs|Fish sauce|Soy sauce|Vinegar|Oyster sauce|Sriracha|Pesto sauce|Parmesan cheese|Linguine pasta|Spaghetti pasta|Tomato paste|Tomato sauce|Del monte tomato sauce|Palm olein|Nachos|Beans"),
  "Seasonings and dry goods": s("Cheese powder|Sour cream powder|Barbecue powder|Onion powder|Garlic powder|Paprika|Black pepper|Iodized salt|Basil leaves powder|Oregano powder|Chili powder|Sesame seeds|Magic sarap|Lasap sarap|Chicken cubes|Beef cubes|Pristine APC"),
  "Drinks": s("SS french vanilla syrup|SS strawberry syrup|SS cane sugar syrup|SS caramel sauce|SS chocolate sauce|Frappe base|Butterfly pea flower|Tapioca pearl|Assam black tea|Cream cheese powder|Wintermelon syrup MT|Taro syrup MT|Hokkaido syrup MT|Okinawa syrup MT|Brown sugar syrup MT|Strawberry syrup MT|Lemon syrup FT|Green apple syrup FT|Mango syrup FT|Melon syrup FT|Dark choco powder MT|C&C powder MT|Matcha powder MT|Red velvet powder MT|Milk essence powder MT"),
  "Packaging and supplies": s("Ziplock bag small|Ziplock bag medium|Ziplock bag large|Plastic bags|Parchment paper|Kitchen gloves small|Kitchen gloves medium|Kitchen gloves large|Customer gloves|Takeout box (small)|Takeout box (large)|Paper cups|Hinge cup (1 oz)|Hinge cup (3 oz)|Tissue"),
  "Cleaning and first aid": s("White rags|Trash bag small|Trash bag large|Trash bag XXL|Surf powder sachet|Lysol lavender|Lysol lemon|Zonrox|Sponge|Scrub pad|Band aid assorted|Band aid waterproof|Alcohol")
 }
};
