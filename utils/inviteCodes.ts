import { getRandomBytes } from 'expo-crypto';

export const INVITE_CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const INVITE_CODE_LENGTH = 6;

const UNBIASED_BYTE_LIMIT =
  Math.floor(256 / INVITE_CODE_ALPHABET.length) * INVITE_CODE_ALPHABET.length;

export function generateInviteCode(): string {
  let code = '';
  while (code.length < INVITE_CODE_LENGTH) {
    const bytes = getRandomBytes(INVITE_CODE_LENGTH * 2);
    for (const byte of bytes) {
      if (byte >= UNBIASED_BYTE_LIMIT) continue;
      code += INVITE_CODE_ALPHABET[byte % INVITE_CODE_ALPHABET.length];
      if (code.length === INVITE_CODE_LENGTH) break;
    }
  }
  return code;
}

export function getStoredInviteCode(body: unknown, challengeId: string): string | null {
  if (!body || typeof body !== 'object') return null;
  const challenge = (body as { challenge?: unknown }).challenge;
  if (!challenge || typeof challenge !== 'object') return null;
  const { id, inviteCode } = challenge as { id?: unknown; inviteCode?: unknown };
  if (id !== challengeId) return null;
  return typeof inviteCode === 'string' && inviteCode.length > 0 ? inviteCode : null;
}

export async function readStoredInviteCode(
  response: { json: () => Promise<unknown> },
  challengeId: string
): Promise<string | null> {
  try {
    return getStoredInviteCode(await response.json(), challengeId);
  } catch {
    return null;
  }
}
