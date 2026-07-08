"use client";
import Cookies from "js-cookie";
import { AUTH_TOKEN_KEY, USER_EMAIL_KEY, REFRESH_TOKEN_KEY } from "./constants";

// Convert string key → CryptoKey
async function getCryptoKey() {
  const keyData = new TextEncoder().encode(
    process.env.NEXT_PUBLIC_ENCRYPTION_KEY!,
  );
  return await window.crypto.subtle.importKey(
    "raw",
    await crypto.subtle.digest("SHA-256", keyData),
    "AES-GCM",
    false,
    ["encrypt", "decrypt"],
  );
}

// Encrypt using AES-GCM
async function encrypt(value: string): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await getCryptoKey();

  const encoded = new TextEncoder().encode(value);
  const encrypted = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    encoded,
  );

  const payload = new Uint8Array(iv.byteLength + encrypted.byteLength);
  payload.set(iv, 0);
  payload.set(new Uint8Array(encrypted), iv.byteLength);

  return btoa(String.fromCharCode(...payload));
}

// Decrypt AES-GCM
async function decrypt(encryptedValue: string): Promise<string | null> {
  try {
    const raw = Uint8Array.from(atob(encryptedValue), (c) => c.charCodeAt(0));

    const iv = raw.slice(0, 12);
    const cipherText = raw.slice(12);

    const key = await getCryptoKey();

    const decrypted = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv },
      key,
      cipherText,
    );

    return new TextDecoder().decode(decrypted);
  } catch (e) {
    console.error("Decryption failed:", e);
    return null;
  }
}

/* ------------------------------------------------------------
    PUBLIC FUNCTIONS (names unchanged)
------------------------------------------------------------- */

export const setAuthToken = (
  key: string,
  token: string | undefined,
  remember = false,
) => {
  if (!token) {
    console.error("setAuthToken: Token is empty!");
    return;
  }

  const isSecure = window.location.protocol === "https:";
  const expiresDays = remember ? 30 : 7;

  Cookies.set(key, token, {
    expires: expiresDays,
    secure: isSecure, // Only true if https
    sameSite: "Lax", // Relaxed from Strict to ensure it works more broadly during dev
  });
};

export const getAuthToken = (Key: string) => {
  return Cookies.get(Key) || undefined;
};

export const removeAuthToken = async (key: string) => {
  await Cookies.remove(key);
};

export const setSecureCookie = async (
  key: string,
  value: string,
  remember = false,
) => {
  try {
    if (!value) return;

    let finalValue = value;

    if (typeof window !== "undefined" && window.crypto?.subtle) {
      try {
        finalValue = await encrypt(value);
      } catch (e) {
        console.warn("Encryption failed, failing back to base64", e);
        finalValue = btoa(value);
      }
    } else {
      finalValue = btoa(value);
    }

    const expiresDays = remember ? 30 : 7;
    const isSecure = window.location.protocol === "https:";

    Cookies.set(key, finalValue, {
      expires: expiresDays,
      secure: isSecure,
      sameSite: "Strict",
    });
  } catch (error) {
    console.error("Error setting secure cookie:", error);
  }
};

export const getSecureCookie = async (key: string): Promise<string | null> => {
  try {
    const value = Cookies.get(key);
    if (!value) return null;

    if (typeof window !== "undefined" && window.crypto?.subtle) {
      const decrypted = await decrypt(value);
      if (decrypted) return decrypted;
    }

    try {
      return atob(value);
    } catch (e) {
      console.error(e);
      return null;
    }
  } catch (error) {
    console.error("Error getting secure cookie:", error);
    return null;
  }
};

export const removeSecureCookie = async (key: string) => {
  await Cookies.remove(key);
};

export const removeAllAuthCookies = async () => {
  await removeAuthToken(AUTH_TOKEN_KEY);
  await removeAuthToken(REFRESH_TOKEN_KEY);
  await removeSecureCookie(USER_EMAIL_KEY);
};
