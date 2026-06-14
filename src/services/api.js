import { getUserToken } from '../firebase/auth';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:4000';

async function authFetch(path, options) {
  const opts = options || {};
  const token = await getUserToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(opts.headers || {})
  };
  if (token) {
    headers['Authorization'] = 'Bearer ' + token;
  }
  const res = await fetch(API_URL + path, { ...opts, headers });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'API error');
  return data;
}

export const getSensorHistory = (systemId, range) =>
  authFetch('/api/history/sensors?systemId=' + systemId + '&range=' + (range || '24h'));

export const getEquipmentLogs = (systemId, params) => {
  const p = params || {};
  const qs = new URLSearchParams({ systemId, ...p }).toString();
  return authFetch('/api/history/equipment?' + qs);
};

export const getStats = (systemId, range) =>
  authFetch('/api/history/stats?systemId=' + systemId + '&range=' + (range || '24h'));

export const checkServerHealth = () =>
  fetch(API_URL + '/health')
    .then(function(r) { return r.json(); })
    .catch(function() { return { status: 'offline' }; });
