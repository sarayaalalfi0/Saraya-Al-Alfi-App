/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { initializeApp } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  onSnapshot, 
  query, 
  where, 
  orderBy 
} from 'firebase/firestore';
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import { MenuItem, Offer, Category, UserProfile, Order } from '../types';
import { MENU_ITEMS, OFFERS, CATEGORIES } from '../data';

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore with specific database ID if provided
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId || '(default)');

// Initialize Auth
export const auth = getAuth(app);

// Collection References
const MENU_COLLECTION = 'menuItems';
const OFFERS_COLLECTION = 'offers';
const CATEGORIES_COLLECTION = 'categories';
const PROFILES_COLLECTION = 'profiles';
const ORDERS_COLLECTION = 'orders';

/**
 * Seed the database with static defaults if it is empty
 */
export async function seedDatabaseIfEmpty() {
  try {
    // 1. Seed Categories
    const categoriesSnap = await getDocs(collection(db, CATEGORIES_COLLECTION));
    if (categoriesSnap.empty) {
      console.log('Seeding categories...');
      // Note: we exclude the "all" virtual category which is UI-only
      const initialCategories = CATEGORIES.filter(c => c.id !== 'all');
      for (const cat of initialCategories) {
        await setDoc(doc(db, CATEGORIES_COLLECTION, cat.id), cat);
      }
    }

    // 2. Seed Offers
    const offersSnap = await getDocs(collection(db, OFFERS_COLLECTION));
    if (offersSnap.empty) {
      console.log('Seeding offers...');
      for (const offer of OFFERS) {
        await setDoc(doc(db, OFFERS_COLLECTION, offer.id), offer);
      }
    }

    // 3. Seed Menu Items
    const menuSnap = await getDocs(collection(db, MENU_COLLECTION));
    if (menuSnap.empty) {
      console.log('Seeding menu items...');
      for (const item of MENU_ITEMS) {
        await setDoc(doc(db, MENU_COLLECTION, item.id), item);
      }
    }
    console.log('Database seeding checked successfully.');
  } catch (error) {
    console.error('Error seeding database:', error);
  }
}

// ==========================================
// CATEGORIES CRUD
// ==========================================
export async function getCategories(): Promise<Category[]> {
  try {
    const snap = await getDocs(collection(db, CATEGORIES_COLLECTION));
    const list: Category[] = [];
    snap.forEach((d) => {
      list.push(d.data() as Category);
    });
    return list;
  } catch (err) {
    console.error('Error fetching categories:', err);
    // Fallback to static
    return CATEGORIES.filter(c => c.id !== 'all');
  }
}

export async function saveCategory(category: Category): Promise<void> {
  await setDoc(doc(db, CATEGORIES_COLLECTION, category.id), category);
}

export async function deleteCategory(id: string): Promise<void> {
  await deleteDoc(doc(db, CATEGORIES_COLLECTION, id));
}

// ==========================================
// MENU ITEMS CRUD
// ==========================================
export async function getMenuItems(): Promise<MenuItem[]> {
  try {
    const snap = await getDocs(collection(db, MENU_COLLECTION));
    const list: MenuItem[] = [];
    snap.forEach((d) => {
      list.push(d.data() as MenuItem);
    });
    return list;
  } catch (err) {
    console.error('Error fetching menu items:', err);
    return MENU_ITEMS; // Fallback
  }
}

export async function saveMenuItem(item: MenuItem): Promise<void> {
  await setDoc(doc(db, MENU_COLLECTION, item.id), item);
}

export async function deleteMenuItem(id: string): Promise<void> {
  await deleteDoc(doc(db, MENU_COLLECTION, id));
}

// ==========================================
// OFFERS CRUD
// ==========================================
export async function getOffers(): Promise<Offer[]> {
  try {
    const snap = await getDocs(collection(db, OFFERS_COLLECTION));
    const list: Offer[] = [];
    snap.forEach((d) => {
      list.push(d.data() as Offer);
    });
    return list;
  } catch (err) {
    console.error('Error fetching offers:', err);
    return OFFERS; // Fallback
  }
}

export async function saveOffer(offer: Offer): Promise<void> {
  await setDoc(doc(db, OFFERS_COLLECTION, offer.id), offer);
}

export async function deleteOffer(id: string): Promise<void> {
  await deleteDoc(doc(db, OFFERS_COLLECTION, id));
}

// ==========================================
// USER PROFILES
// ==========================================
export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  try {
    const d = await getDoc(doc(db, PROFILES_COLLECTION, uid));
    if (d.exists()) {
      return d.data() as UserProfile;
    }
    return null;
  } catch (err) {
    console.error('Error fetching user profile:', err);
    return null;
  }
}

export async function saveUserProfile(uid: string, profile: UserProfile): Promise<void> {
  await setDoc(doc(db, PROFILES_COLLECTION, uid), profile);
}

// ==========================================
// ORDERS
// ==========================================
export async function placeOrder(order: Order, uid?: string): Promise<void> {
  // Store order document. ID is order.id.
  const orderData = {
    ...order,
    userId: uid || 'guest',
    // Convert to ISO string or timestamp
    createdAt: new Date().toISOString()
  };
  await setDoc(doc(db, ORDERS_COLLECTION, order.id), orderData);
}

export async function getOrders(uid?: string): Promise<Order[]> {
  try {
    let q;
    if (uid && uid !== 'admin') {
      q = query(collection(db, ORDERS_COLLECTION), where('userId', '==', uid), orderBy('createdAt', 'desc'));
    } else {
      q = query(collection(db, ORDERS_COLLECTION), orderBy('createdAt', 'desc'));
    }
    const snap = await getDocs(q);
    const list: Order[] = [];
    snap.forEach((d) => {
      list.push(d.data() as Order);
    });
    return list;
  } catch (err) {
    console.error('Error getting orders:', err);
    return [];
  }
}

export function listenToActiveOrder(orderId: string, onUpdate: (order: Order) => void) {
  return onSnapshot(doc(db, ORDERS_COLLECTION, orderId), (d) => {
    if (d.exists()) {
      onUpdate(d.data() as Order);
    }
  });
}

export function listenToAllOrders(onUpdate: (orders: Order[]) => void) {
  const q = query(collection(db, ORDERS_COLLECTION), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snap) => {
    const list: Order[] = [];
    snap.forEach((d) => {
      list.push(d.data() as Order);
    });
    onUpdate(list);
  });
}

export async function updateOrderStatus(orderId: string, status: Order['status']): Promise<void> {
  await updateDoc(doc(db, ORDERS_COLLECTION, orderId), { status });
}
