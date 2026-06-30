import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  arrayUnion,
  Timestamp,
  QuerySnapshot,
  DocumentData,
} from 'firebase/firestore';
import { db } from './firebase';

export interface ShoppingItem {
  name: string;
  bought: boolean;
  addedBy: string;
}

export interface ShoppingList {
  id: string;
  items: ShoppingItem[];
  createdBy: string;
  createdAt: Date;
  completed: boolean;
  completedBy: string | null;
  completedAt: Date | null;
}

const LISTS_COLLECTION = 'shoppingLists';
const ITEMS_COLLECTION = 'savedItems';

export function subscribeShoppingLists(callback: (lists: ShoppingList[]) => void) {
  const q = query(collection(db, LISTS_COLLECTION), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snapshot: QuerySnapshot<DocumentData>) => {
    const lists: ShoppingList[] = snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        items: data.items || [],
        createdBy: data.createdBy || '',
        createdAt: data.createdAt?.toDate() || new Date(),
        completed: data.completed || false,
        completedBy: data.completedBy || null,
        completedAt: data.completedAt?.toDate() || null,
      };
    });
    callback(lists);
  });
}

export async function createShoppingList(createdBy: string, items: ShoppingItem[]): Promise<string> {
  const docRef = await addDoc(collection(db, LISTS_COLLECTION), {
    items,
    createdBy,
    createdAt: Timestamp.now(),
    completed: false,
    completedBy: null,
    completedAt: null,
  });
  return docRef.id;
}

export async function addItemToList(listId: string, item: ShoppingItem): Promise<void> {
  const docRef = doc(db, LISTS_COLLECTION, listId);
  await updateDoc(docRef, {
    items: arrayUnion(item),
  });
}

export async function updateListItems(listId: string, items: ShoppingItem[]): Promise<void> {
  const docRef = doc(db, LISTS_COLLECTION, listId);
  await updateDoc(docRef, { items });
}

export async function completeShoppingList(listId: string, completedBy: string): Promise<void> {
  const docRef = doc(db, LISTS_COLLECTION, listId);
  await updateDoc(docRef, {
    completed: true,
    completedBy,
    completedAt: Timestamp.now(),
  });
}

export async function deleteShoppingList(listId: string): Promise<void> {
  await deleteDoc(doc(db, LISTS_COLLECTION, listId));
}

// Saved items for autocomplete
export function subscribeSavedItems(callback: (items: string[]) => void) {
  return onSnapshot(collection(db, ITEMS_COLLECTION), (snapshot) => {
    const items = snapshot.docs.map((doc) => doc.data().name as string);
    callback(items.sort());
  });
}

export async function saveItemName(name: string): Promise<void> {
  // Check if already exists by querying — for simplicity, just add
  await addDoc(collection(db, ITEMS_COLLECTION), { name: name.toLowerCase().trim() });
}
