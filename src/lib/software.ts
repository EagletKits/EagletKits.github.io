/**
 * Eaglets Code: the block and Python programming app for the kit.
 *
 * Every fact about the current release lives here, so the download page and
 * the homepage can never disagree. To publish a new version:
 *
 *   1. In the eaglets-code repository, bump the version, run `npm run dist`,
 *      and publish a GitHub Release with the three installers and
 *      SHA256SUMS.txt (see that repository's README).
 *   2. Update RELEASE below from the release page: version, date, byte sizes
 *      and SHA-256 sums. Copy the sums from SHA256SUMS.txt, never by hand.
 *   3. If it has now run on a real V6 robot, set `earlyRelease` to false.
 *
 * The installers are hosted as GitHub Release assets because each is over
 * GitHub's 100 MB file limit for a Pages repository.
 */

export const SOFTWARE_NAME = 'Eaglets Code';
export const SOURCE_REPO = 'https://github.com/EagletKits/eaglets-code';

export interface Download {
  platform: 'mac-arm64' | 'mac-x64' | 'windows';
  label: string;
  /** Who should pick this one. */
  detail: string;
  file: string;
  bytes: number;
  sha256: string;
}

export const RELEASE = {
  version: '1.2.0',
  /** ISO date the release was published. */
  date: '2026-12-29',
  /**
   * True until the app has driven a real Eaglets V6 robot. Shown as a notice
   * on the download page. Version 1.1.0 ran on a real Raspberry
   * Pi Pico (installer, connect, Shell, Run/Stop, files, reconnect), but the
   * V6.2 board has not been built.
   */
  earlyRelease: true,
  downloads: [
    {
      platform: 'mac-arm64',
      label: 'Mac with Apple silicon',
      detail: 'M1 and later',
      file: 'Eaglets-Code-1.2.0-mac-arm64.dmg',
      bytes: 121_407_067,
      sha256: 'f8035670886b5fba0cab5ec1dd35c26bd3cee9718a8103993f34ed7114768ff6',
    },
    {
      platform: 'mac-x64',
      label: 'Mac with Intel',
      detail: 'Older Macs',
      file: 'Eaglets-Code-1.2.0-mac-x64.dmg',
      bytes: 128_583_530,
      sha256: '9a4dfb1d84645d6d9085798d9d265a951d9750e74b7ddf877e4bad1479a1ed09',
    },
    {
      platform: 'windows',
      label: 'Windows',
      detail: 'Windows 10 and 11, 64-bit',
      file: 'Eaglets-Code-1.2.0-win-x64.exe',
      bytes: 122_664_075,
      sha256: '42f3b3ba1e00e9421ad3dc65c7464221ab0db43bd8bad8a1f7bea413349acbb2',
    },
  ] satisfies Download[],
} as const;

export const releaseUrl = `${SOURCE_REPO}/releases/tag/v${RELEASE.version}`;
export const downloadUrl = (d: Download) => `${SOURCE_REPO}/releases/download/v${RELEASE.version}/${d.file}`;
export const checksumsUrl = `${SOURCE_REPO}/releases/download/v${RELEASE.version}/SHA256SUMS.txt`;
export const docUrl = (path: string) => `${SOURCE_REPO}/blob/v${RELEASE.version}/${path}`;

export const formatMB = (bytes: number) => `${Math.round(bytes / 1_000_000)} MB`;
export const releaseDate = new Intl.DateTimeFormat('en-US', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'America/Chicago',
}).format(new Date(`${RELEASE.date}T12:00:00-06:00`));
