/* =========================================================
   LAVADERO LOS AROMOS — vehicle-database.js
   =========================================================
   Mapeo de marca + modelo → categoría INTERNA de tamaño, para
   calcular el precio real según el vehículo. El cliente nunca
   ve estas 7 categorías tal cual: en la web solo aparece
   "Auto", "SUV", "Camioneta", "Utilitario" o "Furgón" — la
   diferencia entre "camioneta" y "camioneta_grande" es interna,
   solo para el precio (ver INTERNAL_TO_PUBLIC_CATEGORY).

   Para agregar un modelo nuevo: sumá el texto (en minúsculas,
   como se te ocurra escribirlo) al array de la categoría que
   corresponda. No hace falta reiniciar nada más — se usa apenas
   se guarda el archivo.

   Categorías internas:
     auto              → autos chicos (Gol, Corsa, Ka, Clio, Up, Mobi...)
     auto_mediano      → autos medianos y sedanes (Yaris, Onix, Corolla,
                          Cruze, Nivus...) — al cliente se le muestra
                          igual que "Auto"
     camioneta         → incluye SW4 y Pajero
     suv               → SUVs y crossovers
     camioneta         → pickups medianas (Hilux, Ranger, Amarok...)
     camioneta_grande  → pickups grandes tipo pickup americana
                          (F-150, Silverado, RAM...) — al cliente
                          se le muestra igual que "camioneta"
     utilitario        → utilitarios chicos/medianos (Kangoo, Partner...)
     furgon             → furgones grandes (Sprinter, Master, Ducato...)
   ========================================================= */

