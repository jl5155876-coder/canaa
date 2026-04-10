
import { GoogleGenAI, Type } from "@google/genai";
import { Recipe, Strain, Technique, DailyAdvice, ChatMessage } from "../types";

// --- CONFIGURACIÓN GEMINI API ---
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// --- BASE DE DATOS DE CEPAS (Manteniendo la existente) ---

const POPULAR_BANKS = [
  "Barney's Farm", "Royal Queen Seeds", "FastBuds", "Dutch Passion", 
  "Sensi Seeds", "Green House Seeds", "Sweet Seeds", "DNA Genetics",
  "Mephisto Genetics", "Humboldt Seed Co.", "Serious Seeds", "Dinafem", 
  "Medical Seeds", "Pyramid Seeds", "Genehtik", "Eva Seeds", "Ripper Seeds"
];

const CURATED_STRAINS: Strain[] = [
  {
    name: "OG Kush",
    seedBank: "Barney's Farm",
    type: "Híbrida",
    thcLevel: "24%",
    floweringTime: "8-9 semanas",
    difficulty: "Media",
    yield: "Media",
    height: "Media",
    climate: "Templado",
    description: "Legendaria variedad con aroma a combustible y limón. Efecto potente y relajante.",
    tips: ["Controlar la humedad en floración.", "Responde bien al LST."],
    preferredpH: "6.0 - 6.5",
    feedingLevel: "Media-Alta",
    bestTraining: "LST, Topping",
    terpenes: "Mirceno, Limoneno, Cariofileno"
  },
  {
    name: "White Widow",
    seedBank: "Green House Seeds",
    type: "Híbrida",
    thcLevel: "20%",
    floweringTime: "8-9 semanas",
    difficulty: "Fácil",
    yield: "Alta",
    height: "Media",
    climate: "Templado",
    description: "Un clásico de los coffee shops holandeses. Gran producción de resina.",
    tips: ["Ideal para principiantes.", "Resistente a plagas."],
    preferredpH: "5.8 - 6.2",
    feedingLevel: "Media",
    bestTraining: "SCROG",
    terpenes: "Mirceno, Pineno"
  },
  {
    name: "Northern Lights",
    seedBank: "Sensi Seeds",
    type: "Indica",
    thcLevel: "18%",
    floweringTime: "7-8 semanas",
    difficulty: "Fácil",
    yield: "Alta",
    height: "Baja",
    climate: "Indiferente",
    description: "Una de las indicas más famosas. Efecto narcótico y relajación muscular.",
    tips: ["Muy discreta por su bajo olor.", "Perfecta para SOG."],
    preferredpH: "6.0 - 6.5",
    feedingLevel: "Media",
    bestTraining: "SOG",
    terpenes: "Mirceno, Cariofileno"
  },
  {
    name: "Amnesia Haze",
    seedBank: "Royal Queen Seeds",
    type: "Sativa",
    thcLevel: "22%",
    floweringTime: "10-11 semanas",
    difficulty: "Media-Difícil",
    yield: "Alta",
    height: "Alta",
    climate: "Cálido",
    description: "Potente sativa con efecto cerebral eufórico. Sabor cítrico y terroso.",
    tips: ["Cuidado con la altura.", "Necesita mucho sol o luz intensa."],
    preferredpH: "5.8 - 6.3",
    feedingLevel: "Baja-Media",
    bestTraining: "LST, SCROG",
    terpenes: "Terpinoleno, Cariofileno"
  },
  {
    name: "Blue Dream",
    seedBank: "Humboldt Seed Co.",
    type: "Híbrida",
    thcLevel: "19%",
    floweringTime: "9-10 semanas",
    difficulty: "Fácil",
    yield: "Muy Alta",
    height: "Alta",
    climate: "Cálido",
    description: "Cruce de Blueberry y Haze. Efecto equilibrado y sabor a bayas.",
    tips: ["Soporta bien el calor.", "Requiere tutores por el peso de las ramas."],
    preferredpH: "6.0 - 6.5",
    feedingLevel: "Alta",
    bestTraining: "LST, Topping",
    terpenes: "Mirceno, Pineno"
  },
  {
    name: "Alien MAC",
    seedBank: "Capulator",
    type: "Híbrida",
    thcLevel: "25%",
    floweringTime: "9 semanas",
    difficulty: "Media",
    yield: "Alta",
    height: "Media",
    climate: "Templado",
    description: "Cruce de Alien OG y MAC. Potente efecto cerebral seguido de relajación física.",
    tips: ["Responde excelente al SCROG.", "Necesita buena circulación de aire."],
    preferredpH: "6.0 - 6.5",
    feedingLevel: "Alta",
    bestTraining: "SCROG, Topping",
    terpenes: "Limoneno, Mirceno, Cariofileno"
  },
  {
    name: "LA Affie",
    seedBank: "DNA Genetics",
    type: "Indica",
    thcLevel: "21%",
    floweringTime: "7-8 semanas",
    difficulty: "Fácil",
    yield: "Media",
    height: "Baja",
    climate: "Templado",
    description: "Indica clásica con sabor terroso y a bayas. Efecto narcótico ideal para la noche.",
    tips: ["Perfecta para cultivo discreto.", "Muy resistente a cambios de temperatura."],
    preferredpH: "6.0 - 6.5",
    feedingLevel: "Media",
    bestTraining: "SOG",
    terpenes: "Mirceno, Cariofileno, Pineno"
  }
];

// --- LISTAS MASIVAS PARA GENERACIÓN ---

const BULK_INDICAS = [
  "Afghan Kush", "Granddaddy Purple", "Bubba Kush", "Blueberry", "Purple Kush", "Hindu Kush", "Master Kush", 
  "Critical Mass", "G13", "God's Gift", "Blackberry Kush", "LA Confidential", "King Louis XIII", "9 Pound Hammer", 
  "Skywalker OG", "Grape Ape", "Zkittlez", "Do-Si-Dos", "Purple Punch", "Kosher Kush", "Sensi Star", "MK Ultra", 
  "Big Bud", "Super Skunk", "Cheese", "Mazar", "Hash Plant", "Black Domina", "Romulan", "Somango", "White Rhino", 
  "Zombie Kush", "Sugar Black Rose", "Critical +", "Industrial Plant", "Shark Attack", "Blue Widow", "White Siberian", 
  "Gelato #33", "Wedding Cake", "Sunset Sherbet", "Cherry Pie", "Forbidden Fruit", "Runtz", "GMO Cookies", "Grease Monkey", 
  "Papaya", "Banana OG", "Fat Banana", "Royal Gorilla", "Royal Cookies", "Critical", "Ice", "Sherbet Queen", "Watermelon", 
  "Sweet ZZ", "Bubblegum", "Cream Caramel", "Black Jack", "Green Poison", "Sadhu", "Aurora Indica", "Blue Mystic", 
  "Wonder Woman", "Masterkush", "Skunk #1", "Super Cheese", "Violator Kush", "Diamond Girl", "White Berry", "Wappa", 
  "Spoetnik #1", "S.A.D.", "Moham Ram", "Sweet Afgani Delicious", "Black D.O.G.", "Bubba's Gift", "Mango Sapphire", 
  "Remo Chemo", "TNT Kush", "Double Glock", "Pakistan Valley", "Ketama", "Nicole Kush", "Badazz", "Peyote Cookies", 
  "Ayahuasca Purple", "Eleven Roses", "Gorilla Girl", "Indigo Berry Kush", "San Fernando Lemon Kush", "Killer Kush", 
  "Ocean Grown Cookies", "Sweet Pure CBD", "Red Pure Auto CBD", "Honey Peach Auto CBD", "Crystal Candy", "Strawberry Banana Gelato",
  "Bloody Skunk", "Devil Cream", "Black Cream", "Red Poison", "Dark Devil", "Blueberry Cheese", "Blue Cheese", "Pineapple Chunk",
  "Critical Kush", "LSD", "Vanilla Kush", "Cookies Kush", "Badazz OG Cheese", "Triple Cheese", "Shiskaberry", "Peyote Critical",
  "Pink Kush", "Blue Gelato 41", "Gorilla Zkittlez", "Orange Sherbert", "Purple Punch Auto", "Dos Si Dos 33", "Glue Gelato Auto",
  "LSD Auto", "Tangerine Dream Auto", "Skywalker OG Auto", "Wedding Cake Auto", "Zkittlez OG Auto", "Purple Afghan Kush",
  "Bubba Kush Auto", "Mango Auto", "Mazar Auto", "Night Queen", "Ortega Indica", "Passion #1", "Skywalker Haze", "Snow Bud",
  "StarRyder", "Sugar Bomb Punch", "The Ultimate", "Think Different", "Think Fast", "Master Kush", "O.G. Kush", "Pure Power Plant",
  "Shiva Skunk", "Silver Haze", "Skunk #1", "Super Skunk", "Big Bud", "Black Domina", "Early Pearl", "Early Skunk", "Ed Rosenthal Super Bud",
  "First Lady", "Four Way", "Fruity Juice", "Hash Plant", "Hindu Kush", "Jack Flash", "Jamaican Pearl", "Maple Leaf Indica",
  "Marley's Collie", "Mexican Sativa", "Michka", "Mr Nice G13 x Hash Plant", "Neville's Haze", "Northern Lights", "Northern Lights #5 x Haze"
];

