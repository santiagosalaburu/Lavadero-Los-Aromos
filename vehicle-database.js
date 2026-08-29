/* =========================================================
   LAVADERO LOS AROMOS — vehicle-database.js
   =========================================================
   Mapeo de marca + modelo → categoría INTERNA de tamaño, para
   calcular el precio real según el vehículo. El cliente nunca
   ve estas 5 categorías: en la web solo aparece "Auto", "SUV"
   o "Camioneta" (ver INTERNAL_TO_PUBLIC_CATEGORY más abajo).

   Para agregar un modelo nuevo: sumá el texto (en minúsculas,
   como se te ocurra escribirlo) al array de la categoría que
   corresponda. No hace falta reiniciar nada más — se usa apenas
   se guarda el archivo.

   Categorías internas, de más chica a más grande:
     auto_chico    → autos chicos / superminis
     auto_mediano  → autos medianos / sedanes
     suv           → SUVs y crossovers
     camioneta     → pickups medianas
     camioneta_xl  → pickups grandes (tipo F-150, Silverado)
   ========================================================= */

const VEHICLE_MODEL_DATABASE = {
  auto_chico: [
    'fiat palio', 'fiat uno', 'fiat mobi', 'fiat argo', 'fiat punto', 'fiat siena',
    'vw gol', 'volkswagen gol', 'vw up', 'volkswagen up', 'vw fox', 'volkswagen fox',
    'vw polo', 'volkswagen polo', 'vw saveiro', 'volkswagen saveiro',
    'chevrolet corsa', 'chevrolet celta', 'chevrolet agile', 'chevrolet spark',
    'renault sandero', 'renault clio', 'renault twingo', 'renault kwid', 'renault kangoo',
    'peugeot 208', 'peugeot 206', 'peugeot 207', 'peugeot 108',
    'chevrolet onix',
    'ford ka', 'ford fiesta',
    'toyota etios', 'toyota yaris',
    'citroen c3', 'citroën c3',
    'suzuki fun', 'suzuki celerio', 'suzuki swift',
    'nissan march', 'nissan note',
    'hyundai hb20', 'hyundai i10', 'hyundai grand i10',
    'kia picanto', 'kia rio',
  ],

  auto_mediano: [
    'toyota corolla',
    'chevrolet cruze', 'chevrolet astra', 'chevrolet prisma',
    'vw vento', 'volkswagen vento', 'vw virtus', 'volkswagen virtus',
    'vw jetta', 'volkswagen jetta', 'vw bora', 'volkswagen bora',
    'honda civic', 'honda city',
    'peugeot 408', 'peugeot 308',
    'nissan sentra', 'nissan versa',
    'fiat cronos', 'fiat tipo',
    'renault fluence', 'renault logan', 'renault megane',
    'ford focus',
    'citroen c4 lounge', 'citroën c4 lounge', 'citroen c-elysee', 'citroën c-élysée',
    'hyundai elantra',
    'kia cerato',
  ],

  suv: [
    'chevrolet tracker', 'chevrolet trailblazer',
    'vw t-cross', 'volkswagen t-cross', 'vw taos', 'volkswagen taos',
    'vw tiguan', 'volkswagen tiguan', 'vw nivus', 'volkswagen nivus',
    'nissan kicks', 'nissan x-trail', 'nissan xtrail',
    'toyota rav4', 'toyota rav-4', 'toyota corolla cross',
    'jeep renegade', 'jeep compass', 'jeep cherokee',
    'peugeot 2008', 'peugeot 3008',
    'ford ecosport', 'ford territory', 'ford kuga',
    'honda hr-v', 'honda hrv',
    'fiat pulse',
    'citroen c4 cactus', 'citroën c4 cactus',
    'hyundai creta', 'hyundai tucson',
    'kia sportage',
    'renault duster', 'renault captur',
    'mitsubishi outlander', 'mitsubishi asx',
    'chery tiggo',
    'suzuki vitara', 'suzuki grand vitara',
  ],

  camioneta: [
    'toyota hilux', 'toyota sw4',
    'ford ranger', 'ford maverick',
    'chevrolet s10', 'chevrolet colorado',
    'vw amarok', 'volkswagen amarok',
    'nissan frontier',
    'fiat toro',
    'renault duster oroch', 'renault alaskan',
    'mitsubishi l200', 'mitsubishi triton',
    'jeep gladiator',
    'ram 700',
  ],

  camioneta_xl: [
    'ford f-150', 'ford f150', 'ford f-150 raptor', 'ford f150 raptor', 'raptor',
    'chevrolet silverado', 'chevrolet silverado 2500',
    'toyota tundra',
    'dodge ram', 'ram 1500', 'ram 2500', 'ram 3500',
    'gmc sierra',
  ],
};

/* Lo único que el cliente ve en la web — nunca las 5 de arriba. */
const INTERNAL_TO_PUBLIC_CATEGORY = {
  auto_chico: 'Auto',
  auto_mediano: 'Auto',
  suv: 'SUV',
  camioneta: 'Camioneta',
  camioneta_xl: 'Camioneta',
};

/* Categoría interna que se usa por defecto cuando el cliente elige la
   categoría a mano (Auto / SUV / Camioneta) en vez de escribir el modelo
   — no hay forma de saber si es la versión chica o grande, así que se
   usa la intermedia de ese grupo. */
const MANUAL_CATEGORY_DEFAULT = {
  Auto: 'auto_mediano',
  SUV: 'suv',
  Camioneta: 'camioneta',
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
  // "corolla cross" (suv) se detecte antes que "corolla" (auto_mediano) y
  // no quede mal clasificado.
  flat.sort((a, b) => b.pattern.length - a.pattern.length);
  return flat;
}

const VEHICLE_MODEL_INDEX = buildFlatModelIndex(VEHICLE_MODEL_DATABASE);

/**
 * Clasifica el texto libre que escribe el cliente en una de las 5
 * categorías internas de tamaño.
 * - Sin distinguir mayúsculas/minúsculas ni espacios de más.
 * - Si no reconoce el modelo, devuelve "auto_mediano" por defecto y lo
 *   deja registrado en consola para poder agregarlo después.
 * - Con texto vacío, no clasifica nada (category: null) — todavía no
 *   hay nada que evaluar.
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
    `[Lavadero] Modelo no reconocido: "${text}" — se usó "auto_mediano" por defecto. ` +
    'Agregalo en vehicle-database.js (VEHICLE_MODEL_DATABASE) para que se calcule bien la próxima vez.'
  );
  return { category: 'auto_mediano', matched: false };
}

window.classifyVehicleSize = classifyVehicleSize;
window.INTERNAL_TO_PUBLIC_CATEGORY = INTERNAL_TO_PUBLIC_CATEGORY;
window.MANUAL_CATEGORY_DEFAULT = MANUAL_CATEGORY_DEFAULT;
window.normalizeVehicleText = normalizeVehicleText;
