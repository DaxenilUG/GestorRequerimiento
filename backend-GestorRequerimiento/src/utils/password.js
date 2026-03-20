import crypto from "crypto";

export const hashPassword = (plainPassword) => {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(plainPassword, salt, 64).toString("hex");

  return `${salt}:${hash}`;
};

export const comparePassword = (plainPassword, storedHash) => {
  if (!plainPassword || !storedHash || !storedHash.includes(":")) {
    return false;
  }

  const [salt, originalHash] = storedHash.split(":");
  const derivedHash = crypto
    .scryptSync(plainPassword, salt, 64)
    .toString("hex");

  return crypto.timingSafeEqual(
    Buffer.from(originalHash, "hex"),
    Buffer.from(derivedHash, "hex")
  );
};
