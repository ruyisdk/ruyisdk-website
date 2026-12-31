const SEMVER_RE = /^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?(?:\+.*)?$/i;
const DIGITS_RE = /^\d+$/;

function parseSemver(version) {
  if (typeof version !== 'string') return null;
  const match = SEMVER_RE.exec(version.trim());
  if (!match) return null;

  return {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
    prerelease: match[4] ? match[4].split('.') : [],
  };
}

function compareSemver(a, b) {
  const parsedA = parseSemver(a);
  const parsedB = parseSemver(b);
  if (!parsedA || !parsedB) return null;

  if (parsedA.major !== parsedB.major) return parsedA.major > parsedB.major ? 1 : -1;
  if (parsedA.minor !== parsedB.minor) return parsedA.minor > parsedB.minor ? 1 : -1;
  if (parsedA.patch !== parsedB.patch) return parsedA.patch > parsedB.patch ? 1 : -1;

  const preA = parsedA.prerelease;
  const preB = parsedB.prerelease;
  if (preA.length === 0 && preB.length === 0) return 0;
  if (preA.length === 0) return 1;
  if (preB.length === 0) return -1;

  const len = Math.min(preA.length, preB.length);
  for (let i = 0; i < len; i++) {
    const idA = preA[i];
    const idB = preB[i];
    if (idA === idB) continue;

    const numA = DIGITS_RE.test(idA);
    const numB = DIGITS_RE.test(idB);
    if (numA && numB) {
      const diff = Number(idA) - Number(idB);
      if (diff !== 0) return diff > 0 ? 1 : -1;
      continue;
    }
    if (numA !== numB) {
      return numA ? -1 : 1;
    }
    return idA > idB ? 1 : -1;
  }

  if (preA.length === preB.length) return 0;
  return preA.length > preB.length ? 1 : -1;
}

function hasUsableDownloadUrls(downloadUrls) {
  if (!downloadUrls || typeof downloadUrls !== 'object' || Array.isArray(downloadUrls)) {
    return false;
  }
  return Object.values(downloadUrls).some(
    (urls) =>
      Array.isArray(urls) &&
      urls.some((url) => typeof url === 'string' && url.trim().length > 0),
  );
}

function shouldOverwriteReleaseSnapshot(localData, remoteData) {
  const remoteChannels = remoteData?.channels;
  if (!remoteChannels || typeof remoteChannels !== 'object') {
    return false;
  }

  const remoteEntries = Object.entries(remoteChannels);
  if (remoteEntries.length === 0) {
    return false;
  }

  const hasValidRemoteChannel = remoteEntries.some(
    ([, remoteChannel]) =>
      remoteChannel &&
      typeof remoteChannel === 'object' &&
      Boolean(parseSemver(remoteChannel.version)) &&
      hasUsableDownloadUrls(remoteChannel.download_urls),
  );
  if (!hasValidRemoteChannel) {
    return false;
  }

  const localChannels = localData?.channels;
  if (!localChannels || typeof localChannels !== 'object') {
    return true;
  }

  for (const [channelName, localChannel] of Object.entries(localChannels)) {
    const hasLocalVersion =
      localChannel && typeof localChannel === 'object' && Boolean(parseSemver(localChannel.version));
    if (hasLocalVersion && !Object.prototype.hasOwnProperty.call(remoteChannels, channelName)) {
      return false;
    }
  }

  for (const [channelName, remoteChannel] of remoteEntries) {
    const localChannel = localChannels[channelName];
    const hasLocalVersion =
      localChannel && typeof localChannel === 'object' && Boolean(parseSemver(localChannel.version));

    if (!remoteChannel || typeof remoteChannel !== 'object') {
      if (hasLocalVersion) return false;
      continue;
    }

    if (!parseSemver(remoteChannel.version) || !hasUsableDownloadUrls(remoteChannel.download_urls)) {
      if (hasLocalVersion) return false;
      continue;
    }

    if (!hasLocalVersion) {
      continue;
    }

    const cmp = compareSemver(remoteChannel.version, localChannel.version);
    if (cmp !== null && cmp < 0) {
      return false;
    }
  }

  return true;
}

module.exports = {
  parseSemver,
  compareSemver,
  shouldOverwriteReleaseSnapshot,
};
