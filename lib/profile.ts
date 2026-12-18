"use client";
import { useCurrentAccount } from "./store";

export type Profile = {
  firstName: string;
  lastName: string;
  username: string;
  photo: string;
  // The email or mobile number used to sign up.
  contact: string;
};

// The logged-in person's profile, or null to show the design's sample person.
export const useProfile = (): Profile | null => useCurrentAccount()?.profile ?? null;
