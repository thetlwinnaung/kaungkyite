export interface SheetMenuItem {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  available: boolean;
}

const API_URL = import.meta.env.VITE_MENU_API_URL;

// Customer နှင့် Admin အတွက် Menu ဖတ်ရန် (GET)
export async function fetchMenuFromSheet(): Promise<SheetMenuItem[]> {
  if (!API_URL) throw new Error("VITE_MENU_API_URL မရှိပါ");

  const res = await fetch(API_URL);
  const json = await res.json();

  if (json.status !== "success") {
    throw new Error(json.message || "Menu ဖတ်မရပါ");
  }

  return json.data.map((item: any) => ({
    id: String(item.id),
    name: String(item.name),
    category: String(item.category),
    price: Number(item.price),
    stock: Number(item.stock),
    available: item.available === true || String(item.available).toUpperCase() === "TRUE",
  }));
}

// Admin မှ ဈေးနှုန်း/လက်ကျန် ပြင်ရန် (POST)
export async function updateMenuItem(payload: {
  pin: string;
  id: string;
  price: number;
  stock: number;
  available: boolean;
}) {
  if (!API_URL) throw new Error("VITE_MENU_API_URL မရှိပါ");

  const res = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "text/plain;charset=utf-8",
    },
    body: JSON.stringify(payload),
  });

  const json = await res.json();
  if (json.status !== "success") {
    throw new Error(json.message || "ပြင်ဆင်မှု မအောင်မြင်ပါ");
  }
  return json;
}
