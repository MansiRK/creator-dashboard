"use client";
import Image from "next/image";
import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

export type SourcePhoto = {
  src: string;
  width: number;
  height: number;
};

type CropPhotoStepProps = {
  photo: SourcePhoto;
  titleId: string;
  onCancel: () => void;
  onSave: (croppedSrc: string) => void;
};

type Offset = { x: number; y: number };

// Offsets and sizes are fractions of the square frame, so the maths is the
// same at every screen size. The circle is 280px wide in a 376px frame.
const CIRCLE = 280 / 376;
const MAX_ZOOM = 3;
const OUTPUT_SIZE = 512;
const KEY_STEP = 0.02;

const ARROW_KEYS: Record<string, Offset> = {
  ArrowLeft: { x: -KEY_STEP, y: 0 },
  ArrowRight: { x: KEY_STEP, y: 0 },
  ArrowUp: { x: 0, y: -KEY_STEP },
  ArrowDown: { x: 0, y: KEY_STEP },
};

const CropPhotoStep = ({
  photo,
  titleId,
  onCancel,
  onSave,
}: CropPhotoStepProps) => {
  const frameRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const lastPointer = useRef<Offset | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState<Offset>({ x: 0, y: 0 });

  // At zoom 1 the photo's shorter side exactly fills the frame.
  const shortSide = Math.min(photo.width, photo.height);
  const width = (photo.width / shortSide) * zoom;
  const height = (photo.height / shortSide) * zoom;

  // Keeps the circle fully covered by the photo.
  const clamp = (value: number, size: number) => {
    const limit = (size - CIRCLE) / 2;
    return Math.min(limit, Math.max(-limit, value));
  };
  const x = clamp(offset.x, width);
  const y = clamp(offset.y, height);

  const moveBy = (delta: Offset) => {
    setOffset((current) => ({
      x: clamp(clamp(current.x, width) + delta.x, width),
      y: clamp(clamp(current.y, height) + delta.y, height),
    }));
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    lastPointer.current = { x: event.clientX, y: event.clientY };
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!lastPointer.current || !frameRef.current) return;
    const frameSize = frameRef.current.clientWidth;
    moveBy({
      x: (event.clientX - lastPointer.current.x) / frameSize,
      y: (event.clientY - lastPointer.current.y) / frameSize,
    });
    lastPointer.current = { x: event.clientX, y: event.clientY };
  };

  const stopDragging = () => {
    lastPointer.current = null;
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const delta = ARROW_KEYS[event.key];
    if (!delta) return;
    event.preventDefault();
    moveBy(delta);
  };

  const handleZoom = (nextZoom: number) => {
    // Scale the offset too, so zooming keeps the same point centred.
    setOffset({ x: (x * nextZoom) / zoom, y: (y * nextZoom) / zoom });
    setZoom(nextZoom);
  };

  const handleSave = () => {
    const canvas = document.createElement("canvas");
    canvas.width = OUTPUT_SIZE;
    canvas.height = OUTPUT_SIZE;
    const context = canvas.getContext("2d");
    if (!context || !imageRef.current) return;

    const pixelsPerFrame = shortSide / zoom;
    const cropSize = CIRCLE * pixelsPerFrame;
    context.fillStyle = "#FFFFFF";
    context.fillRect(0, 0, OUTPUT_SIZE, OUTPUT_SIZE);
    context.drawImage(
      imageRef.current,
      photo.width / 2 - x * pixelsPerFrame - cropSize / 2,
      photo.height / 2 - y * pixelsPerFrame - cropSize / 2,
      cropSize,
      cropSize,
      0,
      0,
      OUTPUT_SIZE,
      OUTPUT_SIZE,
    );
    onSave(canvas.toDataURL("image/jpeg", 0.9));
  };

  return (
    <div className="p-[24px] sm:p-[31px]">
      <h2
        id={titleId}
        className="text-center text-[22px] leading-[28px] font-bold text-[#383444]"
      >
        Crop your photo
      </h2>
      <p className="mt-[20px] text-center text-[13px] leading-[16px] text-[#6C6C75]">
        For best results, use a PNG or JPG image at least 300 × 300px.
      </p>

      <div
        ref={frameRef}
        role="group"
        tabIndex={0}
        aria-label="Photo position. Drag, or use the arrow keys, to move the photo."
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={stopDragging}
        onPointerCancel={stopDragging}
        onKeyDown={handleKeyDown}
        className="relative mt-[20px] aspect-square w-full cursor-grab touch-none overflow-hidden rounded-[12px] bg-[#18171D] select-none active:cursor-grabbing"
      >
        <Image
          ref={imageRef}
          src={photo.src}
          alt="Your photo"
          width={photo.width}
          height={photo.height}
          unoptimized
          draggable={false}
          className="absolute max-w-none"
          style={{
            width: `${width * 100}%`,
            height: `${height * 100}%`,
            left: `${(0.5 + x - width / 2) * 100}%`,
            top: `${(0.5 + y - height / 2) * 100}%`,
          }}
        />
        {/* The oversized shadow dims everything outside the circle. */}
        <div
          className="pointer-events-none absolute inset-0 m-auto aspect-square rounded-full border-2 border-white shadow-[0_0_0_999px_rgba(0,0,0,0.4)]"
          style={{ width: `${CIRCLE * 100}%` }}
        />
      </div>

      <div className="mt-[20px] flex h-[20px] items-center gap-[14px]">
        <Image src="/images/icons/Image.png" alt="" width={16} height={16} unoptimized />
        <input
          type="range"
          aria-label="Zoom"
          min={1}
          max={MAX_ZOOM}
          step={0.01}
          value={zoom}
          onChange={(event) => handleZoom(Number(event.target.value))}
          className="h-[18px] min-w-0 flex-1 cursor-pointer appearance-none bg-transparent [&::-moz-range-thumb]:size-[18px] [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-[#D4D4D4] [&::-moz-range-track]:h-[3px] [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-[#E5E5E8] [&::-webkit-slider-runnable-track]:h-[3px] [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-[#E5E5E8] [&::-webkit-slider-thumb]:-mt-[7.5px] [&::-webkit-slider-thumb]:size-[18px] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[#D4D4D4]"
        />
        <Image src="/images/icons/Image.png" alt="" width={20} height={20} unoptimized />
      </div>

      <div className="mt-[20px] flex gap-[12px] text-[14px] font-medium">
        <button
          type="button"
          onClick={onCancel}
          className="h-[48px] flex-[158] cursor-pointer rounded-[8px] text-[#5F5F69] hover:bg-[#F5F5F6]"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleSave}
          className="h-[48px] flex-[206] cursor-pointer rounded-[8px] bg-[#18171D] text-white"
        >
          Save Photo
        </button>
      </div>
    </div>
  );
};

export default CropPhotoStep;