const BULK_SATIVAS = [
  "Sour Diesel", "Jack Herer", "Green Crack", "Durban Poison", "Strawberry Cough", "Amnesia Haze", "Super Silver Haze", 
  "Lemon Haze", "Super Lemon Haze", "Chocolope", "Tangie", "Maui Wowie", "Purple Haze", "Ghost Train Haze", "Casey Jones", 
  "Harlequin", "Cannalope Haze", "Neville's Haze", "Kali Mist", "Dr. Grinspoon", "2046", "Y Griega", "Moby Dick", 
  "Santa Sativa", "Royale Haze", "Acapulco Gold", "Panama", "Malawi", "Golden Tiger", "Destroyer", "Desfrán", 
  "Power Plant", "Easy Sativa", "C99", "Cinderella 99", "Grapefruit", "Laughing Buddha", "Red Dragon", "L.S.D.", 
  "Tangerine Dream", "Mexican Sativa", "Jamaican Pearl", "Early Pearl", "Sensi Skunk", "Shiva Skunk", "Orange Bud", 
  "Euphoria", "Fruit Spirit", "Haze Berry", "Shining Silver Haze", "Royal Moby", "HulkBerry", "Shogun", "Green Gelato", 
  "Mimosa", "Bruce Banner 3", "Sour Ripper", "1024", "High Level", "Claustrum", "K13 Haze", "Jack 47", "Botafumeiros", 
  "Wild Rose", "Sweet Cheese", "Utopia Haze", "Liberty Haze", "Arjan's Haze", "Hawaiian Snow", "Super Haze", "Mango Haze", 
  "Thai", "Cambodian", "Colombian Gold", "Lamb's Bread", "Voodoo", "Vortex", "Space Queen", "Apollo 13", "Jack the Ripper", 
  "Jillybean", "Super Jack", "Sour Jack", "Sage n Sour", "Sour Tangie", "Clementine", "Grapefruit Diesel", "NYC Diesel",
  "Amnesia Lemon", "G13 Haze", "Acapulco Gold", "Laughing Buddha", "Liberty Haze", "Dr. Grinspoon", "Utopia Haze", "Tangerine Dream",
  "Red Dragon", "Honey B", "Morning Glory", "Amnesia", "Super Lemon Haze", "Arjan's Haze #1", "Arjan's Haze #2", "Arjan's Haze #3",
  "Arjan's Strawberry Haze", "Arjan's Ultra Haze #1", "Arjan's Ultra Haze #2", "Hawaiian Snow", "Neville's Haze", "Super Silver Haze",
  "The Church", "The Doctor", "Trainwreck", "White Rhino", "White Widow", "AMS", "Big Bang", "Cheese", "Diamond Girl", "El Niño",
  "Exodus Cheese", "Flowerbomb Kush", "Franco's Lemon Cheese", "Great White Shark", "Himalaya Gold", "Jack Herer", "Kaia Kush",
  "Kalashnikova", "K-Train", "Ladyburn 1974", "Lemon Skunk", "Money Maker", "Super Bud", "Super Critical", "Sweet Mango Auto",
  "White Widow Auto", "Big Bang Auto", "Cheese Auto", "Critical Auto", "Exodus Cheese Auto", "Green-O-Matic", "Jack Auto",
  "Kalashnikova Auto", "King's Kush Auto", "Ladyburn 1974", "Lemon Skunk", "Northern Lights Auto", "Super Bud Auto", "Super Critical Auto",
  "Sweet Mango Auto", "White Widow Auto", "Durban", "Power Plant", "Skunk #11", "Strawberry Cough", "Think Different", "AutoMazar",
  "AutoUltimate", "AutoXtreme", "Blue AutoMazar", "Brooklyn Sunrise", "Colorado Cookies", "Daiquiri Lime", "Glueberry OG", "Jorge's Diamonds #1"
];

