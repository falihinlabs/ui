"use client";

import { useEffect, useRef, useState, type DragEvent, type ReactNode } from "react";
import { fileSize, isAccepted } from "./fileRules";
import { CloseIcon, UploadIcon } from "./icons";
import { cn } from "./lib/cn";
import { useLocale } from "./locale";

export type FileUploadProps = {
  id?: string;
  /** Name of the form field; the files are sent with the form. */
  name?: string;
  /** As in `<input type="file">`, for example `image/png,.pdf`. Dropped files are checked too. */
  accept?: string;
  multiple?: boolean;
  /** Largest size of one file, in bytes. */
  maxSize?: number;
  /** Text under the first line, such as the allowed types. */
  hint?: ReactNode;
  required?: boolean;
  disabled?: boolean;
  /** Called with the chosen files, and with an empty list when they are removed or refused. */
  onFiles?: (files: File[]) => void;
  className?: string;
};

const TEXT = {
  en: { choose: "Choose a file or drop it here", chooseMany: "Choose files or drop them here", clear: "Remove", one: "Choose one file.", type: (name: string) => `${name} is not an allowed type.`, size: (name: string, max: string) => `${name} is larger than ${max}.`, language: "en-US" },
  id: { choose: "Pilih file atau jatuhkan di sini", chooseMany: "Pilih beberapa file atau jatuhkan di sini", clear: "Hapus", one: "Pilih satu file.", type: (name: string) => `Jenis file ${name} tidak diizinkan.`, size: (name: string, max: string) => `${name} lebih besar dari ${max}.`, language: "id-ID" },
};

/** File field with a drop area. It checks type and size to help the user; the server has to check them again. */
export function FileUpload({ id, name, accept, multiple, maxSize, hint, required, disabled, onFiles, className }: FileUploadProps) {
  const text = TEXT[useLocale()];
  const input = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [problem, setProblem] = useState("");
  const [over, setOver] = useState(false);

  useEffect(() => {
    const form = input.current?.form;
    const clear = () => {
      setFiles([]);
      setProblem("");
    };
    form?.addEventListener("reset", clear);
    return () => form?.removeEventListener("reset", clear);
  }, []);

  function take(list: FileList | null) {
    const chosen = Array.from(list ?? []);
    const wrong = chosen.find((file) => !isAccepted(file, accept));
    const large = maxSize === undefined ? undefined : chosen.find((file) => file.size > maxSize);
    const found = !multiple && chosen.length > 1 ? text.one : wrong ? text.type(wrong.name) : large ? text.size(large.name, fileSize(maxSize!, text.language)) : "";
    const kept = found ? [] : chosen;
    if (found && input.current) input.current.value = "";
    setProblem(found);
    setFiles(kept);
    onFiles?.(kept);
  }
  function onDrop(event: DragEvent) {
    event.preventDefault();
    setOver(false);
    if (disabled || !input.current || event.dataTransfer.files.length === 0) return;
    input.current.files = event.dataTransfer.files;
    // Lets the form know, as choosing a file does.
    input.current.dispatchEvent(new Event("change", { bubbles: true }));
  }
  function clear() {
    if (input.current) input.current.value = "";
    take(null);
    input.current?.focus();
  }

  return (
    <div className={cn("w-full", className)}>
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setOver(!disabled);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={onDrop}
        className={cn(
          "relative grid justify-items-center gap-1 rounded-xl border border-dashed border-black/20 bg-bg px-4 py-8 text-center text-sm transition-colors dark:border-line",
          "has-[:focus-visible]:border-brand-500 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brand-500/30",
          disabled ? "opacity-60" : "hover:border-brand-500 hover:bg-bg-subtle",
          over && "border-brand-500 bg-bg-subtle",
          problem && "border-danger",
        )}
      >
        <input
          ref={input}
          type="file"
          id={id}
          name={name}
          accept={accept}
          multiple={multiple}
          required={required}
          disabled={disabled}
          aria-invalid={problem ? true : undefined}
          onChange={(event) => take(event.target.files)}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
        />
        <UploadIcon className="text-2xl text-fg-faint" />
        <p className="font-semibold text-fg">{multiple ? text.chooseMany : text.choose}</p>
        {hint ? <p className="text-fg-muted">{hint}</p> : null}
      </div>
      <p role="alert" className={problem ? "mt-2 text-sm text-danger" : "sr-only"}>{problem}</p>
      {files.length > 0 ? (
        <div className="mt-2 flex items-start gap-2 rounded-lg border border-black/8 px-3 py-2 text-sm dark:border-line">
          <ul className="min-w-0 flex-1 space-y-1">
            {files.map((file, index) => (
              <li key={`${index}-${file.name}`} className="flex justify-between gap-3">
                <span className="truncate text-fg">{file.name}</span>
                <span className="flex-none tabular-nums text-fg-muted">{fileSize(file.size, text.language)}</span>
              </li>
            ))}
          </ul>
          <button type="button" onClick={clear} aria-label={text.clear} title={text.clear} className="grid h-5 w-5 flex-none place-items-center rounded text-fg-muted hover:text-fg"><CloseIcon /></button>
        </div>
      ) : null}
    </div>
  );
}
