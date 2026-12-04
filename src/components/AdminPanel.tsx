import React, { useState } from "react";
import { SheetMenuItem, updateMenuItem } from "../services/menuApi";

interface AdminPanelProps {
  items: SheetMenuItem[];
  onClose: () => void;
  onUpdated: () => void; // Save ပြီးရင် Menu ကို ပြန် Refresh လုပ်ရန်
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ items, onClose, onUpdated }) => {
  const [pin, setPin] = useState("");
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [editingItems, setEditingItems] = useState<SheetMenuItem[]>(items);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [message, setMessage] = useState<string>("");

  const handleFieldChange = (id: string, field: keyof SheetMenuItem, value: any) => {
    setEditingItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const handleSave = async (item: SheetMenuItem) => {
    setSavingId(item.id);
    setMessage("");
    try {
      await updateMenuItem({
        pin,
        id: item.id,
        price: Number(item.price),
        stock: Number(item.stock),
        available: item.available,
      });
      setMessage(`"${item.name}" ကို ပြင်ဆင်ပြီးပါပြီ။`);
      onUpdated();
    } catch (err: any) {
      setMessage(`Error: ${err.message}`);
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-lg font-bold text-gray-800">Admin Mode (Menu စီမံခန့်ခွဲရန်)</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-red-600 font-bold px-2">
            ✕ ပိတ်မည်
          </button>
        </div>

        {/* Body */}
        <div className="p-4 overflow-y-auto flex-1">
          {!isUnlocked ? (
            <div className="space-y-4 py-6 text-center">
              <p className="text-sm text-gray-600">Admin PIN နံပါတ် ရိုက်ထည့်ပါ</p>
              <input
                type="password"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="PIN (ဥပမာ - 1234)"
                className="border rounded-lg px-4 py-2 text-center text-lg tracking-widest w-48"
              />
              <div>
                <button
                  onClick={() => pin.trim() && setIsUnlocked(true)}
                  className="bg-orange-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-orange-700"
                >
                  ဝင်မည်
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {message && (
                <div className="p-2 text-sm rounded bg-blue-50 text-blue-800 border border-blue-200">
                  {message}
                </div>
              )}

              {editingItems.map((item) => (
                <div
                  key={item.id}
                  className="border rounded-lg p-3 flex flex-wrap items-center justify-between gap-3 bg-gray-50"
                >
                  <div className="min-w-[140px]">
                    <div className="font-semibold text-gray-800">{item.name}</div>
                    <div className="text-xs text-gray-500">ID: {item.id}</div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <label className="text-xs text-gray-600">
                      ဈေးနှုန်း
                      <input
                        type="number"
                        value={item.price}
                        onChange={(e) => handleFieldChange(item.id, "price", e.target.value)}
                        className="block w-24 border rounded px-2 py-1 text-sm bg-white"
                      />
                    </label>

                    <label className="text-xs text-gray-600">
                      လက်ကျန်
                      <input
                        type="number"
                        value={item.stock}
                        onChange={(e) => handleFieldChange(item.id, "stock", e.target.value)}
                        className="block w-16 border rounded px-2 py-1 text-sm bg-white"
                      />
                    </label>

                    <label className="flex items-center gap-1 text-xs text-gray-700 mt-4 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={item.available}
                        onChange={(e) => handleFieldChange(item.id, "available", e.target.checked)}
                      />
                      ရရှိနိုင်
                    </label>

                    <button
                      onClick={() => handleSave(item)}
                      disabled={savingId === item.id}
                      className="mt-4 bg-green-600 text-white text-xs px-3 py-1.5 rounded hover:bg-green-700 disabled:opacity-50"
                    >
                      {savingId === item.id ? "သိမ်းနေသည်..." : "Save"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