const BULK_HYBRIDS = [
  "Blue Dream", "Girl Scout Cookies", "Gorilla Glue #4", "OG Kush", "White Widow", "Chemdawg", "AK-47", "Trainwreck", 
  "Pineapple Express", "Headband", "Gelato", "Sherbet", "Bruce Banner", "Stardawg", "Original Glue", "GSC", "Cookies Kush", 
  "Critical Hog", "Pineapple Chunk", "Liberty Haze", "Peppermint Kush", "Blue Gelato 41", "Gorilla Zkittlez", "Orange Sherbert", 
  "Phantom OG", "Pink Kush", "Purple Punch", "Shiskaberry", "Strawberry Lemonade", "Triple Cheese", "Tropicanna Banana", 
  "Watermelon Zkittlez", "White LSD", "Badazz OG Cheese", "Blue Mammoth", "Bubble Kush", "Candy Kush", "Chronic", "Diesel", 
  "Fruit", "Haze", "Kush", "Lemon", "Skunk", "White", "Amnesia", "Agent Orange", "Alien OG", "Banana Split", "Berry White", 
  "Big Bang", "Black Cherry Soda", "Blue Cheese", "Bubblegum Kush", "Cannatonic", "Cheese Quake", "Chem Valley Kush", "Cherpie", 
  "Cherry AK", "Cherry Kush", "Cherry Pie", "Chiquita Banana", "Chocolate Fondue", "Chocolate Mint OG", "Chocolope Kush", 
  "Cinex", "Cookies and Cream", "Cotton Candy", "Critical Jack", "Critical Kush", "Dance World", "Dark Star", "Deadhead OG", 
  "Diamond OG", "Dogwalker OG", "Double Dream", "Dragon's Breath", "Dutch Treat", "Early Skunk", "Ed Rosenthal Super Bud", 
  "El Niño", "Ewok", "Flo", "Flowerbomb Kush", "Fruity Chronic Juice", "Fruity Pebbles", "Gelato #45", "Ghost OG", "Goji OG", 
  "Golden Goat", "Gorilla Glue", "Grape Kush", "Grapefruit", "Green Poison", "Gumbo", "Gupta Kush", "Harry Potter", "Headband", 
  "Herijuana", "Holy Grail Kush", "Jack Flash", "Jack The Ripper", "J1", "Jah Kush", "Jesus OG", "Juicy Fruit", "Kandy Kush", 
  "Khalifa Kush", "Killing Fields", "King Kong", "King's Kush", "Kong", "Kryptonite", "K2", "LA Cheese", "Larry OG", 
  "Lemon Diesel", "Lemon G", "Lemon Kush", "Lemon Skunk", "LSD", "Lucid Bolt", "Madman OG", "Mango", "Mango Kush", 
  "Matanuska Thunder Fuck", "Medicine Man", "Mendocino Purps", "Moon rocks", "Motavation", "Mr. Nice", "Nebula", 
  "New York City Diesel", "Night Nurse", "Northern Lights #5", "Obama Kush", "OG #18", "Olive Oyl", "Orange Cream", 
  "Orange Crush", "Orange Diesel", "Orange Juice", "Orange Kush", "Orange Skunk", "Ogre", "P-91", "Pac 10", "Panama Red", 
  "Paris OG", "Peach Kobbler", "Pearl Scout Cookies", "Pennywise", "Permafrost", "Phantom Cookies", "Pineapple", 
  "Pineapple Kush", "Pineapple Skunk", "Pink Cookies", "Pink Panther", "Platinum Bubba Kush", "Platinum Cookies", 
  "Platinum GSC", "Platinum Kush", "Platinum OG", "Plushberry", "Pot of Gold", "Pre-98 Bubba Kush", "Presidential OG", 
  "Pure Kush", "Pure Power Plant", "Purple Alien OG", "Purple Berry", "Purple Bud", "Purple Cadillac", "Purple Cheese", 
  "Purple Chemdawg", "Purple Crack", "Purple Diesel", "Purple Dog", "Purple Dragon", "Purple Dream", "Purple Elephant", 
  "Purple Gorilla", "Purple Headband", "Purple Mr. Nice", "Purple OG", "Purple OG Kush", "Purple Panty Dropper", 
  "Purple Paralysis", "Purple Power", "Purple Princess", "Purple Queen", "Purple Rain", "Purple Skunk", "Purple Sour Diesel", 
  "Purple Space Cookies", "Purple Star", "Purple Trainwreck", "Purple Urkle", "Purple Voodoo", "Purple Widow", "Purple Wreck", 
  "Qush", "R2", "Raspberry Cough", "Raw Diesel", "Real McCoy", "Recon", "Red Cherry Berry", "Red Diesel", "Red Haze", 
  "Red Headed Stranger", "Red Poison", "Remedy", "Rhino Skin", "Ringo's Gift", "Ripper Haze", "Rocklock", "Rockstar", 
  "Rollex OG", "Royal AK", "Royal Caramel", "Royal Cheese", "Royal Creamatic", "Royal Critical", "Royal Domina", "Royal Dwarf", 
  "Royal Haze", "Royal Highness", "Royal Kush", "Royal Medic", "Ruderalis Indica", "Ruderalis Skunk", "Russian Doll", "Sage", 
  "S.A.G.E.", "San Fernando Valley OG", "Santa Maria", "Sativa Diva", "Schnazzleberry", "Scooby Snacks", "Scott's OG", 
  "Sensistarn", "SFV OG", "Shark's Breath", "Shit", "Silver Haze", "Silver Kush", "Silver Pearl", "Skunk #11", "Skunk 47", 
  "Skunk Berry", "Skunk Dawg", "Skunk Haze", "Skunk Kush", "Skunk Red Hair", "Skunk Special", "Skywalker", "Skywalker Alien", 
  "Skywalker Kush", "Slippery Susan", "Slyder", "Smurf", "Snow Bud", "Snow White", "Snowcap", "Snowland", "SoGouda", 
  "Somango XXL", "Sonic Screwdriver", "Sour Alien", "Sour Amnesia", "Sour Ape", "Sour Apple", "Sour Banana Sherbet", 
  "Sour Blueberry", "Sour Bubble", "Sour Chem", "Sour Cherry", "Sour Chiesel", "Sour Cream", "Sour Dream", "Sour Flower", 
  "Sour Grapes", "Sour Headband", "Sour Joker", "Sour Kush", "Sour Lemon OG", "Sour Life", "Sour OG", "Sour Patch Kiss", 
  "Sour Pez", "Sour Poison", "Sour Power", "Sour Secret", "Sour Skunk", "Sour Sunset", "Sour Tsunami", "Sour Urkle", 
  "Sour Willie", "Space Bomb", "Space Cake", "Space Candy", "Space Cookies", "Space Cream", "Space Dawg", "Space Jill", 
  "Space Monkey", "Space Needle", "Space Runtz", "Space Wreck", "Special Kush", "Special Queen", "Spectrum", "Spice", 
  "Spicy White Devil", "Spirit of 76", "Sputnik", "Star Killer", "Starberry", "Starbud", "Stardust", "Stargazer", "Starry Night", 
  "Startonic", "Starwreck", "Strawberry", "Strawberry Amnesia", "Strawberry Banana", "Strawberry Blue", "Strawberry Cake", 
  "Strawberry Cheesecake", "Strawberry Cream", "Strawberry Diesel", "Strawberry Dream", "Strawberry Fields", "Strawberry Haze", 
  "Strawberry Ice", "Strawberry Jerry", "Strawberry Kush", "Strawberry Skunk", "Strawberry Snow Cone", "Strawberry Sour Diesel", 
  "Strawberry Switchblade", "Sugar Candy", "Sugar Cookie", "Sugar Kush", "Sugar Mama", "Sugar Plum", "Sugar Punch", "Sugar Shack", 
  "Suicide", "Summer Breeze", "Sumo's OG Kush", "Sun Ra", "Sunburn", "Sundae Driver", "Sunset", "Sunset Haze", "Sunshine", 
  "Sunshine Daydream", "Super Bad", "Super Blue Dream", "Super Bud", "Super Critical", "Super Critical Haze", "Super Glue", 
  "Super Green Crack", "Super Hash", "Super Iced Grapefruit", "Super Kush", "Super Lemon OG", "Super Mazar", "Super OG Kush", 
  "Super Snow Dog", "Super Sour Diesel", "Super Sour Fire OG", "Super Sour OG", "Super Sour Skunk", "Super Sweet", "Super Villain", 
  "Super White", "Supermax OG", "Supernova", "Supreme", "Sweet Black Angel", "Sweet Critical", "Sweet Deep Grapefruit", "Sweet Diesel", 
  "Sweet Dreams", "Sweet Island Skunk", "Sweet Jane", "Sweet Kush", "Sweet Love", "Sweet Mango", "Sweet Pebbles", "Sweet Purple", 
  "Sweet Skunk", "Sweet Special", "Sweet Tooth", "Swiss Cheese", "Swiss Gold", "Swiss Miss", "Swiss Sativa", "Swiss x T", 
  "Tahoe Alien", "Tahoe Hydro", "Tahoe OG", "Tahoe OG Kush", "Tangerine", "Tangerine Haze", "Tangerine Kush", "Tangerine Man", 
  "Tangerine Power", "Tangerine Sunrise", "Tangie Dream", "Tangie Ghost Train", "Tangie Kush", "Tangie Matic", "Tangilope", 
  "Tango", "Tank", "Tardis", "Tasmanian Devil", "T-Dub", "Tea", "Temple Ball", "Tennessee Hogsbreath", "Terminator", "Terra", 
  "Tesla", "TGA Subcool", "Thai Fantasy", "Thai Haze", "Thai Lights", "Thai Stick", "Thai Tanic", "The Black", "The Blood", 
  "The Cough", "The Doctor", "The Flav", "The Fork", "The Great White Shark", "The Incredible Bulk", "The Juice", "The Kracken", 
  "The One", "The Ooze", "The Original Lemon Pie", "The Purps", "The Sauce", "The Third Eye", "The Truth", "The Void", "The White", 
  "Thin Mint GSC", "Third Dimension", "Thor's Hammer", "Three Blue Kings", "Three Kings", "Thunderstruck", "Tiger's Milk", 
  "TimeWreck", "Timewarp", "Tora Bora", "Toxic", "Toxic Punch", "Transformer", "Trash", "Treasure Island", "Triangle Kush", 
  "Trident", "Trinity", "Triple Diesel", "Triple G", "Triple Nova", "Triple OG", "Triple Platinum", "Trix", "Tropic Thunder", 
  "Tropicana", "Tropicana Cookies", "True Blue", "True OG", "Truffula Tree", "Trump OG", "Truth Serum", "Tundra", "Turbo Diesel", 
  "Tutankhamon", "T-1000", "Uber", "UFO", "Ultimate", "Ultraviolet", "Uncle Andy", "Underdawg", "Underdog", "Unicorn Horn", 
  "Unknown", "Up's", "Uptown Haze", "Urban Poison", "U2", "Vader OG", "Valhalla", "Valley Ghash", "Valley Girl", "Valley Kush", 
  "Vanilla Gorilla", "Vanilla Kush", "Velvet Bud", "Velvet Kush", "Venom OG", "Venus Flytrap", "Vertigo", "Very Berry", 
  "Very Berry Haze", "V3", "Viper", "Viper City", "Violet Delight", "Virus", "Vision", "Vitamin C", "Waffle Cone", "Warlock", 
  "Warp", "Washington Apple", "Watermelon Kush", "Watermelon Man", "Watermelon Rancher", "Wedding Crashers", 
  "Weeds of Mass Destruction", "Wernard", "West Coast Diesel", "Wet Dream", "White Alien", "White Buffalo", "White Castle", 
  "White Cheese", "White Chem", "White Choco", "White Chocolate", "White Chronic", "White Cookies", "White Critical", 
  "White Dawg", "White Diamond", "White Diesel", "White Dragon", "White Dwarf", "White Elephant", "White Fire 43", 
  "White Fire Alien OG", "White Fire OG", "White Gold", "White Gorilla", "White Haze", "White Ice", "White Knight", "White Kush", 
  "White Lavender", "White Lemon", "White Lightning", "White Lotus", "White Magic", "White Master", "White Master Kush", 
  "White Moonshine", "White Nightmare", "White OG", "White Panther", "White Pearl", "White Poison", "White Primate", "White Purple", 
  "White Queen", "White Rabbit", "White Romulan", "White Russian", "White Satin", "White Shark", "White Skunk", "White Slippers", 
  "White Smurf", "White Snow", "White Sour", "White Star", "White Strawberry", "White Strawberry Skunk", "White Super Skunk", 
  "White Swiss", "White Train", "White Urkle", "White Walker Kush", "White Walker OG", "White Zombie", "Wifi 43", "Wifi Alien", 
  "Wifi OG", "Wild Cherry", "Wild Thailand", "Wild Thailand Ryder", "Willie Nelson", "Willie's Wonder", "Willy's Wonder", 
  "Witches Weed", "Wizard's Potion", "Wolfberry", "Wonder Haze", "Wonder Kid", "Wonderberry", "Wonderland", "Woody Kush", 
  "Wookie", "Wreckage", "X-Files", "X-Line", "X-Wing", "XXX 420", "XXX OG", "XJ-13", "Yeti OG", "Yoda OG"
];

