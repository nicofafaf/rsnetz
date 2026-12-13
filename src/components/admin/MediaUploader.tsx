"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

const TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
const MAX_BYTES = 15 * 1024 * 1024;
const MAX_EDGE = 2000;

type Item = {
  id: string;
  file: File;
  preview: string;
  status: "ready" | "busy" | "done" | "error";
  progress: number;
  error?: string;
  savedSize?: number;
};

function formatSize(bytes: number) {
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

/** Verkleinert das Bild im Browser, damit unterwegs wenig Daten verbraucht werden. */
async function compress(file: File): Promise<{ blob: Blob; name: string }> {
  if (!file.type.startsWith("image/")) return { blob: file, name: file.name };
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && file.size <= 900_000) {
      bitmap.close();
      return { blob: file, name: file.name };
    }
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) {
      bitmap.close();
      return { blob: file, name: file.name };
    }
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/webp", 0.82),
    );
    if (!blob || blob.size >= file.size) return { blob: file, name: file.name };
    return { blob, name: file.name.replace(/\.[a-z0-9]+$/i, "") + ".webp" };
  } catch {
    return { blob: file, name: file.name };
  }
}

function send(blob: Blob, name: string, alt: string, csrf: string, onProgress: (value: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/admin/upload");
    xhr.setRequestHeader("x-csrf", csrf);
    xhr.setRequestHeader("x-file-name", encodeURIComponent(name));
    xhr.setRequestHeader("x-alt", encodeURIComponent(alt));
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(event.loaded / event.total);
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress(1);
        resolve();
        return;
      }
      let message = "Upload fehlgeschlagen.";
      try {
        message = (JSON.parse(xhr.responseText) as { error?: string }).error ?? message;
      } catch {
        /* Standardtext behalten. */
      }
      reject(new Error(message));
    };
    xhr.onerror = () => reject(new Error("Netzwerkfehler beim Hochladen."));
    xhr.send(blob);
  });
}

