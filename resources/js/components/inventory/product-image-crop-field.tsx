import * as React from 'react';
import { ImagePlus, X } from 'lucide-react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export interface ImageCropPosition {
    x: number;
    y: number;
}

interface ProductImageCropFieldProps {
    imagePreview: string | null;
    crop: ImageCropPosition;
    error?: string;
    fileInputRef: React.RefObject<HTMLInputElement | null>;
    onImageChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onRemoveImage: () => void;
    onCropChange: (crop: ImageCropPosition) => void;
}

export async function cropImageToSquareFile(
    imageSrc: string,
    crop: ImageCropPosition,
): Promise<File | null> {
    return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
            const squareSize = Math.min(img.naturalWidth, img.naturalHeight);
            if (squareSize <= 0) {
                resolve(null);
                return;
            }

            const sx = (img.naturalWidth - squareSize) * (crop.x / 100);
            const sy = (img.naturalHeight - squareSize) * (crop.y / 100);
            const outputSize = Math.min(600, squareSize);

            const canvas = document.createElement('canvas');
            canvas.width = outputSize;
            canvas.height = outputSize;
            const ctx = canvas.getContext('2d');
            if (!ctx) {
                resolve(null);
                return;
            }

            ctx.drawImage(
                img,
                sx,
                sy,
                squareSize,
                squareSize,
                0,
                0,
                outputSize,
                outputSize,
            );

            canvas.toBlob(
                (blob) => {
                    if (!blob) {
                        resolve(null);
                        return;
                    }
                    resolve(
                        new File([blob], 'product-cropped.webp', {
                            type: 'image/webp',
                        }),
                    );
                },
                'image/webp',
                0.9,
            );
        };
        img.onerror = () => resolve(null);
        img.src = imageSrc;
    });
}

export function ProductImageCropField({
    imagePreview,
    crop,
    error,
    fileInputRef,
    onImageChange,
    onRemoveImage,
    onCropChange,
}: ProductImageCropFieldProps) {
    return (
        <div className="space-y-2.5 sm:col-span-2">
            <Label htmlFor="prod_image" className="text-xs font-semibold text-slate-800">
                Foto Kemasan Obat (Opsional)
            </Label>

            <div className="space-y-3 rounded-lg border border-slate-200 bg-white p-3">
                <div className="flex flex-wrap items-center gap-3">
                    {imagePreview ? (
                        <img
                            src={imagePreview}
                            alt="Preview foto obat"
                            style={{ objectPosition: `${crop.x}% ${crop.y}%` }}
                            className="size-16 shrink-0 rounded-lg border border-slate-300 bg-slate-50 object-cover"
                        />
                    ) : (
                        <div className="flex size-16 shrink-0 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 text-slate-500">
                            <ImagePlus className="size-5" aria-hidden="true" />
                        </div>
                    )}

                    <div className="min-w-0 flex-1 space-y-1">
                        <Input
                            id="prod_image"
                            ref={fileInputRef}
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={onImageChange}
                            className="h-9 text-xs"
                        />
                        <p className="text-xs text-slate-600">
                            Format JPG, PNG, atau WEBP (maks. 2 MB).
                        </p>
                    </div>

                    {imagePreview && (
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={onRemoveImage}
                            aria-label="Hapus foto obat"
                            className="h-9 gap-1 border-red-200 text-xs text-red-700 hover:bg-red-50"
                        >
                            <X className="size-3.5" aria-hidden="true" />
                            <span>Hapus</span>
                        </Button>
                    )}
                </div>

                {imagePreview && (
                    <div className="grid gap-3 border-t border-slate-100 pt-2.5 sm:grid-cols-2">
                        <div className="space-y-1">
                            <div className="flex items-center justify-between text-xs text-slate-700">
                                <label htmlFor="crop_x" className="font-medium">
                                    Posisi Kiri / Kanan
                                </label>
                                <span className="font-mono text-slate-600">
                                    {crop.x}%
                                </span>
                            </div>
                            <input
                                id="crop_x"
                                type="range"
                                min={0}
                                max={100}
                                value={crop.x}
                                onChange={(e) =>
                                    onCropChange({
                                        ...crop,
                                        x: Number(e.target.value),
                                    })
                                }
                                className="w-full accent-teal-700"
                            />
                        </div>

                        <div className="space-y-1">
                            <div className="flex items-center justify-between text-xs text-slate-700">
                                <label htmlFor="crop_y" className="font-medium">
                                    Posisi Atas / Bawah
                                </label>
                                <span className="font-mono text-slate-600">
                                    {crop.y}%
                                </span>
                            </div>
                            <input
                                id="crop_y"
                                type="range"
                                min={0}
                                max={100}
                                value={crop.y}
                                onChange={(e) =>
                                    onCropChange({
                                        ...crop,
                                        y: Number(e.target.value),
                                    })
                                }
                                className="w-full accent-teal-700"
                            />
                        </div>
                    </div>
                )}
            </div>

            <InputError message={error} />
        </div>
    );
}