// --- LOGICA DE GENERACIÓN ---

const generateStrainsDatabase = (): Strain[] => {
    let db: Strain[] = [...CURATED_STRAINS];
    const generatedNames = new Set(CURATED_STRAINS.map(s => s.name));

    const addBaseStrain = (name: string, type: 'Indica' | 'Sativa' | 'Híbrida') => {
        if (generatedNames.has(name)) return;
        let flowering = "8-9 semanas";
        let height = "Media";
        let effect = "Equilibrado";
        let tips = ["Mantener pH estable.", "Buena ventilación."];
        let terpenes = "Mirceno, Cariofileno";
        const randomBank = POPULAR_BANKS[Math.floor(Math.random() * POPULAR_BANKS.length)];

        if (type === 'Sativa') {
            flowering = "9-11 semanas";
            height = "Alta";
            effect = "Cerebral y energético.";
            tips.push("Controlar altura.", "No sobrefertilizar Nitrógeno.");
            terpenes = "Terpinoleno, Limoneno";
        } else if (type === 'Indica') {
            flowering = "7-9 semanas";
            height = "Baja-Media";
            effect = "Relajante y corporal.";
            tips.push("Vigilar moho en flores densas.", "Soporta más fertilizante.");
            terpenes = "Mirceno, Pineno";
        }

        const newStrain: Strain = {
            name,
            seedBank: randomBank,
            type,
            thcLevel: "18-24%",
            floweringTime: flowering,
            difficulty: "Media",
            yield: "Media-Alta",
            height,
            climate: "Templado",
            description: `Genética ${type} clásica de ${randomBank}. ${effect} Variedad reconocida por su estabilidad y producción.`,
            tips,
            preferredpH: "6.0 - 6.5",
            feedingLevel: "Media",
            bestTraining: type === 'Sativa' ? "SCROG" : "SOG",
            terpenes
        };
        db.push(newStrain);
        generatedNames.add(name);
    };

    BULK_INDICAS.forEach(n => addBaseStrain(n, 'Indica'));
    BULK_SATIVAS.forEach(n => addBaseStrain(n, 'Sativa'));
    BULK_HYBRIDS.forEach(n => addBaseStrain(n, 'Híbrida'));

    const fullDB: Strain[] = [];
    db.forEach(strain => {
        fullDB.push(strain);
        if (!strain.name.includes('Auto') && !strain.type.includes('Ruderalis')) {
            const autoBank = (strain.seedBank === 'Sweet Seeds' || strain.seedBank === 'FastBuds') 
                ? strain.seedBank 
                : (Math.random() > 0.5 ? "FastBuds" : strain.seedBank);

            fullDB.push({
                ...strain,
                name: `${strain.name} Auto`,
                seedBank: autoBank,
                type: 'Ruderalis',
                floweringTime: "9-10 semanas (Desde semilla)",
                height: "Baja (80-120cm)",
                yield: strain.yield.replace("Muy Alta", "Alta").replace("Alta", "Media"),
                description: `Versión autofloreciente de ${strain.name} por ${autoBank}. No depende del fotoperiodo. Lista en aprox 70 días.`,
                tips: ["Ciclo de luz 20/4 todo el cultivo.", "Evitar trasplantes.", "Riego moderado al inicio."],
                difficulty: "Fácil"
            });
        }
        if (!strain.name.includes('Fast') && !strain.name.includes('Auto')) {
            const weeksMatch = strain.floweringTime.match(/(\d+)/);
            const weeks = weeksMatch ? parseInt(weeksMatch[0]) : 9;
            fullDB.push({
                ...strain,
                name: `${strain.name} Fast`,
                floweringTime: `${Math.max(6, weeks - 1)} semanas`,
                description: `Versión fotodependiente de floración ultrarrápida de ${strain.name}.`,
                tips: [...strain.tips, "Cosecha antes que la versión regular."]
            });
        }
        if (!strain.thcLevel.includes('CBD') && !strain.name.includes('CBD')) {
            fullDB.push({
                ...strain,
                name: `${strain.name} CBD`,
                seedBank: "Medical Seeds", // Asignar banco medico preferente
                thcLevel: "5-10% (CBD Alto)",
                description: `Versión rica en CBD de ${strain.name}. Efecto medicinal.`,
                tips: [...strain.tips, "Ideal para uso terapéutico."]
            });
        }
    });

    return fullDB.sort((a, b) => a.name.localeCompare(b.name));
};

