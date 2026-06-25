
// Helper to convert ArrayBuffer to Base64
const arrayBufferToBase64 = (buffer: ArrayBuffer): string => {
  let binary = '';
  const bytes = new Uint8Array(buffer);
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return window.btoa(binary);
};

// Helper to convert Base64 to ArrayBuffer
const base64ToArrayBuffer = (base64: string): ArrayBuffer => {
  const binary_string = window.atob(base64);
  const len = binary_string.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary_string.charCodeAt(i);
  }
  return bytes.buffer;
};

export const cryptoService = {
  // 1. Generate RSA Key Pair (Identity Keys)
  generateKeyPair: async (): Promise<{ publicKey: string; privateKey: string }> => {
    const keyPair = await window.crypto.subtle.generateKey(
      {
        name: "RSA-OAEP",
        modulusLength: 2048,
        publicExponent: new Uint8Array([1, 0, 1]),
        hash: "SHA-256",
      },
      true,
      ["encrypt", "decrypt"]
    );

    const exportedPublic = await window.crypto.subtle.exportKey("spki", keyPair.publicKey);
    const exportedPrivate = await window.crypto.subtle.exportKey("pkcs8", keyPair.privateKey);

    return {
      publicKey: arrayBufferToBase64(exportedPublic),
      privateKey: arrayBufferToBase64(exportedPrivate),
    };
  },

  // 2. Encrypt Message (Hybrid: AES-GCM for content, RSA-OAEP for key)
  encryptMessage: async (text: string, recipientPublicKeyB64: string): Promise<{
    encryptedContent: string;
    encryptedKey: string;
    iv: string;
  }> => {
    // A. Import Recipient's Public Key
    const pubKeyBuffer = base64ToArrayBuffer(recipientPublicKeyB64);
    const importedPubKey = await window.crypto.subtle.importKey(
      "spki",
      pubKeyBuffer,
      { name: "RSA-OAEP", hash: "SHA-256" },
      true,
      ["encrypt"]
    );

    // B. Generate a random One-Time AES Key
    const aesKey = await window.crypto.subtle.generateKey(
      { name: "AES-GCM", length: 256 },
      true,
      ["encrypt", "decrypt"]
    );

    // C. Encrypt the Text with AES Key
    const iv = window.crypto.getRandomValues(new Uint8Array(12));
    const encoder = new TextEncoder();
    const encodedText = encoder.encode(text);
    
    const encryptedContentBuffer = await window.crypto.subtle.encrypt(
      { name: "AES-GCM", iv: iv },
      aesKey,
      encodedText
    );

    // D. Encrypt the AES Key with RSA Public Key
    const exportedAesKey = await window.crypto.subtle.exportKey("raw", aesKey);
    const encryptedKeyBuffer = await window.crypto.subtle.encrypt(
      { name: "RSA-OAEP" },
      importedPubKey,
      exportedAesKey
    );

    return {
      encryptedContent: arrayBufferToBase64(encryptedContentBuffer),
      encryptedKey: arrayBufferToBase64(encryptedKeyBuffer),
      iv: arrayBufferToBase64(iv),
    };
  },

  // 3. Decrypt Message
  decryptMessage: async (
    encryptedContentB64: string,
    encryptedKeyB64: string,
    ivB64: string,
    myPrivateKeyB64: string
  ): Promise<string> => {
    try {
      // A. Import My Private Key
      const privKeyBuffer = base64ToArrayBuffer(myPrivateKeyB64);
      const importedPrivKey = await window.crypto.subtle.importKey(
        "pkcs8",
        privKeyBuffer,
        { name: "RSA-OAEP", hash: "SHA-256" },
        true,
        ["decrypt"]
      );

      // B. Decrypt the AES Key using RSA Private Key
      const encryptedKeyBuffer = base64ToArrayBuffer(encryptedKeyB64);
      const rawAesKeyBuffer = await window.crypto.subtle.decrypt(
        { name: "RSA-OAEP" },
        importedPrivKey,
        encryptedKeyBuffer
      );

      // C. Import the decrypted AES Key
      const importedAesKey = await window.crypto.subtle.importKey(
        "raw",
        rawAesKeyBuffer,
        { name: "AES-GCM" },
        true,
        ["decrypt"]
      );

      // D. Decrypt the Content
      const encryptedContentBuffer = base64ToArrayBuffer(encryptedContentB64);
      const iv = base64ToArrayBuffer(ivB64);

      const decryptedBuffer = await window.crypto.subtle.decrypt(
        { name: "AES-GCM", iv: new Uint8Array(iv) },
        importedAesKey,
        encryptedContentBuffer
      );

      const decoder = new TextDecoder();
      return decoder.decode(decryptedBuffer);
    } catch (error) {
      console.error("Decryption failed:", error);
      return "⚠️ Decryption Error: Key mismatch or corrupted data.";
    }
  }
};