const VEHICLE_MODEL_DATABASE = {
  /* =======================================================
     AUTO — autos chicos, medianos, sedanes y hatchbacks
     ======================================================= */
  auto: [
    // Toyota
    'toyota etios', 'toyota prius',     'toyota starlet',
    'toyota tercel', 'toyota corona',

    // Volkswagen
    'vw gol', 'volkswagen gol', 'vw gol trend', 'volkswagen gol trend',
    'vw up', 'volkswagen up', 'vw up!', 'volkswagen up!',
    'vw polo', 'volkswagen polo',         'vw golf', 'volkswagen golf', 'vw fox', 'volkswagen fox',
    'vw voyage', 'volkswagen voyage',     'vw suran', 'volkswagen suran', 'vw gacel', 'volkswagen gacel',
    'vw senda', 'volkswagen senda',     'vw saveiro', 'volkswagen saveiro', // versión cabina simple sin caja -> se prioriza como auto salvo que se aclare pickup

    // Fiat
    'fiat argo', 'fiat mobi', 'fiat uno', 'fiat palio',
    'fiat siena', 'fiat grand siena', 'fiat punto', 'fiat tipo', 'fiat linea',
    'fiat 500', 'fiat duna', 'fiat spazio', 'fiat regata', 'fiat premio',
    'fiat oggi', 'fiat elba', 'fiat 147', 'fiat 128', 'fiat 600', 'fiat 133',

    // Chevrolet
    'chevrolet classic', 'chevrolet corsa',
    'chevrolet corsa classic', 'chevrolet agile', 'chevrolet aveo',
    'chevrolet sonic', 'chevrolet astra', 'chevrolet vectra', 'chevrolet malibu',
    'chevrolet spark', 'chevrolet celta', 'chevrolet meriva', 'chevrolet zafira',
    'chevrolet chevy', 'chevrolet monza', 'chevrolet corsa wind', 'chevrolet corsa evolution',

    // Ford
    'ford fiesta', 'ford ka', 'ford escort',
    'ford orion', 'ford fiesta kd', 'ford fiesta max',     'ford falcon', 'ford taunus', 'ford sierra', 'ford verona',

    // Renault
    'renault clio', 'renault clio mio', 'renault logan',     'renault symbol', 'renault laguna',
    'renault twingo', 'renault kwid', 'renault 19', 'renault r19', 'renault 9',
    'renault r9', 'renault 11', 'renault r11', 'renault 12', 'renault r12',
    'renault 18', 'renault r18', 'renault 21', 'renault express',
    'renault scenic', 
    // Peugeot
    'peugeot 208', 'peugeot 207', 'peugeot 206', 'peugeot 307',     'peugeot 407', 'peugeot 405', 'peugeot 504', 'peugeot 106',
    'peugeot 306', 'peugeot 406', 'peugeot 301', 'peugeot 205',

    // Citroën
    'citroen c3', 'citroën c3', 'citroen c3 picasso', 'citroën c3 picasso',
    'citroen c4', 'citroën c4',     'citroen c-elysee', 'citroën c-élysée', 'citroen xsara', 'citroën xsara',
    'citroen xsara picasso', 'citroën xsara picasso', 'citroen c15', 'citroën c15',

    // Honda
    'honda fit', 'honda city', 
    // Nissan
    'nissan versa', 'nissan tiida', 'nissan march', 'nissan leaf',
    'nissan sunny', 'nissan almera',

    // Otros
    'suzuki fun', 'suzuki celerio', 'suzuki swift', 'suzuki baleno', 'suzuki alto',
    'hyundai hb20', 'hyundai i10', 'hyundai grand i10', 'hyundai accent',     'kia picanto', 'kia rio', 'kia soul',
    'daewoo lanos', 'daewoo nexia', 'daewoo racer', 'daewoo cielo',
    'seat toledo', 'seat ibiza', 'seat cordoba',
    'chery qq', 'chery arauca', 'chery fulwin',

    // Modelos sueltos (sin marca) — lo bastante distintivos como para
    // reconocerse solos, para cuando el cliente escribe solo el modelo.
    'fiesta',     'etios', 'clio', 'logan', 'voyage',
    'astra', 'celta', 'agile', 'palio',
    'siena', 'punto', 'argo', 'mobi', 'suran', 'fox', 'up!',
    'gol', 'gol trend', 'corsa', 'corsa classic', 'ka', 'etios',
  ],

  /* =======================================================
     AUTO MEDIANO — sedanes y hatchbacks medianos (al cliente
     se le muestra igual que "Auto", solo cambia el precio)
     ======================================================= */
  auto_mediano: [
    'toyota corolla', 'toyota corolla xei', 'toyota corolla seg', 'toyota corolla gli',
    'toyota yaris', 'toyota camry',
    'renault sandero', 'renault stepway', 'renault fluence', 'renault megane',
    'chevrolet onix', 'chevrolet prisma', 'chevrolet cruze',
    'vw vento', 'volkswagen vento', 'vw virtus', 'volkswagen virtus',
    'vw jetta', 'volkswagen jetta', 'vw passat', 'volkswagen passat',
    'vw bora', 'volkswagen bora', 'vw nivus', 'volkswagen nivus',
    'ford focus', 'ford focus sedan', 'ford focus hatchback', 'ford mondeo',
    'honda civic', 'honda accord', 'nissan sentra', 'hyundai elantra', 'kia cerato',
    'peugeot 308', 'peugeot 408', 'peugeot 508',
    'citroen c4 lounge', 'citroën c4 lounge', 'fiat cronos',

    // Modelos sueltos (sin marca)
    'corolla', 'yaris', 'sandero', 'stepway', 'onix', 'prisma', 'cruze', 'vento',
    'virtus', 'bora', 'civic', 'fluence', 'cronos', 'nivus', 'sentra', 'jetta',
  ],

  /* =======================================================
     SUV — suvs y crossovers
     ======================================================= */
  suv: [
    // Toyota
    'toyota corolla cross', 'toyota rav4', 'toyota rav-4',
    'toyota c-hr', 'toyota chr', 'toyota highlander', 'toyota fortuner',

    // Volkswagen
    'vw t-cross', 'volkswagen t-cross', 'vw tcross', 'volkswagen tcross',
    'vw taos', 'volkswagen taos',
    'vw tiguan', 'volkswagen tiguan', 'vw touareg', 'volkswagen touareg',

    // Ford
    'ford ecosport', 'ford kuga', 'ford territory', 'ford bronco sport',
    'ford bronco', 'ford explorer', 'ford edge',

    // Chevrolet
    'chevrolet tracker', 'chevrolet equinox', 'chevrolet trailblazer', 'chevrolet captiva',

    // Renault
    'renault duster', 'renault duster oroch', 'renault captur', 'renault koleos',
    'renault arkana', 'renault austral',

    // Peugeot
    'peugeot 2008', 'peugeot 3008', 'peugeot 5008',

    // Citroën
    'citroen c4 cactus', 'citroën c4 cactus', 'citroen c5 aircross', 'citroën c5 aircross',
    'citroen c3 aircross', 'citroën c3 aircross',

    // Jeep
    'jeep renegade', 'jeep compass', 'jeep commander', 'jeep cherokee',
    'jeep grand cherokee', 'jeep wrangler', 'jeep patriot',

    // Nissan
    'nissan kicks', 'nissan x-trail', 'nissan xtrail', 'nissan murano',
    'nissan pathfinder', 'nissan juke', 'nissan qashqai',

    // Honda
    'honda hr-v', 'honda hrv', 'honda cr-v', 'honda crv', 'honda zr-v', 'honda zrv',
    'honda pilot', 'honda wr-v', 'honda wrv',

    // Kia
    'kia sportage', 'kia sorento', 'kia seltos', 'kia carnival',

    // Hyundai
    'hyundai creta', 'hyundai tucson', 'hyundai santa fe', 'hyundai kona',

    // Fiat
    'fiat pulse',

    // Mitsubishi
    'mitsubishi asx', 'mitsubishi outlander', 'mitsubishi eclipse cross',

    // Chery
    'chery tiggo', 'chery tiggo 2', 'chery tiggo 3', 'chery tiggo 5', 'chery tiggo 7', 'chery tiggo 8',

    // Suzuki
    'suzuki vitara', 'suzuki grand vitara', 'suzuki jimny', 's-cross', 'suzuki s-cross',

    // Alemanas / premium
    'mercedes benz gla', 'mercedes-benz gla', 'mercedes benz glb', 'mercedes-benz glb',
    'mercedes benz glc', 'mercedes-benz glc', 'mercedes benz gle', 'mercedes-benz gle',
    'mercedes benz gls', 'mercedes-benz gls',
    'bmw x1', 'bmw x2', 'bmw x3', 'bmw x4', 'bmw x5', 'bmw x6', 'bmw x7',
    'audi q2', 'audi q3', 'audi q5', 'audi q7', 'audi q8',
    'land rover discovery', 'land rover defender', 'range rover', 'range rover evoque',
    'range rover sport', 'volvo xc40', 'volvo xc60', 'volvo xc90',

    // Otros
    'ds7 crossback', 'haval h6', 'byd song',

    // Modelos sueltos (sin marca)
    'ecosport', 'duster', 'renegade', 'compass', 'kicks', 'tracker',
    'tucson', 'creta', 'sportage', 'captur', 'kuga', 'territory',
    'x-trail', 'xtrail', 'murano', 'pathfinder', 'juke', 'qashqai',
    'zr-v', 'zrv', 'wr-v', 'wrv', 'seltos', 'sorento', 'kona', 'pulse',
    'outlander', 'tiggo', 'jimny', 'fortuner', 'rav4', 'rav-4',
    'c-hr', 'chr', 'taos', 't-cross', 'tcross', 'corolla cross',
  ],

  /* =======================================================
     CAMIONETA — pickups medianas
     ======================================================= */
  camioneta: [
    'toyota hilux', 'toyota sw4', 'toyota hilux sw4',
    'mitsubishi pajero', 'mitsubishi pajero sport', 'mitsubishi montero',
    'ford ranger', 'ford maverick',
    'volkswagen amarok', 'vw amarok',
    'chevrolet s10', 'chevrolet montana',
    'nissan frontier', 'nissan np300',
    'renault alaskan',
    'fiat toro', 'fiat strada',
    'ram rampage', 'ram 700', 'ram 1000',
    'mitsubishi l200', 'mitsubishi triton',
    'jeep gladiator',
    'peugeot landtrek', 'peugeot hoggar',
    'great wall wingle', 'great wall poer',
    'jac t60', 'jac t8',
    'ssangyong musso', 'ssangyong actyon sports',
    'mazda bt-50', 'mazda bt50',
    'isuzu d-max', 'isuzu dmax',

    // Modelos sueltos (sin marca)
    'hilux', 'sw4', 'pajero', 'pajero sport', 'montero', 'ranger', 'amarok', 'frontier', 'alaskan', 'toro', 'strada',
    'montana', 'l200', 'triton', 'landtrek', 'np300', 'gladiator', 's10',
    'd-max', 'dmax', 'bt-50', 'bt50', 'musso',
  ],

  /* =======================================================
     CAMIONETA GRANDE — pickups grandes (al cliente se le
     muestra igual que "camioneta", solo cambia el precio)
     ======================================================= */
  camioneta_grande: [
    'ford f-150', 'ford f150', 'ford f-150 raptor', 'ford f150 raptor',
    'ford f-150 lightning', 'ford f150 lightning', 'raptor',
    'ford f-250', 'ford f250', 'ford f-350', 'ford f350',
    'ram 1500', 'ram 2500', 'ram 3500', 'dodge ram',
    'chevrolet silverado', 'chevrolet silverado 2500', 'chevrolet silverado 1500',
    'gmc sierra', 'toyota tundra', 'toyota tacoma',
    'nissan titan', 'jeep gladiator rubicon',

    // Modelos sueltos (sin marca)
    'silverado', 'tundra', 'sierra', 'tacoma', 'titan', 'f-150', 'f150',
    'f-250', 'f250', 'f-350', 'f350',
  ],

  /* =======================================================
     UTILITARIO — utilitarios chicos y medianos
     ======================================================= */
  utilitario: [
    'renault kangoo', 'renault kangoo express',
    'peugeot partner', 'peugeot partner patagonica', 'peugeot partner patagónica',
    'citroen berlingo', 'citroën berlingo',
    'fiat fiorino', 'fiat qubo', 'fiat doblo', 'fiat doblò',
    'volkswagen caddy', 'vw caddy',
    'chevrolet combo',
    'nissan nv200',
    'peugeot rifter', 'citroen berlingo furgon', 'citroën berlingo furgón',

    // Modelos sueltos (sin marca)
    'kangoo', 'partner', 'berlingo', 'fiorino', 'qubo', 'caddy', 'rifter',
  ],

  /* =======================================================
     FURGÓN — furgones grandes
     ======================================================= */
  furgon: [
    'mercedes benz sprinter', 'mercedes-benz sprinter', 'sprinter',
    'renault master',
    'fiat ducato',
    'peugeot boxer',
    'citroen jumper', 'citroën jumper',
    'iveco daily',
    'volkswagen crafter', 'vw crafter',
    'ford transit',
    'mercedes benz vito', 'mercedes-benz vito',
    'hyundai h350', 'jac serie v',
    'renault trafic', 'peugeot expert', 'citroen jumpy', 'citroën jumpy',
    'fiat scudo',

    // Modelos sueltos (sin marca) — "master", "boxer", "daily", "transit",
    // "jumper" y "vito" quedan solo con la marca a propósito: son palabras
    // comunes del idioma y podrían dispararse en falso con otro texto.
    'ducato', 'crafter',
  ],
};