// 3. AI CHAT SERVICE
export const getChatResponse = async (history: ChatMessage[], message: string) => {
    try {
        const chat = ai.chats.create({
            model: "gemini-3-flash-preview",
            history: history.map(m => ({
                role: m.role === 'user' ? 'user' : 'model',
                parts: [{ text: m.text }]
            })),
            config: {
                systemInstruction: "Eres un experto en cultivo de cannabis. Responde de forma concisa y profesional. Ayuda al usuario con sus dudas sobre plagas, fertilización, técnicas y optimización del cultivo.",
            },
        });

        const result = await chat.sendMessage({ message: message });
        return result.text || "No pude generar una respuesta.";
    } catch (error) {
        console.error("Error in AI Chat:", error);
        return "Lo siento, tuve un problema al procesar tu mensaje. ¿Puedes intentar de nuevo?";
    }
};

export const STRAINS_DB: Strain[] = generateStrainsDatabase();


// --- FUNCIONES EXPORTADAS ---

// 1. Helpers para GrowTracker
export const getStrainFloweringDays = (strainName: string): number => {
    const s = STRAINS_DB.find(x => x.name === strainName);
    if(s) {
        // Intenta extraer el número de semanas más alto
        const match = s.floweringTime.match(/(\d+)/g);
        if(match && match.length > 0) {
            return parseInt(match[match.length - 1]) * 7;
        }
    }
    return 63; // 9 semanas por defecto
};

export const getEnvironmentTargets = (phase: string) => {
    // Añadido: lightDistance para cada fase
    const targets: Record<string, any> = {
        'Germinación': { tempDay: '24°C', tempNight: '20°C', humidity: '80%', vpd: '0.4-0.8', lightSchedule: '18/6', lightDistance: '50-60 cm' },
        'Plántula': { tempDay: '24°C', tempNight: '22°C', humidity: '70%', vpd: '0.6-0.9', lightSchedule: '18/6', lightDistance: '40-50 cm' },
        'Vegetación': { tempDay: '25°C', tempNight: '20°C', humidity: '60%', vpd: '0.8-1.2', lightSchedule: '18/6', lightDistance: '30-45 cm' },
        'Floración': { tempDay: '24°C', tempNight: '18°C', humidity: '45%', vpd: '1.2-1.5', lightSchedule: '12/12', lightDistance: '20-35 cm' },
        'Secado': { tempDay: '20°C', tempNight: '20°C', humidity: '55%', vpd: '0.9', lightSchedule: 'OFF', lightDistance: 'OFF' },
    };
    return targets[phase] || targets['Vegetación'];
};

export const calculateVentilation = (tentSize: string) => {
    // Parser simple para "80x80x160 cm"
    try {
        const parts = tentSize.match(/(\d+)/g);
        if(parts && parts.length >= 3) {
            const w = parseInt(parts[0]) / 100;
            const d = parseInt(parts[1]) / 100;
            const h = parseInt(parts[2]) / 100;
            const vol = w * d * h;
            const m3h = Math.round(vol * 60); // 1 renovación por minuto
            return `${m3h} m³/h`;
        }
    } catch(e) {}
    return "200 m³/h";
};

export const calculateTentCapacity = (tentSize: string, potSize: number) => {
    return 4; 
};

// 2. RECETARIO ORGÁNICO LOCAL (NO DEPENDENCY ON GEMINI)

