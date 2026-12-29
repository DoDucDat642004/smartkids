"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { handbookService } from "@/services/handbook.service";
import { shopService } from "@/services/shop.service";

interface RewardSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  type: "HANDBOOK" | "ITEM";
  selectedIds: string[];
  onConfirm: (ids: string[]) => void;
}

interface RewardOption {
  id: string;
  label: string;
}

function parseOptions(data: unknown, type: RewardSelectorProps["type"]): RewardOption[] {
  if (!Array.isArray(data)) throw new Error("Invalid reward list");
  const options: RewardOption[] = [];
  for (const value of data) {
    if (!value || typeof value !== "object" || typeof value._id !== "string") continue;
    const label = type === "HANDBOOK" ? value.word || value.ruleName : value.name;
    if (typeof label === "string" && label.trim()) {
      options.push({ id: value._id, label });
    }
  }
  return options;
}

function RewardPicker({ onClose, type, selectedIds, onConfirm }: Omit<RewardSelectorProps, "isOpen">) {
  const [selected, setSelected] = useState(() => new Set(selectedIds));
  const [options, setOptions] = useState<RewardOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const data: unknown = type === "HANDBOOK"
          ? await handbookService.getItems()
          : await shopService.getItems();
        const items = parseOptions(data, type);
        if (active) setOptions(items);
      } catch {
        if (active) setError(true);
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => { active = false; };
  }, [type]);

  const visibleOptions = options.filter((option) =>
    option.label.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()),
  );
  const toggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
      <section role="dialog" aria-modal="true" aria-labelledby="reward-selector-title" className="w-full max-w-lg rounded-xl bg-white p-5 shadow-xl">
        <header className="flex items-center justify-between gap-4">
          <h2 id="reward-selector-title" className="text-lg font-bold text-slate-800">
            {type === "HANDBOOK" ? "Chọn thẻ bài" : "Chọn vật phẩm"}
          </h2>
          <button type="button" aria-label="Đóng" onClick={onClose} className="p-2 rounded-md hover:bg-slate-100">
            <X size={20} />
          </button>
        </header>
        <input
          aria-label="Tìm phần thưởng"
          className="mt-4 w-full rounded-lg border border-slate-300 p-2"
          value={search}
          placeholder="Tìm kiếm..."
          onChange={(event) => setSearch(event.target.value)}
        />
        <div className="mt-4 max-h-72 min-h-24 overflow-auto">
          {loading ? <p role="status" className="p-3 text-slate-500">Đang tải...</p> :
            error ? <p role="alert" className="p-3 text-red-600">Không tải được danh sách. Vui lòng thử lại.</p> :
            visibleOptions.length === 0 ? <p className="p-3 text-slate-500">Không có kết quả.</p> :
            visibleOptions.map((option) => (
              <label key={option.id} className="flex cursor-pointer items-center gap-3 rounded-md p-3 hover:bg-slate-50">
                <input type="checkbox" checked={selected.has(option.id)} onChange={() => toggle(option.id)} />
                <span>{option.label}</span>
              </label>
            ))}
        </div>
        <footer className="mt-4 flex items-center justify-between gap-3 border-t pt-4">
          <span className="text-sm text-slate-600">Đã chọn {selected.size}</span>
          <div className="flex gap-2">
            <button type="button" onClick={onClose} className="rounded-md border px-3 py-2">Hủy</button>
            <button
              type="button"
              disabled={loading || error}
              onClick={() => onConfirm([...selected])}
              className="rounded-md bg-blue-600 px-3 py-2 font-semibold text-white disabled:opacity-50"
            >
              Xác nhận
            </button>
          </div>
        </footer>
      </section>
    </div>
  );
}

export default function RewardSelector({ isOpen, ...props }: RewardSelectorProps) {
  return isOpen ? <RewardPicker key={props.type} {...props} /> : null;
}
