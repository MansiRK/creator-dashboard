"use client";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  useRef,
  useState,
  type ChangeEvent,
  type SubmitEvent,
} from "react";
import { createAccount, isUsernameTaken } from "@/lib/store";
import CropPhotoStep, { type SourcePhoto } from "./CropPhotoStep";
import FieldError from "./FieldError";

type ProfileStepProps = {
  contact: string;
  // Null when signing up with a mobile number.
  password: string | null;
  titleId: string;
};

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const PHOTO_TYPES = ["image/png", "image/jpeg"];

// UI only: the design's sample username, plus accounts in this browser.
const TAKEN_USERNAMES = ["aanya"];

const LABEL = "block text-[13px] leading-[16px] font-medium text-[#5F5F69]";
const INPUT =
  "mt-[6px] h-[56px] w-full rounded-[8px] border border-[#E3E2E6] px-[16px] text-[16px] text-[#383444] outline-none placeholder:text-[#71717A] focus:border-[#A1A1AA] aria-invalid:border-[#E04F4A] aria-invalid:focus:border-[#E04F4A]";

const toUsername = (value: string) =>
  value.toLowerCase().replace(/[^a-z0-9._]/g, "");

const getSuggestions = (username: string, lastName: string) => {
  const last = toUsername(lastName);
  return [
    last ? `${username}.${last}` : `${username}.official`,
    last ? `${username}_${last[0]}` : `${username}_1`,
    `its${username}`,
  ];
};

const readPhoto = async (file: File): Promise<SourcePhoto> => {
  const src = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
  const image = new window.Image();
  image.src = src;
  await image.decode();
  return { src, width: image.naturalWidth, height: image.naturalHeight };
};

