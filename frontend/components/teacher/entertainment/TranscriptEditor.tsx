"use client";

import React, { useEffect, useRef, useState } from "react";
import { Languages, Plus, Save, Sparkles, Trash2, Upload } from "lucide-react";
import api from "@/utils/api";

export interface TranscriptLine {
  start: number;
  end: number;
  en: string;
  vi: string;
}

const parseSRT = (text: string) => {
  const regex =
    /(\d+)\n(\d{2}:\d{2}:\d{2},\d{3}) --> (\d{2}:\d{2}:\d{2},\d{3})\n([\s\S]*?)(?=\n\n|\n$|$)/g;
  const parts: Array<{ start: number; end: number; text: string }> = [];
  const timeToSeconds = (t: string) => {
    const [h, m, s] = t.split(":");
    const [sec, ms] = s.split(",");
    return (
      parseInt(h, 10) * 3600 +
      parseInt(m, 10) * 60 +
      parseInt(sec, 10) +
      parseInt(ms, 10) / 1000
    );
  };
  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    parts.push({
      start: timeToSeconds(match[2]),
      end: timeToSeconds(match[3]),
      text: match[4].replace(/\n/g, " ").trim(),
    });
  }
  return parts;
};

export default function TranscriptEditor({ videoId }: { videoId?: string }) {
  const [transcript, setTranscript] = useState<TranscriptLine[]>([]);
  const [loadingAIFull, setLoadingAIFull] = useState(false);
  const [loadingAITrans, setLoadingAITrans] = useState(false);
  const [saving, setSaving] = useState(false);

  const fileInputRefEn = useRef<HTMLInputElement>(null);
  const fileInputRefVi = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!videoId) return;
    api
      .get(`/media/${videoId}`)
      .then((res) => {
        const payload = res;
        if (Array.isArray(payload?.transcript)) {
          setTranscript(payload.transcript as TranscriptLine[]);
        }
      })
      .catch(() => {
        setTranscript([]);
      });
  }, [videoId]);

  const handleFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    lang: "en" | "vi",
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = String(event.target?.result ?? "");
      const parsed = parseSRT(content);
      if (lang === "en") {
        setTranscript(
          parsed.map((p, idx) => ({
            start: p.start,
            end: p.end,
            en: p.text,
            vi: transcript[idx]?.vi || "",
          })),
        );
      } else {
        setTranscript(
          transcript.map((item, idx) => ({
            ...item,
            vi: parsed[idx]?.text || item.vi,
          })),
        );
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleAIFullGenerate = async () => {
    if (!videoId) {
      alert("Cần lưu video trước khi tạo phụ đề tự động.");
      return;
    }
    if (!confirm("Tạo lại toàn bộ phụ đề từ video này? Dữ liệu hiện tại sẽ bị ghi đè.")) {
      return;
    }
    setLoadingAIFull(true);
    try {
      const res = await api.get(`/media/${videoId}`);
      const payload = res;
      if (Array.isArray(payload?.transcript) && payload.transcript.length > 0) {
        setTranscript(payload.transcript as TranscriptLine[]);
      } else {
        alert("Video chưa có bản ghi âm đã xử lý. Vui lòng tải file SRT tiếng Anh lên trước.");
      }
    } catch {
      alert("Không thể tải phụ đề từ máy chủ.");
    } finally {
      setLoadingAIFull(false);
    }
  };

  const handleAITranslateOnly = async () => {
    if (transcript.length === 0) {
      alert("Chưa có nội dung tiếng Anh để dịch.");
      return;
    }
    setLoadingAITrans(true);
    try {
      const linesPayload = transcript.map((t, i) => `${i + 1}. ${t.en}`).join("\n");
      const res = await api.post("/chat/talk", {
        message: `Dịch từng dòng phụ đề sau sang tiếng Việt tự nhiên cho trẻ em, giữ nguyên số thứ tự mỗi dòng:\n${linesPayload}`,
        history: [],
      });
      const reply = String(res?.reply ?? "");
      const translatedLines = reply
        .split("\n")
        .map((line) => line.replace(/^\d+\.\s*/, "").trim())
        .filter(Boolean);
      if (translatedLines.length > 0) {
        setTranscript(
          transcript.map((item, idx) => ({
            ...item,
            vi: translatedLines[idx] || item.vi,
          })),
        );
      }
    } catch {
      alert("Dịch phụ đề thất bại. Vui lòng kiểm tra kết nối dịch vụ AI.");
    } finally {
      setLoadingAITrans(false);
    }
  };

  const handleSaveTranscript = async () => {
    if (!videoId) {
      alert("Cần lưu thông tin video trước khi lưu phụ đề.");
      return;
    }
    setSaving(true);
    try {
      await api.put(`/media/${videoId}`, { transcript });
      alert("Đã lưu phụ đề thành công.");
    } catch {
      alert("Lưu phụ đề thất bại.");
    } finally {
      setSaving(false);
    }
  };

  const handleAddLine = () => {
    const lastEnd = transcript[transcript.length - 1]?.end ?? 0;
    setTranscript([
      ...transcript,
      { start: lastEnd, end: lastEnd + 3, en: "", vi: "" },
    ]);
  };

  const updateLine = (
    idx: number,
    field: keyof TranscriptLine,
    value: string | number,
  ) => {
    setTranscript(
      transcript.map((item, i) =>
        i === idx ? { ...item, [field]: value } : item,
      ),
    );
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-bold text-slate-800 text-lg">Biên tập phụ đề song ngữ</h3>
          <p className="text-xs text-slate-500">Nhập file SRT hoặc dịch tự động qua dịch vụ AI</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            ref={fileInputRefEn}
            type="file"
            accept=".srt"
            className="hidden"
            onChange={(e) => handleFileUpload(e, "en")}
          />
          <input
            ref={fileInputRefVi}
            type="file"
            accept=".srt"
            className="hidden"
            onChange={(e) => handleFileUpload(e, "vi")}
          />
          <button
            type="button"
            onClick={() => fileInputRefEn.current?.click()}
            className="px-3 py-2 text-xs font-bold rounded-xl border border-slate-200 hover:bg-slate-50 flex items-center gap-1.5"
          >
            <Upload size={14} /> Nhập SRT (EN)
          </button>
          <button
            type="button"
            onClick={() => fileInputRefVi.current?.click()}
            className="px-3 py-2 text-xs font-bold rounded-xl border border-slate-200 hover:bg-slate-50 flex items-center gap-1.5"
          >
            <Upload size={14} /> Nhập SRT (VI)
          </button>
          <button
            type="button"
            disabled={loadingAIFull}
            onClick={handleAIFullGenerate}
            className="px-3 py-2 text-xs font-bold rounded-xl bg-indigo-50 text-indigo-700 hover:bg-indigo-100 flex items-center gap-1.5 disabled:opacity-60"
          >
            <Sparkles size={14} /> {loadingAIFull ? "Đang tải..." : "Đồng bộ phụ đề"}
          </button>
          <button
            type="button"
            disabled={loadingAITrans}
            onClick={handleAITranslateOnly}
            className="px-3 py-2 text-xs font-bold rounded-xl bg-amber-50 text-amber-700 hover:bg-amber-100 flex items-center gap-1.5 disabled:opacity-60"
          >
            <Languages size={14} /> {loadingAITrans ? "Đang dịch..." : "Dịch VI tự động"}
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handleSaveTranscript}
            className="px-4 py-2 text-xs font-bold rounded-xl bg-blue-600 text-white hover:bg-blue-700 flex items-center gap-1.5 disabled:opacity-60"
          >
            <Save size={14} /> {saving ? "Đang lưu..." : "Lưu phụ đề"}
          </button>
        </div>
      </div>

      <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
        {transcript.length === 0 ? (
          <div className="text-center py-10 text-sm text-slate-400 border border-dashed border-slate-200 rounded-xl">
            Chưa có dòng phụ đề nào. Hãy nhập file SRT hoặc thêm dòng mới.
          </div>
        ) : (
          transcript.map((line, idx) => (
            <div
              key={idx}
              className="grid grid-cols-12 gap-2 items-center bg-slate-50 p-3 rounded-xl border border-slate-100"
            >
              <input
                type="number"
                step="0.1"
                value={line.start}
                onChange={(e) => updateLine(idx, "start", Number(e.target.value))}
                className="col-span-2 px-2 py-1.5 text-xs border rounded-lg bg-white"
                placeholder="Start (s)"
              />
              <input
                type="number"
                step="0.1"
                value={line.end}
                onChange={(e) => updateLine(idx, "end", Number(e.target.value))}
                className="col-span-2 px-2 py-1.5 text-xs border rounded-lg bg-white"
                placeholder="End (s)"
              />
              <input
                type="text"
                value={line.en}
                onChange={(e) => updateLine(idx, "en", e.target.value)}
                className="col-span-4 px-3 py-1.5 text-xs border rounded-lg bg-white"
                placeholder="English subtitle"
              />
              <input
                type="text"
                value={line.vi}
                onChange={(e) => updateLine(idx, "vi", e.target.value)}
                className="col-span-3 px-3 py-1.5 text-xs border rounded-lg bg-white"
                placeholder="Phụ đề tiếng Việt"
              />
              <button
                type="button"
                onClick={() => setTranscript(transcript.filter((_, i) => i !== idx))}
                className="col-span-1 text-slate-400 hover:text-red-500 flex justify-center"
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))
        )}
      </div>

      <button
        type="button"
        onClick={handleAddLine}
        className="w-full py-2.5 border border-dashed border-slate-300 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 flex items-center justify-center gap-1.5"
      >
        <Plus size={14} /> Thêm dòng phụ đề
      </button>
    </div>
  );
}
