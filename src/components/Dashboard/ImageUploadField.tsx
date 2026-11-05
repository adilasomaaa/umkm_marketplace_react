import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { Button, Image } from '@heroui/react';
import { UploadIcon, XIcon } from 'lucide-react';
import type { FormFieldConfig } from '@/types';

export type UploadFieldProps = FormFieldConfig & {
  type: 'upload';
  maxSize?: number;
  allowedExtensions?: string[]; 
  previewUrl?: string;
}

interface ImageUploadFieldComponentProps {
  field: UploadFieldProps;
  register: any;
  errors: any;
  watch: any;
  setValue: any;
}

const ImageUploadField: React.FC<ImageUploadFieldComponentProps> = ({
  field,
  register,
  errors,
  watch,
  setValue,
}) => {
  const fileValue = watch(field.key);
  const isInvalid = !!errors[field.key];
  const errorMessage = errors[field.key]?.message as string;
  const inputEl = useRef<HTMLInputElement | null>(null);

  // File yang baru dipilih pengguna (jika ada).
  const newFile: File | null =
    fileValue && fileValue.length > 0 && fileValue[0] instanceof File ? fileValue[0] : null;

  const [newFileUrl, setNewFileUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!newFile) {
      setNewFileUrl(null);
      return;
    }
    const objectUrl = URL.createObjectURL(newFile);
    setNewFileUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [newFile]);

  // Gambar yang sudah tersimpan (mode edit); abaikan URL yang jelas rusak.
  const existingUrl =
    field.previewUrl && !/null|undefined/.test(field.previewUrl) ? field.previewUrl : null;

  // Pilihan baru menimpa gambar lama; membatalkan pilihan mengembalikan gambar lama.
  const preview = newFileUrl ?? existingUrl;

  const handleCancelNewFile = useCallback(() => {
    if (inputEl.current) inputEl.current.value = "";
    setValue(field.key, "", { shouldValidate: true });
  }, [field.key, setValue]);

  const allowedExtDisplay = useMemo(() => {
    return field.allowedExtensions?.map(ext => ext.toUpperCase().replace('.', '')).join(', ') || 'Semua';
  }, [field.allowedExtensions]);

  const maxSizeDisplay = useMemo(() => {
    if (field.maxSize) {
      return (field.maxSize / (1024 * 1024)).toFixed(2) + ' MB';
    }
    return 'Tidak Terbatas';
  }, [field.maxSize]);

  const { onChange, onBlur, name, ref } = register(field.key);

  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-medium text-default-700">{field.label}</label>
      <div className={`border-2 ${isInvalid ? 'border-danger-400' : 'border-dashed border-default-300'} rounded-lg p-4 flex flex-col items-center justify-center gap-3 transition-colors`}>
        {preview ? (
          <div className="relative w-full max-h-48 overflow-hidden rounded-lg">
            <Image
              src={preview}
              alt="Preview Gambar"
              className="object-contain w-full h-48"
            />
            {newFile && (
              <Button
                isIconOnly
                size="sm"
                color="danger"
                variant="flat"
                aria-label="Batalkan pilihan foto"
                className="absolute top-1 right-1 z-10"
                onPress={handleCancelNewFile}
              >
                <XIcon className="h-4 w-4" />
              </Button>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2 w-full">
            <UploadIcon className="h-6 w-6 text-default-400" />
            <p className="text-sm text-default-500 text-center">
              {field.placeholder || "Seret dan lepas gambar di sini"}
            </p>
          </div>
        )}

        {/* Input selalu dirender agar foto bisa dipilih/diganti kapan pun, termasuk saat gambar lama tampil. */}
        <input
          type="file"
          id={field.key}
          name={name}
          onBlur={onBlur}
          ref={(el) => {
            ref(el);
            inputEl.current = el;
          }}
          onChange={onChange}
          className="hidden"
          accept={field.allowedExtensions?.join(',')}
        />
        <label
          htmlFor={field.key}
          className="cursor-pointer px-4 py-2 bg-primary-500 text-white rounded-md text-sm font-medium hover:bg-primary-600 transition-colors"
        >
          {preview ? "Ganti Foto" : "Pilih File"}
        </label>
      </div>

      {(field.maxSize || field.allowedExtensions) && (
        <div className="flex flex-col text-xs text-default-500">
          {field.allowedExtensions && <span>**Ekstensi:** {allowedExtDisplay}</span>}
          {field.maxSize && <span>**Maks Ukuran:** {maxSizeDisplay}</span>}
        </div>
      )}

      {isInvalid && (
        <p className="text-sm text-danger-500 mt-1">{errorMessage}</p>
      )}
    </div>
  );
};

export default ImageUploadField;