export function MediaUploader({ csrf }: { csrf: string }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [problem, setProblem] = useState<string | null>(null);
  const [alt, setAlt] = useState("");
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    return () => {
      items.forEach((item) => URL.revokeObjectURL(item.preview));
    };
  }, [items]);

  function addFiles(list: FileList | null) {
    if (!list || !list.length) return;
    const problems: string[] = [];
    const next: Item[] = [];
    for (const file of Array.from(list)) {
      if (!TYPES.includes(file.type)) {
        problems.push(`${file.name}: nur JPEG, PNG, WebP oder AVIF.`);
        continue;
      }
      if (file.size > MAX_BYTES) {
        problems.push(`${file.name}: größer als 15 MB.`);
        continue;
      }
      next.push({
        id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2, 8)}`,
        file,
        preview: URL.createObjectURL(file),
        status: "ready",
        progress: 0,
      });
    }
    setItems((current) => [...current, ...next]);
    setProblem(problems.length ? problems.join(" ") : null);
    setDone(false);
  }

  function removeItem(id: string) {
    setItems((current) => {
      const target = current.find((item) => item.id === id);
      if (target) URL.revokeObjectURL(target.preview);
      return current.filter((item) => item.id !== id);
    });
  }

  function patch(id: string, changes: Partial<Item>) {
    setItems((current) => current.map((item) => (item.id === id ? { ...item, ...changes } : item)));
  }

  async function uploadAll() {
    if (!items.length || busy) return;
    setBusy(true);
    setDone(false);
    setProblem(null);
    let failed = 0;

    for (const item of items) {
      if (item.status === "done") continue;
      patch(item.id, { status: "busy", progress: 0, error: undefined });
      try {
        const { blob, name } = await compress(item.file);
        patch(item.id, { savedSize: blob.size });
        await send(blob, name, alt, csrf, (value) => patch(item.id, { progress: value }));
        patch(item.id, { status: "done", progress: 1 });
      } catch (error) {
        failed += 1;
        patch(item.id, {
          status: "error",
          error: error instanceof Error ? error.message : "Upload fehlgeschlagen.",
        });
      }
    }

    setBusy(false);
    if (failed === 0) {
      setDone(true);
      setItems((current) => {
        current.forEach((item) => URL.revokeObjectURL(item.preview));
        return [];
      });
      router.refresh();
    }
  }

  const pending = items.filter((item) => item.status !== "done");
  const totalProgress =
    pending.length > 0
      ? pending.reduce((sum, item) => sum + (item.status === "busy" ? item.progress : 0), 0) / pending.length
      : 0;

  return (
    <div className="media-upload">
      <div
        className={`upload-drop${dragging ? " is-dragging" : ""}`}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          addFiles(event.dataTransfer?.files ?? null);
        }}
      >
        <input
          ref={inputRef}
          id="files"
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/avif"
          className="upload-drop__input"
          onChange={(event) => {
            addFiles(event.currentTarget.files);
            event.currentTarget.value = "";
          }}
        />
        <label htmlFor="files" className="upload-drop__label">
          <strong>Bilder hierher ziehen</strong>
          <span>oder antippen und aus der Galerie wählen</span>
          <small>Wird vor dem Senden verkleinert · mehrere Bilder möglich</small>
        </label>
      </div>

      <div className="upload-tools">
        <button type="button" className="a-btn" onClick={() => cameraRef.current?.click()}>
          Foto aufnehmen
        </button>
        <span className="small-note">Oder mehrere Bilder aus der Galerie wählen.</span>
        <input
          ref={cameraRef}
          type="file"
          accept="image/*"
          capture="environment"
          style={{ display: "none" }}
          onChange={(event) => {
            addFiles(event.currentTarget.files);
            event.currentTarget.value = "";
          }}
        />
      </div>

      {problem ? <div className="notice notice--error">{problem}</div> : null}
      {done ? <div className="notice">Gespeichert.</div> : null}

      {items.length ? (
        <>
          <div className="upload-list">
            {items.map((item) => (
              <div className="upload-item" key={item.id}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.preview} alt={item.file.name} />
                <div className="upload-item__body">
                  <span className="upload-item__name">{item.file.name}</span>
                  <span className="upload-item__meta">
                    {formatSize(item.file.size)}
                    {item.savedSize ? ` → ${formatSize(item.savedSize)}` : ""}
                    {item.status === "done" ? " · hochgeladen" : ""}
                    {item.status === "busy" ? ` · ${Math.round(item.progress * 100)} %` : ""}
                  </span>
                  {item.status === "busy" ? (
                    <span className="upload-bar" aria-hidden="true">
                      <span style={{ width: `${Math.round(item.progress * 100)}%` }} />
                    </span>
                  ) : null}
                  {item.error ? <span className="upload-error">{item.error}</span> : null}
                </div>
                <button
                  type="button"
                  className="a-btn a-btn--sm"
                  onClick={() => removeItem(item.id)}
                  disabled={item.status === "busy"}
                  aria-label={`${item.file.name} entfernen`}
                >
                  Entfernen
                </button>
              </div>
            ))}
          </div>
          {busy ? (
            <span className="upload-bar upload-bar--total" aria-hidden="true">
              <span style={{ width: `${Math.round(totalProgress * 100)}%` }} />
            </span>
          ) : null}
        </>
      ) : null}

      <div className="a-grid-2 upload-options">
        <div className="a-field">
          <label htmlFor="alt">Alt-Text (optional)</label>
          <input
            id="alt"
            value={alt}
            onChange={(event) => setAlt(event.target.value)}
            type="text"
            placeholder="z. B. Auffangnetz an einer Halle"
          />
          <small>Gilt für alle Bilder dieses Uploads. Danach einzeln änderbar.</small>
        </div>
      </div>

      <div className="a-actions">
        <button className="a-btn a-btn--primary" type="button" onClick={uploadAll} disabled={busy || !items.length}>
          {busy
            ? "Wird hochgeladen …"
            : items.length === 0
              ? "Bilder hochladen"
              : items.length === 1
                ? "1 Bild hochladen"
                : `${items.length} Bilder hochladen`}
        </button>
      </div>
    </div>
  );
}
