"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { uploadMediaAction } from "@/app/admin/actions";

const TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
const MAX_BYTES = 15 * 1024 * 1024;

function formatSize(bytes: number) {
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function SubmitButton({ count }: { count: number }) {
  const { pending } = useFormStatus();
  const label = pending
    ? "Wird hochgeladen …"
    : count === 0
      ? "Bilder hochladen"
      : count === 1
        ? "1 Bild hochladen"
        : `${count} Bilder hochladen`;
  return (
    <button className="a-btn a-btn--primary" type="submit" disabled={pending || count === 0}>
      {label}
    </button>
  );
}

export function MediaUploader({ csrf }: { csrf: string }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [problem, setProblem] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  const previews = useMemo(
    () => files.map((file) => ({ file, url: URL.createObjectURL(file) })),
    [files],
  );

  useEffect(() => {
    return () => {
      previews.forEach((item) => URL.revokeObjectURL(item.url));
    };
  }, [previews]);

  function accept(list: FileList | null) {
    if (!list || !list.length) return;
    const data = new DataTransfer();
    files.forEach((file) => data.items.add(file));
    const problems: string[] = [];
    for (const file of Array.from(list)) {
      if (!TYPES.includes(file.type)) {
        problems.push(`${file.name}: nur JPEG, PNG, WebP oder AVIF.`);
        continue;
      }
      if (file.size > MAX_BYTES) {
        problems.push(`${file.name}: größer als 15 MB.`);
        continue;
      }
      data.items.add(file);
    }
    if (inputRef.current) inputRef.current.files = data.files;
    setFiles(Array.from(data.files));
    setProblem(problems.length ? problems.join(" ") : null);
  }

  function removeAt(index: number) {
    const data = new DataTransfer();
    files.forEach((file, i) => {
      if (i !== index) data.items.add(file);
    });
    if (inputRef.current) inputRef.current.files = data.files;
    setFiles(Array.from(data.files));
  }

  const total = files.reduce((sum, file) => sum + file.size, 0);

  return (
    <form action={uploadMediaAction}>
      <input type="hidden" name="csrf" value={csrf} />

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
          accept(event.dataTransfer?.files ?? null);
        }}
      >
        <input
          ref={inputRef}
          id="files"
          name="files"
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/avif"
          className="upload-drop__input"
          onChange={(event) => accept(event.currentTarget.files)}
        />
        <label htmlFor="files" className="upload-drop__label">
          <strong>Bilder hierher ziehen</strong>
          <span>oder antippen und aus der Galerie wählen</span>
          <small>JPEG, PNG, WebP oder AVIF · maximal 15 MB je Bild · mehrere Bilder möglich</small>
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
            accept(event.currentTarget.files);
            event.currentTarget.value = "";
          }}
        />
      </div>

      {problem ? <div className="notice notice--error">{problem}</div> : null}

      {files.length ? (
        <>
          <div className="upload-list">
            {previews.map((item, index) => (
              <div className="upload-item" key={`${item.file.name}-${index}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.url} alt={item.file.name} />
                <div className="upload-item__body">
                  <span className="upload-item__name">{item.file.name}</span>
                  <span className="upload-item__meta">
                    {formatSize(item.file.size)}
                    {index === 0 ? " · erstes Bild der Liste" : ""}
                  </span>
                </div>
                <button
                  type="button"
                  className="a-btn a-btn--sm"
                  onClick={() => removeAt(index)}
                  aria-label={`${item.file.name} entfernen`}
                >
                  Entfernen
                </button>
              </div>
            ))}
          </div>
          <p className="small-note">
            {files.length} {files.length === 1 ? "Bild" : "Bilder"} ausgewählt · {formatSize(total)} gesamt
          </p>
        </>
      ) : null}

      <div className="a-grid-2 upload-options">
        <div className="a-field">
          <label htmlFor="alt">Alt-Text (optional)</label>
          <input id="alt" name="alt" type="text" placeholder="z. B. Auffangnetz an einer Halle" />
          <small>Gilt für alle Bilder dieses Uploads. Danach einzeln änderbar.</small>
        </div>
      </div>

      <div className="a-actions">
        <SubmitButton count={files.length} />
      </div>
    </form>
  );
}