/* Lo único que el cliente ve en la web — nunca "Camioneta grande". */
const INTERNAL_TO_PUBLIC_CATEGORY = {
  auto: 'Auto',
  auto_mediano: 'Auto',
  suv: 'SUV',
  camioneta: 'Camioneta',
  camioneta_grande: 'Camioneta',
  utilitario: 'Utilitario',
  furgon: 'Furgón',
};

/* Categoría interna que se usa por defecto cuando el cliente elige la
   categoría a mano en vez de escribir el modelo. Solo "Camioneta" tiene
   dos variantes internas posibles (camioneta / camioneta_grande) — como
   no hay forma de saber cuál sin el modelo, se usa la más chica/común. */
const MANUAL_CATEGORY_DEFAULT = {
  Auto: 'auto',
  SUV: 'suv',
  Camioneta: 'camioneta',
  Utilitario: 'utilitario',
  Furgón: 'furgon',
};

const ACCENT_MAP = { á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u', ü: 'u', ñ: 'n' };

function normalizeVehicleText(text) {
  return (text || '')
    .toLowerCase()
    .replace(/[áéíóúüñ]/g, (ch) => ACCENT_MAP[ch])
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/* Convierte un patrón ("f-150 raptor") en una expresión regular que:
   - matchea "f-150", "f150" o "f 150" indistintamente (espacios/guiones
     son intercambiables entre las palabras del patrón), y
   - exige límites de palabra, para que patrones cortos ("up", "ka") no
     disparen en falso dentro de otra palabra ("grupo", "kamikaze"). */
function buildModelRegex(pattern) {
  const escaped = pattern
    .split(/[\s-]+/)
    .filter(Boolean)
    .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('[\\s-]+');
  return new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, 'i');
}

function buildFlatModelIndex(db) {
  const flat = [];
  Object.keys(db).forEach((category) => {
    db[category].forEach((model) => {
      const normalized = normalizeVehicleText(model);
      flat.push({ pattern: normalized, category, regex: buildModelRegex(normalized) });
    });
  });
  // Los patrones más largos (más específicos) se evalúan primero, para que
  // "corolla cross" (suv) se detecte antes que "corolla" (auto), o
  // "f-150 raptor" antes que un eventual patrón corto que lo contenga.
  flat.sort((a, b) => b.pattern.length - a.pattern.length);
  return flat;
}

const VEHICLE_MODEL_INDEX = buildFlatModelIndex(VEHICLE_MODEL_DATABASE);

/**
 * Clasifica el texto libre que escribe el cliente en una de las 6
 * categorías internas de tamaño.
 * - Sin distinguir mayúsculas/minúsculas ni espacios de más.
 * - Si no reconoce el modelo con confianza, NO inventa una categoría:
 *   devuelve category:null (la web cae a la selección manual) y deja
 *   el aviso en consola para poder agregar el modelo después.
 * - Con texto vacío, tampoco clasifica nada.
 */
function classifyVehicleSize(text) {
  const norm = normalizeVehicleText(text);
  if (!norm) return { category: null, matched: false };

  const padded = ` ${norm} `;
  for (const entry of VEHICLE_MODEL_INDEX) {
    if (entry.regex.test(padded)) {
      return { category: entry.category, matched: true };
    }
  }

  console.log(
    `[Lavadero] Modelo no reconocido: "${text}" — no se pudo clasificar con confianza, ` +
    'se le pide al cliente que elija la categoría a mano. ' +
    'Agregalo en vehicle-database.js (VEHICLE_MODEL_DATABASE) para que se calcule bien la próxima vez.'
  );
  return { category: null, matched: false };
}

window.classifyVehicleSize = classifyVehicleSize;
window.INTERNAL_TO_PUBLIC_CATEGORY = INTERNAL_TO_PUBLIC_CATEGORY;
window.MANUAL_CATEGORY_DEFAULT = MANUAL_CATEGORY_DEFAULT;
window.normalizeVehicleText = normalizeVehicleText;
