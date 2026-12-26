import { getRandomBytes } from 'expo-crypto';
import {
  generateInviteCode,
  getStoredInviteCode,
  INVITE_CODE_ALPHABET,
  readStoredInviteCode,
} from '../../utils/inviteCodes';

describe('generateInviteCode', () => {
  it('generates 6-character codes from the unambiguous alphabet', () => {
    const allowed = new RegExp(`^[${INVITE_CODE_ALPHABET}]{6}$`);
    for (let i = 0; i < 2000; i++) {
      expect(generateInviteCode()).toMatch(allowed);
    }
  });

  it('never uses lookalike characters', () => {
    expect(INVITE_CODE_ALPHABET).not.toMatch(/[01OIL]/);
    expect(INVITE_CODE_ALPHABET).toHaveLength(31);
  });

  it('rejects biased bytes instead of wrapping them with modulo', () => {
    (getRandomBytes as jest.Mock)
      .mockReturnValueOnce(new Uint8Array([248, 255, 0, 250, 30, 1, 2, 3, 4, 5, 6, 7]));
    expect(generateInviteCode()).toBe('A9BCDE');
  });
});

describe('getStoredInviteCode', () => {
  it('returns the stored code for the matching challenge', () => {
    expect(getStoredInviteCode({ challenge: { id: 'c1', inviteCode: 'XYZ234' } }, 'c1')).toBe('XYZ234');
  });

  it.each([
    null,
    'text',
    {},
    { challenge: null },
    { challenge: { id: 'c2', inviteCode: 'XYZ234' } },
    { challenge: { id: 'c1', inviteCode: '' } },
    { challenge: { id: 'c1', inviteCode: 123 } },
    { challenge: { id: 'c1' } },
  ])('ignores %p', body => {
    expect(getStoredInviteCode(body, 'c1')).toBeNull();
  });

  it('returns null when the response body cannot be parsed', async () => {
    await expect(
      readStoredInviteCode({ json: () => Promise.reject(new SyntaxError('empty')) }, 'c1')
    ).resolves.toBeNull();
  });
});