const LOCAL_RECIPES: Record<string, Recipe[]> = {
    'Sustrato': [
        {
            title: "Super Soil Básico (Estilo Subcool)",
            type: "Sustrato",
            ingredients: [
                "50L Sustrato Base (Light Mix)",
                "2.5kg Humus de Lombriz",
                "250g Guano de Murciélago (Floración)",
                "250g Harina de Hueso",
                "150g Dolomita (Calcio/Magnesio)",
                "50g Sales de Epsom"
            ],
            instructions: [
                "Extender el sustrato base en una lona limpia.",
                "Espolvorear todos los ingredientes secos (enmiendas) uniformemente.",
                "Mezclar vigorosamente con pala hasta homogeneizar.",
                "Humedecer ligeramente con agua sin cloro (apenas húmedo).",
                "Almacenar en contenedores o bolsas cerradas en lugar fresco por 30-45 días ('Cooking')."
            ],
            application: "Usar SOLO en el tercio inferior de la maceta. Llenar el resto con sustrato light para no quemar las raíces jóvenes."
        },
        {
            title: "Mezcla Aireada para Macetas",
            type: "Sustrato",
            ingredients: [
                "30% Turba de Sphagnum o Fibra de Coco",
                "30% Humus de Lombriz o Compost maduro",
                "30% Perlita o Piedra Pómez (Pumice)",
                "10% Vermiculita (opcional)"
            ],
            instructions: [
                "Si usas coco, asegúrate de lavarlo (buffer) previamente.",
                "Mezclar la turba/coco con el humus.",
                "Añadir la perlita al final para asegurar la estructura.",
                "Medir pH inicial (objetivo 6.0-6.5)."
            ],
            application: "Sustrato base ideal para todo el ciclo. Requiere fertilización líquida o top dressing."
        },
        {
            title: "Sustrato para Esquejes/Plántulas",
            type: "Sustrato",
            ingredients: [
                "50% Turba fina",
                "50% Perlita",
                "Micorrizas (opcional)"
            ],
            instructions: [
                "Mezclar partes iguales de turba y perlita.",
                "No añadir fertilizantes (el esqueje no tiene raíz para comer).",
                "Humedecer hasta que, al apretar un puñado, salgan solo unas gotas."
            ],
            application: "Usar en vasos pequeños o bandejas de propagación."
        },
        {
            title: "Living Soil Reciclado (Re-amend)",
            type: "Sustrato",
            ingredients: [
                "Sustrato usado (sin raíces grandes)",
                "Humus de lombriz (20% del volumen)",
                "Harina de Alfalfa",
                "Harina de Kelp (Algas)",
                "Polvo de roca (Basalto)"
            ],
            instructions: [
                "Romper el cepellón viejo y retirar el tallo central.",
                "Mezclar con el humus fresco y las harinas.",
                "Humedecer con té de compost o microorganismos (EM).",
                "Dejar reposar 2 semanas antes de reusar."
            ],
            application: "Reutilización ciclo tras ciclo."
        },
        {
            title: "Sustrato 'Solo Agua' (Clackamas Coot)",
            type: "Sustrato",
            ingredients: [
                "1/3 Turba Canadiense",
                "1/3 Humus de Lombriz de calidad",
                "1/3 Piedra Pómez o Lava Rock",
                "Taza por pie cúbico: Harina de Kelp, Harina de Neem, Harina de Cangrejo",
                "4 Tazas por pie cúbico: Polvo de Roca (Basalto)"
            ],
            instructions: [
                "Esta es la receta 'Gold Standard' orgánica.",
                "Mezclar los tres componentes base.",
                "Añadir el 'Kit de Nutrientes' y polvo de roca.",
                "No requiere cocinado si el humus es de alta calidad, pero se recomienda."
            ],
            application: "Llenar maceta completa (mínimo 20L). Regar solo con agua todo el ciclo."
        },
        {
            title: "Bokashi Bran (Salvado Fermentado)",
            type: "Sustrato",
            ingredients: [
                "10kg Salvado de Trigo o Arroz",
                "100ml EM-1 (Microorganismos Eficientes)",
                "100ml Melaza",
                "2-3L Agua sin cloro"
            ],
            instructions: [
                "Diluir melaza y EM-1 en el agua.",
                "Mezclar con el salvado hasta lograr 30% humedad (al apretar no gotea, pero se mantiene unido).",
                "Poner en bolsa o balde hermético (anaeróbico) por 15-21 días.",
                "Debe oler a fermento dulce/ácido, no a podrido."
            ],
            application: "Espolvorear sobre el sustrato ('Top Dress') para acelerar descomposición de materia orgánica."
        },
        {
            title: "Buffer de Fibra de Coco",
            type: "Sustrato",
            ingredients: [
                "1 Bloque de Fibra de Coco (5kg)",
                "Cal-Mag o Nitrato de Calcio + Sales de Epsom",
                "Agua"
            ],
            instructions: [
                "Hidratar el coco con agua hasta que se expanda.",
                "Preparar solución de CalMag al doble de la dosis recomendada.",
                "Sumergir el coco en la solución por 8 horas (intercambio catiónico).",
                "Enjuagar para bajar la EC si es necesario."
            ],
            application: "Prepara el coco para que no 'robe' calcio y magnesio a las plantas."
        },
        {
            title: "Mulch Vivo (Cobertura)",
            type: "Sustrato",
            ingredients: [
                "Semillas de Trébol Blanco Enano",
                "Paja de alfalfa o cebada",
                "Corteza de árbol compostada"
            ],
            instructions: [
                "Sembrar trébol al inicio del cultivo.",
                "O colocar capa gruesa (3-5cm) de paja/corteza."
            ],
            application: "Mantiene la humedad, protege la vida microbiana superficial y el trébol fija nitrógeno."
        }
    ],
    'Fertilizante': [
        {
            title: "Té de Compost Aireado (TCA)",
            type: "Fertilizante",
            ingredients: [
                "10L Agua sin cloro",
                "2 tazas de Humus de Lombriz fresco",
                "2 cucharadas de Melaza (Blackstrap)",
                "Bomba de aire y piedra difusora"
            ],
            instructions: [
                "Llenar balde con agua y declorar (dejar reposar 24h o burbujear).",
                "Poner el humus en una media de nylon o bolsa de malla.",
                "Disolver la melaza en agua tibia y añadir al balde.",
                "Colocar la bolsa y encender la bomba de aire. Burbujear vigorosamente por 24-36 horas (hasta que haya espuma)."
            ],
            application: "Riego radicular inmediato. No guardar más de 4 horas."
        },
        {
            title: "FAA (Aminoácidos de Pescado - KNF)",
            type: "Fertilizante",
            ingredients: [
                "1kg Restos de pescado (cabeza, espinas, tripas)",
                "1kg Azúcar Morena"
            ],
            instructions: [
                "Mezclar pescado y azúcar 1:1 por peso.",
                "Llenar contenedor solo 2/3.",
                "Cubrir con tela/papel (respira) y tapa suelta.",
                "Fermentar mínimo 1 mes (ideal 6 meses).",
                "Filtrar. Olor fuerte pero dulce."
            ],
            application: "Bomba de Nitrógeno para vegetativo. 1-2ml por litro."
        },
        {
            title: "FFJ (Jugo Fermentado de Frutas)",
            type: "Fertilizante",
            ingredients: [
                "1kg Fruta madura (Banana, Melón, Mango)",
                "1kg Azúcar Morena o Panela"
            ],
            instructions: [
                "Picar la fruta en trozos pequeños (con cáscara).",
                "Mezclar en un bowl con el azúcar (proporción 1:1 por peso).",
                "Colocar en frasco de vidrio. Poner una capa de azúcar extra arriba.",
                "Cubrir con tela/papel y liga (debe respirar).",
                "Dejar fermentar 7 días en lugar oscuro. Filtrar el líquido."
            ],
            application: "Potenciador de Floración (K). Diluir 2-4ml por litro de agua."
        },
        {
            title: "FPJ (Jugo Fermentado de Plantas)",
            type: "Fertilizante",
            ingredients: [
                "Brotes verdes de crecimiento rápido (Ortiga, Aloe, Puntas de Cannabis)",
                "Azúcar Morena o Panela (mismo peso que plantas)"
            ],
            instructions: [
                "Recolectar plantas antes del amanecer (máxima hormona).",
                "No lavar las plantas (necesitamos las bacterias naturales).",
                "Mezclar con azúcar 1:1 y machacar ligeramente.",
                "Frasco de vidrio oscuro, tapar con tela.",
                "Fermentar 5-7 días. Filtrar."
            ],
            application: "Fertilizante de Vegetación (N). Diluir 2ml por litro."
        },
        {
            title: "WCAP (Fosfato de Calcio - Huesos)",
            type: "Fertilizante",
            ingredients: [
                "Huesos de vaca o cerdo",
                "Vinagre de manzana (pH ácido)"
            ],
            instructions: [
                "Quemar los huesos al fuego hasta que se carbonicen (negros/grises, no blancos).",
                "Triturar los huesos carbonizados.",
                "Mezclar con vinagre (ratio 1:10).",
                "Esperar a que deje de burbujear (7 días)."
            ],
            application: "Fuente de Fósforo (P) soluble para Floración. 1-2ml por litro."
        },
        {
            title: "Calcio Soluble en Agua (WCA)",
            type: "Fertilizante",
            ingredients: [
                "Cáscaras de huevo limpias y secas",
                "Vinagre de manzana o arroz"
            ],
            instructions: [
                "Tostar las cáscaras en sartén hasta que estén doradas/marrones.",
                "Poner en frasco y cubrir con vinagre (ratio 1:10).",
                "Burbujeará. Esperar a que cese el burbujeo (5-7 días).",
                "Filtrar."
            ],
            application: "Aporte de Calcio foliar o radicular. 1-2ml por litro."
        },
        {
            title: "LAB (Bacterias Ácido Lácticas)",
            type: "Fertilizante",
            ingredients: [
                "Agua de lavado de arroz",
                "Leche entera"
            ],
            instructions: [
                "Dejar reposar agua de arroz 2-3 días (se separa en capas). Usar capa media.",
                "Mezclar 1 parte de agua fermentada con 10 partes de leche.",
                "Dejar fermentar 5 días hasta que se forme cuajada (queso) arriba.",
                "Retirar el queso (compostar). El líquido amarillo es el suero (LAB)."
            ],
            application: "Descompone materia orgánica y previene patógenos. 1ml por litro."
        },
        {
            title: "Té de Cáscara de Banana (Rápido)",
            type: "Fertilizante",
            ingredients: [
                "3 cáscaras de banana madura",
                "1L de agua"
            ],
            instructions: [
                "Hervir las cáscaras en agua durante 15 minutos.",
                "Dejar enfriar y colar.",
                "Diluir 1 parte de té en 2 partes de agua."
            ],
            application: "Aporte suave de Potasio en floración. Uso inmediato."
        }
    ],
    'Pesticida': [
        {
            title: "Preventivo Jabón Potásico + Neem",
            type: "Pesticida",
            ingredients: [
                "1L Agua tibia",
                "20ml Jabón Potásico",
                "5ml Aceite de Neem puro (prensado en frío)"
            ],
            instructions: [
                "Disolver primero el jabón potásico en el agua tibia.",
                "Añadir el aceite de Neem. El jabón actúa como emulsionante.",
                "Agitar fuertemente hasta que la mezcla sea blanca/lechosa y uniforme.",
                "Usar inmediatamente."
            ],
            application: "Foliar (haz y envés) siempre con luces apagadas o al atardecer. Repetir cada 3 días si hay plaga, o cada 15 como preventivo."
        },
        {
            title: "Infusión 'Mata Todo' (Ajo, Chile, Pimienta)",
            type: "Pesticida",
            ingredients: [
                "5 dientes de ajo",
                "2-3 chiles muy picantes o cayena",
                "1 cebolla",
                "1L Agua"
            ],
            instructions: [
                "Licuar todos los ingredientes con el agua.",
                "Dejar macerar toda la noche.",
                "Hervir la mezcla 5 minutos (opcional, potencia extracción).",
                "Filtrar MUY BIEN con tela fina o filtro de café (para no tapar pulverizador)."
            ],
            application: "Repelente fuerte contra trips y mosca blanca. Foliar."
        },
        {
            title: "Fungicida de Leche (Oidio)",
            type: "Pesticida",
            ingredients: [
                "1 parte de Leche desnatada",
                "9 partes de Agua"
            ],
            instructions: [
                "Mezclar leche y agua.",
                "Ajustar pH a 8.0 si es posible (ayuda contra hongos)."
            ],
            application: "Aplicar foliar a pleno sol/luz (la reacción con la luz mata el hongo). Específico para Oidio (polvo blanco)."
        },
        {
            title: "JWA (Agente Humectante Jadam - Jabón)",
            type: "Pesticida",
            ingredients: [
                "Aceite de Canola",
                "Hidróxido de Potasio (KOH)",
                "Agua blanda"
            ],
            instructions: [
                "Proceso complejo tipo 'hacer jabón'.",
                "Mezclar KOH con un poco de agua, añadir aceite, mezclar con taladro hasta consistencia mayonesa.",
                "Dejar curar 3 días. Añadir agua y disolver."
            ],
            application: "Base para todos los pesticidas JADAM. Potente surfactante biodegradable. 3-10ml por litro."
        },
        {
            title: "JS (Solución de Azufre Jadam)",
            type: "Pesticida",
            ingredients: [
                "Azufre en polvo 99%",
                "Hidróxido de Sodio (NaOH)",
                "Agua",
                "Polvo de roca (opcional)"
            ],
            instructions: [
                "ATENCIÓN: Reacción exotérmica peligrosa (calor > 100°C).",
                "Usar protección ocular y guantes. Realizar al aire libre.",
                "Disolver NaOH y Azufre en agua caliente para crear sulfuro rojo líquido."
            ],
            application: "El fungicida y acaricida orgánico más potente. 0.5-2ml por litro. NO usar en floración avanzada."
        },
        {
            title: "Té de Cola de Caballo (Equisetum)",
            type: "Pesticida",
            ingredients: [
                "100g Cola de Caballo seca (o 500g fresca)",
                "1L Agua"
            ],
            instructions: [
                "Hervir la hierba en agua durante 30-45 minutos.",
                "Dejar enfriar y reposar 12 horas.",
                "Colar."
            ],
            application: "Altísimo contenido en Sílice. Refuerza paredes celulares contra hongos y estrés. Foliar o radicular."
        },
        {
            title: "Extracto de Canela (Fungicida)",
            type: "Pesticida",
            ingredients: [
                "2 cucharadas de Canela en polvo",
                "1L de alcohol isopropílico o vodka barato"
            ],
            instructions: [
                "Mezclar canela y alcohol.",
                "Dejar macerar 24h y filtrar con filtro de café."
            ],
            application: "Pincelar sobre cortes de poda para evitar infecciones. Diluir para foliar contra hormigas."
        },
        {
            title: "Trampas Cromáticas Caseras",
            type: "Pesticida",
            ingredients: [
                "Cartulina Amarilla (Mosca blanca/Pulgón)",
                "Cartulina Azul (Trips)",
                "Aceite de cocina o Vaselina"
            ],
            instructions: [
                "Cortar cartulina en rectángulos.",
                "Untar una capa fina de aceite o vaselina.",
                "Colgar a la altura de las puntas de las plantas."
            ],
            application: "Monitoreo y control físico de plagas adultas."
        },
        {
            title: "Tierra de Diatomeas (Mecánico)",
            type: "Pesticida",
            ingredients: ["Tierra de Diatomeas (Grado alimenticio)"],
            instructions: ["Usar el polvo seco tal cual."],
            application: "Espolvorear sobre el sustrato para matar larvas de mosca del sustrato. Espolvorear en hojas (vegetativo) contra insectos rastreros."
        }
    ],
    'Estimulante': [
        {
            title: "SST (Té de Semillas Germinadas)",
            type: "Estimulante",
            ingredients: [
                "50g Semillas de Maíz (Citoquininas) o Alfalfa (Triacontanol)",
                "Agua limpia"
            ],
            instructions: [
                "Remojar semillas 24h.",
                "Poner en servilleta húmeda hasta que la raíz tenga 1-2cm (1-2 días).",
                "Licuar las semillas germinadas con 1L de agua fresca.",
                "Filtrar (opcional, si es riego manual no hace falta)."
            ],
            application: "Riego radicular. Explosión de crecimiento. Usar maíz en vegetativo y alfalfa en transición."
        },
        {
            title: "Enraizante de Lentejas (Auxinas)",
            type: "Estimulante",
            ingredients: [
                "1 taza de lentejas",
                "4 tazas de agua"
            ],
            instructions: [
                "Dejar lentejas en agua 8-12h.",
                "Retirar el agua (reservarla) y tapar lentejas húmedas.",
                "Esperar a que germinen (pequeña raíz blanca).",
                "Licuar los brotes con el agua reservada.",
                "Colar la pulpa."
            ],
            application: "Diluir 1:5 con agua. Usar en riegos de trasplante o para mojar esquejes."
        },
        {
            title: "OHN (Nutrientes Herbales Orientales)",
            type: "Estimulante",
            ingredients: [
                "Ajo, Jengibre, Canela, Regaliz, Angélica",
                "Vodka o Alcohol de grano",
                "Azúcar morena"
            ],
            instructions: [
                "Proceso largo KNF.",
                "Fermentar cada ingrediente por separado con azúcar 1 semana.",
                "Añadir alcohol y extraer por 1-6 meses.",
                "Mezclar los extractos."
            ],
            application: "Medicina preventiva. Fortalece el sistema inmune de la planta. 1ml por litro toda la vida."
        },
        {
            title: "Riego de Aloe Vera",
            type: "Estimulante",
            ingredients: [
                "1 hoja de Aloe Vera fresca (Sábila)",
                "10L Agua"
            ],
            instructions: [
                "Pelar la hoja y extraer el gel transparente (filetear).",
                "Licuar el gel con un poco de agua hasta que haga espuma.",
                "Mezclar con los 10L de agua."
            ],
            application: "Excelente para salud general, ácido salicílico (inmunidad) y saponinas (humectante). Semanal."
        },
        {
            title: "Agua de Coco (Citoquininas)",
            type: "Estimulante",
            ingredients: [
                "Agua de coco joven (natural, sin azúcar)",
                "Agua de riego"
            ],
            instructions: ["Comprar agua de coco liofilizada o fresca."],
            application: "Diluir 15-30ml por litro de agua. Acelera el crecimiento de brotes laterales y reduce espacio inter-nodal."
        },
        {
            title: "Té de Sauce (Ácido Salicílico)",
            type: "Estimulante",
            ingredients: [
                "Ramas jóvenes de sauce llorón (cortezas)",
                "Agua hirviendo"
            ],
            instructions: [
                "Cortar ramas en trozos pequeños.",
                "Poner en frasco y cubrir con agua hirviendo.",
                "Dejar reposar 24h."
            ],
            application: "Hormona de enraizamiento potente y refuerzo inmunológico."
        },
        {
            title: "Vinagre de Arroz Integral (BRV)",
            type: "Estimulante",
            ingredients: ["Vinagre de arroz integral orgánico"],
            instructions: ["Comprar hecho o fermentar arroz."],
            application: "Ayuda a la absorción de calcio. Acidifica el agua. Spray foliar para fortalecer cera de hojas (2ml/L)."
        },
        {
            title: "Agua de Mar Diluida",
            type: "Estimulante",
            ingredients: [
                "Agua de mar recolectada limpia",
                "Agua dulce"
            ],
            instructions: [
                "Recolectar agua lejos de puertos.",
                "Diluir al ratio 1:30 (1 parte agua mar, 30 agua dulce)."
            ],
            application: "Aporte completo de trazas minerales y microelementos. Solo 1 vez al mes."
        },
        {
            title: "Té de Levadura (CO2)",
            type: "Estimulante",
            ingredients: [
                "1 sobre levadura panadero",
                "5L agua tibia",
                "1 taza azúcar"
            ],
            instructions: [
                "Disolver azúcar y levadura en agua.",
                "Dejar fermentar 2 horas hasta que burbujee."
            ],
            application: "Riego radicular rico en vitaminas B y liberador de CO2 en suelo."
        }
    ]
};

