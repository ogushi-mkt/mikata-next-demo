import React, { useMemo, useState } from "react";

const initialStops = [
  { id: 1, customer: "株式会社青木商店", item: "可燃ごみ", quantityKg: "", completed: false },
  { id: 2, customer: "医療法人みどり会", item: "事業系一般廃棄物", quantityKg: "", completed: false },
  { id: 3, customer: "ホテルサンライト", item: "可燃ごみ", quantityKg: "", completed: false },
  { id: 4, customer: "静岡駅前フードコート", item: "生ごみ", quantityKg: "", completed: false },
  { id: 5, customer: "高橋ビル管理", item: "事業系一般廃棄物", quantityKg: "", completed: false },
  { id: 6, customer: "中央学園", item: "可燃ごみ", quantityKg: "", completed: false },
  { id: 7, customer: "マルヤマスーパー", item: "生ごみ", quantityKg: "", completed: false },
  { id: 8, customer: "山本製作所", item: "事業系一般廃棄物", quantityKg: "", completed: false },
];

function Panel({ children, className = "" }) {
  return <div className={`rounded-2xl bg-white shadow-sm border border-slate-200 ${className}`}>{children}</div>;
}

function Btn({ children, onClick, variant = "primary", disabled = false, className = "" }) {
  const styles =
    variant === "primary"
      ? "bg-slate-900 text-white hover:bg-slate-800"
      : "bg-white text-slate-900 border border-slate-300 hover:bg-slate-50";

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`rounded-xl px-3 py-2 text-sm font-medium transition ${styles} ${disabled ? "opacity-50 cursor-not-allowed" : ""} ${className}`}
    >
      {children}
    </button>
  );
}

export default function DriverCollectionApp() {
  const [stops, setStops] = useState(initialStops);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [search, setSearch] = useState("");
  const [onlyUnfilled, setOnlyUnfilled] = useState(false);

  const filteredStops = useMemo(() => {
    return stops.filter((s) => {
      const matchText = `${s.customer} ${s.item}`.toLowerCase().includes(search.toLowerCase());
      const matchUnfilled = onlyUnfilled ? !s.quantityKg : true;
      return matchText && matchUnfilled;
    });
  }, [stops, search, onlyUnfilled]);

  const currentStop = filteredStops[currentIndex] || filteredStops[0] || null;

  const updateStop = (id, patch) => {
    setStops((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const setQuantity = (value) => {
    if (!currentStop) return;
    const cleaned = String(value).replace(/[^0-9.]/g, "");
    const parts = cleaned.split(".");
    const normalized = parts.length > 2 ? `${parts[0]}.${parts.slice(1).join("")}` : cleaned;
    updateStop(currentStop.id, { quantityKg: normalized });
  };

  const appendKey = (key) => {
    if (!currentStop) return;
    if (key === "←") {
      setQuantity(String(currentStop.quantityKg || "").slice(0, -1));
    } else if (key === "." && String(currentStop.quantityKg || "").includes(".")) {
      return;
    } else {
      setQuantity(String(currentStop.quantityKg || "") + key);
    }
  };

  const markComplete = () => {
    if (!currentStop || !currentStop.quantityKg) return;
    updateStop(currentStop.id, { completed: true });
    if (currentIndex < filteredStops.length - 1) {
      setCurrentIndex((i) => i + 1);
    }
  };

  const selectStop = (stopId) => {
    const idx = filteredStops.findIndex((s) => s.id === stopId);
    if (idx >= 0) setCurrentIndex(idx);
  };

  return (
    <div className="min-h-screen bg-slate-100 p-3">
      <div className="mx-auto max-w-5xl space-y-3">
        <Panel>
          <div className="p-2">
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentIndex(0);
              }}
              placeholder="検索"
              className="w-full rounded-lg border px-3 py-2 text-sm"
            />
            <div className="mt-2 flex gap-2">
              <Btn
                className="flex-1 py-2"
                variant={!onlyUnfilled ? "primary" : "outline"}
                onClick={() => {
                  setOnlyUnfilled(false);
                  setCurrentIndex(0);
                }}
              >
                全件
              </Btn>
              <Btn
                className="flex-1 py-2"
                variant={onlyUnfilled ? "primary" : "outline"}
                onClick={() => {
                  setOnlyUnfilled(true);
                  setCurrentIndex(0);
                }}
              >
                未入力のみ
              </Btn>
            </div>
          </div>
        </Panel>

        <div className="flex h-[calc(100vh-110px)] flex-col gap-2">
          <Panel>
            <div className="p-1 space-y-1 h-[48vh] overflow-y-auto">
              {filteredStops.map((stop, index) => {
                const selected = currentStop?.id === stop.id;
                return (
                  <button
                    key={stop.id}
                    onClick={() => selectStop(stop.id)}
                    className={`w-full rounded-lg border px-2 py-1.5 text-left leading-tight ${selected ? "bg-slate-900 text-white" : stop.quantityKg ? "bg-blue-50 border-blue-300" : "bg-red-50 border-red-300"}`}
                  >
                    <div className="flex items-center gap-1.5">
                      <div className={`w-5 shrink-0 text-[10px] ${selected ? "text-slate-300" : "text-slate-500"}`}>{index + 1}</div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[12px] font-semibold">{stop.customer}</div>
                        <div className={`truncate text-[10px] ${selected ? "text-slate-300" : "text-slate-500"}`}>{stop.item}</div>
                      </div>
                      <div className={`w-20 shrink-0 text-right ${selected ? "text-white" : stop.quantityKg ? "text-blue-700" : "text-red-600"}`}>
                        <div className={`font-bold ${selected ? "" : ""} text-lg md:text-xl leading-none`}>{stop.quantityKg ? stop.quantityKg : "-"}</div>
                        <div className={`text-[10px] ${selected ? "text-slate-300" : "text-slate-500"}`}>kg</div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </Panel>

          <Panel>
            <div className="p-2">
              <div className="grid grid-cols-3 gap-1.5">
                {["1","2","3","4","5","6","7","8","9","0",".","←"].map((k)=> (
                  <Btn key={k} variant="outline" className="h-14 text-2xl" onClick={()=>appendKey(k)}>
                    {k}
                  </Btn>
                ))}
              </div>

              <div className="mt-2 flex gap-2">
                <Btn className="flex-1 py-3" variant="outline" onClick={()=>currentStop && updateStop(currentStop.id,{quantityKg:""})}>クリア</Btn>
                <Btn className="flex-1 py-3" onClick={markComplete}>保存</Btn>
              </div>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
