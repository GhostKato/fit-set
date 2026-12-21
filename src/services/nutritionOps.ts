import {
  collection,
  getDocs,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  writeBatch,
} from "firebase/firestore";
import { db, auth } from "../firebase";
import type {
  NutritionItem,
  NewNutritionItem,
  MealSchedule,
  DailyMealSelection,
} from "../types/nutrition";
import { getDefaultNutritionItems } from "../data/defaultNutrition";
import type { LanguageCode } from "../context/LanguageContext";

const COLLECTION_NAME = "nutrition";
const DAILY_COLLECTION = "dailyNutrition";
const SCHEDULE_COLLECTION = "nutritionSchedule";

export const DEFAULT_MEAL_SCHEDULE: MealSchedule = {
  breakfast: "8.00 – 9.00",
  lunch: "13.00 – 14.00",
  dinner: "18.00 – 19.00",
};

export const EMPTY_DAILY_SELECTION: DailyMealSelection = {
  breakfast: [],
  lunch: [],
  dinner: [],
};

const getLocalToday = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const getTodayDocId = (userId: string) => {
  const today = getLocalToday();
  return `${userId}_${today}`;
};

export const getNutritionFromDb = async (): Promise<NutritionItem[]> => {
  const user = auth.currentUser;
  if (!user) throw new Error("Пользователь не авторизован");

  const q = query(
    collection(db, COLLECTION_NAME),
    where("userId", "==", user.uid),
  );
  const snapshot = await getDocs(q);

  return snapshot.docs.map((docSnap) => ({
    id: docSnap.id,
    ...(docSnap.data() as Omit<NutritionItem, "id">),
  }));
};

export const addNutritionToDb = async (
  newItem: NewNutritionItem,
): Promise<NutritionItem> => {
  const user = auth.currentUser;
  if (!user) throw new Error("Пользователь не авторизован");

  const itemWithUser = {
    ...newItem,
    userId: user.uid,
  };

  const docRef = await addDoc(collection(db, COLLECTION_NAME), itemWithUser);
  return {
    id: docRef.id,
    ...itemWithUser,
  };
};

export const updateNutritionInDb = async (
  id: string,
  fields: Partial<NewNutritionItem>,
): Promise<void> => {
  const docRef = doc(db, COLLECTION_NAME, id);
  await updateDoc(docRef, fields);
};

export const deleteNutritionFromDb = async (id: string): Promise<void> => {
  await deleteDoc(doc(db, COLLECTION_NAME, id));
};

export const deleteAllUserNutrition = async (): Promise<void> => {
  const user = auth.currentUser;
  if (!user) throw new Error("Пользователь не авторизован");

  const q = query(
    collection(db, COLLECTION_NAME),
    where("userId", "==", user.uid),
  );
  const snapshot = await getDocs(q);

  const batch = writeBatch(db);
  snapshot.docs.forEach((docSnap) => {
    batch.delete(docSnap.ref);
  });

  const today = getLocalToday();
  const dailyDocRef = doc(db, DAILY_COLLECTION, getTodayDocId(user.uid));
  batch.set(dailyDocRef, {
    userId: user.uid,
    date: today,
    selection: EMPTY_DAILY_SELECTION,
  });

  await batch.commit();
};

export const seedDefaultNutritionToDb = async (
  lang: LanguageCode = "ua",
): Promise<NutritionItem[]> => {
  const user = auth.currentUser;
  if (!user) throw new Error("Пользователь не авторизован");

  const batch = writeBatch(db);
  const createdItems: NutritionItem[] = [];

  getDefaultNutritionItems(lang).forEach((item) => {
    const docRef = doc(collection(db, COLLECTION_NAME));
    const fullItem = { ...item, userId: user.uid };
    batch.set(docRef, fullItem);
    createdItems.push({ id: docRef.id, ...fullItem });
  });

  await batch.commit();
  return createdItems;
};

export const getTodaySelectionFromDb =
  async (): Promise<DailyMealSelection> => {
    const user = auth.currentUser;
    if (!user) throw new Error("Пользователь не авторизован");

    const docRef = doc(db, DAILY_COLLECTION, getTodayDocId(user.uid));
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      const data = docSnap.data() as { selection?: DailyMealSelection };
      return {
        ...EMPTY_DAILY_SELECTION,
        ...(data.selection ?? {}),
      };
    }
    return EMPTY_DAILY_SELECTION;
  };

export const saveTodaySelectionToDb = async (
  selection: DailyMealSelection,
): Promise<DailyMealSelection> => {
  const user = auth.currentUser;
  if (!user) throw new Error("Пользователь не авторизован");

  const today = getLocalToday();
  const docRef = doc(db, DAILY_COLLECTION, getTodayDocId(user.uid));
  await setDoc(docRef, {
    userId: user.uid,
    date: today,
    selection,
  });

  return selection;
};

export const getMealScheduleFromDb = async (): Promise<MealSchedule> => {
  const user = auth.currentUser;
  if (!user) throw new Error("Пользователь не авторизован");

  const docRef = doc(db, SCHEDULE_COLLECTION, user.uid);
  const docSnap = await getDoc(docRef);

  if (docSnap.exists()) {
    const data = docSnap.data() as { schedule?: MealSchedule };
    return { ...DEFAULT_MEAL_SCHEDULE, ...(data.schedule ?? {}) };
  }
  return DEFAULT_MEAL_SCHEDULE;
};

export const saveMealScheduleToDb = async (
  schedule: MealSchedule,
): Promise<MealSchedule> => {
  const user = auth.currentUser;
  if (!user) throw new Error("Пользователь не авторизован");

  const docRef = doc(db, SCHEDULE_COLLECTION, user.uid);
  await setDoc(docRef, {
    userId: user.uid,
    schedule,
  });

  return schedule;
};
