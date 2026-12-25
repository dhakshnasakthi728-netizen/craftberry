import { useAsync } from '../hooks/useAsync';
import { getAllOrders } from '../services/orders';
import { getCategories, getProducts } from '../services/products';
import { getContactMessages } from '../services/contact';
import { supabase } from '../services/supabase';
import type { ContactMessage, Order, Product, Profile } from '../types';

export interface OwnerData {
  orders: Order[];
  products: Product[];
  categories: Awaited<ReturnType<typeof getCategories>>;
  profiles: Profile[];
  messages: ContactMessage[];
}

export function useOwnerData() {
  return useAsync<OwnerData>(async () => {
    const [orders, products, categories, messages, profilesResult] = await Promise.all([
      getAllOrders(),
      getProducts({ includeUnavailable: true }),
      getCategories(),
      getContactMessages(),
      supabase ? supabase.from('profiles').select('*') : Promise.resolve({ data: [], error: null }),
    ]);
    if (profilesResult.error) throw new Error(profilesResult.error.message);
    return {
      orders,
      products,
      categories,
      messages,
      profiles: (profilesResult.data ?? []) as Profile[],
    };
  }, []);
}
