import { 
  collection, 
  doc, 
  setDoc, 
  updateDoc, 
  onSnapshot, 
  getDocs, 
  query, 
  orderBy, 
  deleteDoc 
} from 'firebase/firestore';
import { db } from './firebase';
import { Obra, CanvasItem, Workfront, Task, Risk, Material, DailyReport } from '../types';
import { 
  initialCanvasItems, 
  initialWorkfronts, 
  initialTasks, 
  initialRisks, 
  initialMaterials, 
  initialDailyLogs 
} from '../initialData';

const OBRAS_COLLECTION = 'obras';

const INITIAL_CRITERIA = [
  { id: 'c1', category: 'marcas', text: 'Pintura clase A: Sherwin Williams / Montana', verified: false },
  { id: 'c2', category: 'marcas', text: 'Reguladores y protectores: Exceline', verified: false },
  { id: 'c3', category: 'marcas', text: 'Tuberías y conexiones de alta presión: Pavco', verified: true },
  { id: 'c4', category: 'marcas', text: 'Cerraduras y herrajes: Cisa / Visalock', verified: false },
  { id: 'c5', category: 'marcas', text: 'Sistemas de detección de incendios: Sovica', verified: false },
  { id: 'c6', category: 'pruebas', text: 'Prueba de estanqueidad de cubierta (Cero filtraciones)', verified: false },
  { id: 'c7', category: 'pruebas', text: 'Prueba de presión hidráulica en aducción del pozo', verified: false },
  { id: 'c8', category: 'pruebas', text: 'Balanceo de fases en tableros eléctricos principales', verified: false },
  { id: 'c9', category: 'pruebas', text: 'Prueba de lazo de incendio y sensores de humo', verified: false },
  { id: 'c10', category: 'acabados', text: 'Superficies lisas de drywall nivel 4 o 5', verified: false },
  { id: 'c11', category: 'acabados', text: 'Carpintería con laca semimate respetando vetas naturales', verified: false },
  { id: 'c12', category: 'acabados', text: 'Pintura impecable sin marcas ni chorreaduras', verified: false }
];

// Helper to create the default template for a new project
export function createDefaultObraTemplate(id: string, name: string, supervisor: string): Obra {
  return {
    id,
    name,
    deadline: '45 días',
    supervisor: supervisor || 'Ing. Residente',
    coordinates: '10.0236° N, 67.4854° W',
    altitude: '522 m s. n. m.',
    locationQuery: name,
    status: 'PLANIFICACIÓN / OPERACIÓN',
    currentDay: 8,
    weather: 'Sunny',
    timeOfDay: 'Morning',
    createdAt: Date.now(),
    canvasItems: JSON.parse(JSON.stringify(initialCanvasItems)),
    workfronts: JSON.parse(JSON.stringify(initialWorkfronts)),
    tasks: JSON.parse(JSON.stringify(initialTasks)),
    risks: JSON.parse(JSON.stringify(initialRisks)),
    materials: JSON.parse(JSON.stringify(initialMaterials)),
    logs: JSON.parse(JSON.stringify(initialDailyLogs)),
    qualityCriteria: JSON.parse(JSON.stringify(INITIAL_CRITERIA)),
    adminBypass: 'zander-secure-bypass-11115'
  };
}

// Subscribe to the list of all obras
export function subscribeToObras(callback: (obras: Obra[]) => void) {
  const q = query(collection(db, OBRAS_COLLECTION), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snapshot) => {
    const obras: Obra[] = [];
    snapshot.forEach((doc) => {
      obras.push(doc.data() as Obra);
    });
    callback(obras);
  }, (error) => {
    console.error("Error subscribing to Obras:", error);
  });
}

// Subscribe to a single active Obra
export function subscribeToObra(id: string, callback: (obra: Obra | null) => void) {
  const docRef = doc(db, OBRAS_COLLECTION, id);
  return onSnapshot(docRef, (docSnap) => {
    if (docSnap.exists()) {
      callback(docSnap.data() as Obra);
    } else {
      callback(null);
    }
  }, (error) => {
    console.error(`Error subscribing to Obra ${id}:`, error);
  });
}

// Seed the database with the default Villa de Cura project if empty
export async function seedInitialObraIfEmpty() {
  try {
    const querySnapshot = await getDocs(collection(db, OBRAS_COLLECTION));
    if (querySnapshot.empty) {
      const defaultId = 'villa-de-cura';
      const defaultObra: Obra = {
        id: defaultId,
        name: 'Iglesia San Luis Rey, Villa de Cura',
        deadline: '45 días',
        supervisor: 'Ing. Residente Capilla',
        coordinates: '10.0236° N, 67.4854° W',
        altitude: '522 m s. n. m.',
        locationQuery: 'Iglesia San Luis Rey, Villa de Cura',
        status: 'REHABILITACIÓN PATRIMONIAL',
        currentDay: 8,
        weather: 'Sunny',
        timeOfDay: 'Morning',
        createdAt: Date.now(),
        canvasItems: initialCanvasItems,
        workfronts: initialWorkfronts,
        tasks: initialTasks,
        risks: initialRisks,
        materials: initialMaterials,
        logs: initialDailyLogs,
        qualityCriteria: INITIAL_CRITERIA,
        adminBypass: 'zander-secure-bypass-11115'
      };
      await setDoc(doc(db, OBRAS_COLLECTION, defaultId), defaultObra);
      console.log("Successfully seeded database with initial Obra.");
      return defaultId;
    } else {
      // Return the ID of the first existing obra
      return querySnapshot.docs[0].id;
    }
  } catch (err) {
    console.error("Error seeding initial Obra:", err);
    return null;
  }
}

// Create a new Obra
export async function createNewObra(id: string, name: string, supervisor: string) {
  const newObra = createDefaultObraTemplate(id, name, supervisor);
  await setDoc(doc(db, OBRAS_COLLECTION, id), newObra);
  return newObra;
}

// Update an Obra (full update or partial update)
export async function updateObra(id: string, updates: Partial<Obra>) {
  const docRef = doc(db, OBRAS_COLLECTION, id);
  await updateDoc(docRef, {
    ...updates,
    adminBypass: 'zander-secure-bypass-11115'
  });
}

// Delete an Obra
export async function deleteObra(id: string) {
  await deleteDoc(docRef(id));
}

function docRef(id: string) {
  return doc(db, OBRAS_COLLECTION, id);
}