export const generateRecipes = async (category: string): Promise<Recipe[]> => {
    // Simular un pequeño delay para sensación de "carga" en la UI (UX)
    await new Promise(resolve => setTimeout(resolve, 400));
    
    // Retornar datos locales garantizados
    return LOCAL_RECIPES[category] || LOCAL_RECIPES['Sustrato'];
};

export const getDailyGrowAdvice = async (phase: string, day: number, light: string, isIndoor: boolean, tentSize: string, potSize: number): Promise<DailyAdvice> => {
    try {
         const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: `Consejo corto para cultivo cannabis. Fase: ${phase}, Día: ${day}.
            Setup: ${isIndoor ? 'Indoor' : 'Outdoor'}, Luz: ${light}, Carpa: ${tentSize}.
            Output JSON.`,
            config: {
                responseMimeType: 'application/json',
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        advice: { type: Type.STRING },
                        transplantAlert: { type: Type.STRING },
                        dimmer: { type: Type.STRING },
                        lightDistance: { type: Type.STRING },
                        wateringRecommendation: { type: Type.STRING }
                    }
                }
            }
        });
        if (response.text) {
             return JSON.parse(response.text) as DailyAdvice;
        }
    } catch(e) { console.error(e); }

    // Fallback
    return {
        advice: "Observa el color de las hojas para detectar carencias tempranas.",
        dimmer: "Adjustar según fase",
        lightDistance: "30-50 cm",
        wateringRecommendation: "Riega solo cuando la maceta esté ligera."
    };
};