const ProfileStep = ({ contact, password, titleId }: ProfileStepProps) => {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [isTaken, setIsTaken] = useState(false);
  const [photo, setPhoto] = useState<string | null>(null);
  const [photoToCrop, setPhotoToCrop] = useState<SourcePhoto | null>(null);
  const [photoError, setPhotoError] = useState("");

  const isComplete =
    firstName.trim() !== "" &&
    lastName.trim() !== "" &&
    /[a-z0-9]/.test(username);

  const updateUsername = (value: string) => {
    setUsername(toUsername(value));
    setIsTaken(false);
  };

  const handlePhotoChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    // Reset so that picking the same file again still fires a change event.
    input.value = "";
    if (!file) return;

    if (!PHOTO_TYPES.includes(file.type)) {
      setPhotoError("This file isn't supported. Please use a PNG or JPG under 5MB.");
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      setPhotoError("This file is too large. Please use a PNG or JPG under 5MB.");
      return;
    }
    try {
      setPhotoToCrop(await readPhoto(file));
      setPhotoError("");
    } catch {
      setPhotoError("This file can't be opened. Please use a PNG or JPG under 5MB.");
    }
  };

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (TAKEN_USERNAMES.includes(username) || isUsernameTaken(username)) {
      setIsTaken(true);
      return;
    }
    if (!photo) {
      setPhotoError("Please add a profile photo.");
      return;
    }
    createAccount({
      contact,
      password,
      profile: {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        username,
        photo,
        contact,
      },
    });
    router.push("/website");
  };

  if (photoToCrop) {
    return (
      <CropPhotoStep
        photo={photoToCrop}
        titleId={titleId}
        onCancel={() => setPhotoToCrop(null)}
        onSave={(croppedSrc) => {
          setPhoto(croppedSrc);
          setPhotoToCrop(null);
        }}
      />
    );
  }

  const openFilePicker = () => fileInputRef.current?.click();

  return (
    <div className="px-[24px] py-[32px] sm:px-[39px] sm:pt-[45px] sm:pb-[48px]">
      <h2
        id={titleId}
        className="text-center text-[28px] leading-[40px] font-bold text-[#383444]"
      >
        Complete your profile
      </h2>
      <p className="mt-[21px] text-center text-[14px] leading-[20px] text-[#6C6C75]">
        This is how fans will see you.
      </p>

      <form onSubmit={handleSubmit} className="mt-[22px]">
        <input
          ref={fileInputRef}
          type="file"
          accept={PHOTO_TYPES.join(",")}
          onChange={handlePhotoChange}
          hidden
        />
        {photo ? (
          <>
            <Image
              src={photo}
              alt="Your profile photo"
              width={86}
              height={86}
              unoptimized
              className="mx-auto rounded-full"
            />
            <button
              type="button"
              onClick={openFilePicker}
              className="mx-auto mt-[8px] block cursor-pointer text-[13px] leading-[16px] font-medium text-[#5F5F69] underline underline-offset-2 hover:text-[#383444]"
            >
              Replace Photo
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={openFilePicker}
            aria-label="Upload a profile photo"
            aria-describedby={photoError ? "photo-error" : undefined}
            className={`relative mx-auto flex size-[90px] cursor-pointer items-center justify-center rounded-full bg-[#D9D9D9] ${
              photoError ? "shadow-[inset_0_0_0_2px_#E5484D]" : ""
            }`}
          >
            <Image src="/images/icons/user-01.png" alt="" width={45} height={45} unoptimized />
            <span className="absolute right-0 bottom-0 flex size-[22px] items-center justify-center rounded-full bg-[#383444] text-white">
              <PlusIcon />
            </span>
          </button>
        )}
        {photoError && (
          <FieldError
            id="photo-error"
            message={photoError}
            className="mt-[24px] justify-center text-[12px]! text-[#B4383C]!"
          />
        )}

        <div className="mt-[24px] flex gap-[12px]">
          <div className="min-w-0 flex-1">
            <label htmlFor="first-name" className={LABEL}>
              First Name
            </label>
            <input
              id="first-name"
              autoComplete="given-name"
              autoFocus
              placeholder="First name"
              value={firstName}
              onChange={(event) => setFirstName(event.target.value)}
              className={INPUT}
            />
          </div>
          <div className="min-w-0 flex-1">
            <label htmlFor="last-name" className={LABEL}>
              Last Name
            </label>
            <input
              id="last-name"
              autoComplete="family-name"
              placeholder="Last name"
              value={lastName}
              onChange={(event) => setLastName(event.target.value)}
              className={INPUT}
            />
          </div>
        </div>

        <label htmlFor="username" className={`${LABEL} mt-[24px]`}>
          Username
        </label>
        <input
          id="username"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={30}
          placeholder="Choose a username"
          value={username}
          onChange={(event) => updateUsername(event.target.value)}
          aria-invalid={isTaken}
          aria-describedby={isTaken ? "username-error" : "username-url"}
          className={INPUT}
        />
        {isTaken && (
          <>
            <FieldError
              id="username-error"
              message="This username is already taken."
              className="mt-[7px] text-[12px]!"
            />
            <div className="mt-[4px] flex flex-wrap gap-[8px] text-[12px] leading-[16px]">
              <span className="text-[#71717A]">Try:</span>
              {getSuggestions(username, lastName).map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => updateUsername(suggestion)}
                  className="h-[22px] max-w-full cursor-pointer truncate rounded-full bg-[#F1F1F4] px-[10px] font-medium text-[#383444] hover:bg-[#E5E5E8]"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </>
        )}

        <p
          id="username-url"
          className="mt-[24px] truncate text-center text-[12px] leading-[16px] text-[#71717A]"
        >
          creators.app/{username || "username"}
        </p>

        <button
          type="submit"
          disabled={!isComplete || photoError !== ""}
          className={`mt-[25px] h-[48px] w-full rounded-[8px] text-[16px] font-medium ${
            !isComplete
              ? "cursor-not-allowed bg-[#E5E5E8] text-[#A8A8B0]"
              : photoError
                ? "cursor-not-allowed bg-[#8B8B94] text-white"
                : photo
                  ? "cursor-pointer bg-[#5B2EFF] text-white"
                  : "cursor-pointer bg-[#18171D] text-white"
          }`}
        >
          Continue
        </button>
      </form>
    </div>
  );
};

const PlusIcon = () => (
  <svg aria-hidden="true" width="8" height="8" viewBox="0 0 8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
    <path d="M4 1v6M1 4h6" />
  </svg>
);

export default ProfileStep;
