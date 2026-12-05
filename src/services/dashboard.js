import { api } from './api';
import { validateDashboard } from '../utils/contracts';

export async function getDashboard(period, signal) {
  const { data } = await api.get('/admin/dashboard', { params: { period }, signal });
  return validateDashboard(data?.data);
}
