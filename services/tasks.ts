import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  onSnapshot,
  query,
  orderBy,
  Timestamp,
  QuerySnapshot,
  DocumentData,
} from 'firebase/firestore';
import { db } from './firebase';

export interface Task {
  id: string;
  name: string;
  description: string;
  frequencyDays: number;
  frequencyLabel: string;
  lastDone: Date | null;
  nextDue: Date | null;
  assignedTo: string | null; // email or null for "anyone"
  completedBy: string | null;
  reminderDaysBefore: number; // 0 = on day, 1 = 1 day before, etc.
  createdBy: string;
  createdAt: Date;
}

const TASKS_COLLECTION = 'tasks';

export function subscribeTasks(callback: (tasks: Task[]) => void) {
  const q = query(collection(db, TASKS_COLLECTION), orderBy('nextDue', 'asc'));
  return onSnapshot(q, (snapshot: QuerySnapshot<DocumentData>) => {
    const tasks: Task[] = snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        name: data.name,
        description: data.description || '',
        frequencyDays: data.frequencyDays,
        frequencyLabel: data.frequencyLabel || '',
        lastDone: data.lastDone?.toDate() || null,
        nextDue: data.nextDue?.toDate() || null,
        assignedTo: data.assignedTo || null,
        completedBy: data.completedBy || null,
        reminderDaysBefore: data.reminderDaysBefore ?? 0,
        createdBy: data.createdBy || '',
        createdAt: data.createdAt?.toDate() || new Date(),
      };
    });
    callback(tasks);
  });
}

export async function addTask(task: Omit<Task, 'id'>): Promise<string> {
  const docRef = await addDoc(collection(db, TASKS_COLLECTION), {
    ...task,
    lastDone: task.lastDone ? Timestamp.fromDate(task.lastDone) : null,
    nextDue: task.nextDue ? Timestamp.fromDate(task.nextDue) : null,
    createdAt: Timestamp.fromDate(task.createdAt),
  });
  return docRef.id;
}

export async function updateTask(id: string, updates: Partial<Task>): Promise<void> {
  const docRef = doc(db, TASKS_COLLECTION, id);
  const firestoreUpdates: any = { ...updates };
  if (updates.lastDone) firestoreUpdates.lastDone = Timestamp.fromDate(updates.lastDone);
  if (updates.nextDue) firestoreUpdates.nextDue = Timestamp.fromDate(updates.nextDue);
  if (updates.createdAt) firestoreUpdates.createdAt = Timestamp.fromDate(updates.createdAt);
  await updateDoc(docRef, firestoreUpdates);
}

export async function deleteTask(id: string): Promise<void> {
  await deleteDoc(doc(db, TASKS_COLLECTION, id));
}

export function markTaskDone(task: Task, userEmail: string): Partial<Task> {
  const now = new Date();
  const nextDue = new Date(now.getTime() + task.frequencyDays * 24 * 60 * 60 * 1000);
  return {
    lastDone: now,
    nextDue: nextDue,
    completedBy: userEmail,
  };
}