export const getTechniques = async (): Promise<Technique[]> => {
    return [
        {
            id: '1',
            title: 'LST (Low Stress Training)',
            difficulty: 'Principiante',
            description: 'Técnica de doblado de ramas para exponer más sitios de floración a la luz sin cortar la planta.',
            tools: ['Cuerda suave', 'Alambre de jardín'],
            steps: ['Doblar el tallo principal suavemente', 'Atar hacia el borde de la maceta', 'Ajustar semanalmente'],
            tips: ['Hacerlo cuando la planta tenga sed (más flexible)', 'No apretar demasiado los nudos'],
            bestFor: 'Autoflorecientes y Fotoperiódicas'
        },
        {
            id: '2',
            title: 'Topping (Poda Apical)',
            difficulty: 'Intermedio',
            description: 'Cortar la punta del tallo principal para dividir la energía en dos colas principales.',
            tools: ['Tijeras desinfectadas'],
            steps: ['Ubicar el 3er o 4to nudo', 'Cortar el tallo principal por encima del nudo', 'Esperar recuperación'],
            tips: ['Solo en periodo vegetativo', 'No hacer en autoflorecientes débiles'],
            bestFor: 'Fotoperiódicas'
        },
        {
            id: '3',
            title: 'SCROG (Screen of Green)',
            difficulty: 'Avanzado',
            description: 'Uso de una malla para crear un dosel uniforme y maximizar la absorción de luz.',
            tools: ['Malla elástica o rígida', 'Bridas'],
            steps: ['Colocar malla a 20-30cm de la maceta', 'Tejer ramas a través de la malla durante el vegetativo', 'Pasar a floración cuando la malla esté 70% llena'],
            tips: ['Requiere poda de bajos (Lollipopping)', 'Mantener la malla tensa'],
            bestFor: 'Indoor con espacio limitado'
        },
        {
            id: '4',
            title: 'Feminización: Plata Coloidal',
            difficulty: 'Avanzado',
            description: 'Proceso para crear semillas feminizadas rociando una planta hembra con plata coloidal para forzar la producción de polen masculino (XX).',
            tools: ['Plata Coloidal 30ppm', 'Pulverizador', 'Guantes'],
            steps: ['Seleccionar una hembra sana', 'Rociar los nudos diariamente 2 semanas antes de floración', 'Continuar rociando hasta que aparezcan sacos de polen', 'Usar el polen para fertilizar otra hembra'],
            tips: ['NO FUMAR la planta rociada (tóxica)', 'Usar plata de buena calidad (30ppm)'],
            bestFor: 'Crear semillas feminizadas propias'
        },
        {
            id: '5',
            title: 'Rodelización',
            difficulty: 'Intermedio',
            description: 'Método natural de feminización dejando madurar una hembra más allá de su punto de cosecha para que genere "platanitos" de estrés.',
            tools: ['Paciencia'],
            steps: ['Dejar que la hembra florezca 2-3 semanas extra', 'Esperar a que aparezcan anteras (bananas)', 'Recoger el poco polen generado', 'Polinizar otra hembra'],
            tips: ['Menos polen que con plata', 'Riesgo de herencia hermafrodita genética'],
            bestFor: 'Cultivo 100% orgánico sin químicos'
        }
    ];
};
