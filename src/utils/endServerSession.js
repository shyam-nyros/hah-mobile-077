import {Platform} from 'react-native';

// Device details sent with every API call, shown in "Logged-in Devices"
// (backend utils/user_sessions.js).
const deviceName = () => {
  const c = Platform.constants || {};
  if (Platform.OS === 'android') {
    const model = [c.Brand, c.Model].filter(Boolean).join(' ');
    return [model || 'Android phone', c.Release && `(Android ${c.Release})`]
      .filter(Boolean)
      .join(' ');
  }
  const kind = c.interfaceIdiom === 'pad' ? 'iPad' : 'iPhone';
  return [kind, c.osVersion && `(iOS ${c.osVersion})`].filter(Boolean).join(' ');
};

// Header values must be plain ASCII - Android's HTTP client (okhttp) throws
// on anything else, which would fail the whole request
const asciiHeader = value =>
  String(value || '')
    .replace(/[^\x20-\x7E]/g, '')
    .trim()
    .slice(0, 60);

export const DEVICE_HEADERS = {
  'X-Client-Platform': Platform.OS,
  'X-Device-Name': asciiHeader(deviceName()),
};

// Removes this device from the account's Logged-in Devices list on logout.
// Delayed so utils/userActivity.js can send its last events with the token
// first; failures (e.g. a logout caused by a 401) are ignored.
export const endServerSession = token => {
  if (!token) {
    return;
  }
  // Required here (not at the top) - rootApiSlice imports authSlice, which
  // imports this file
  const {API_BASE_URL} = require('../store/rootApiSlice');
  setTimeout(() => {
    fetch(`${API_BASE_URL}/api/user/logout`, {
      method: 'POST',
      headers: {Authorization: `Bearer ${token}`, ...DEVICE_HEADERS},
    }).catch(() => {});
  }, 3000);
};
