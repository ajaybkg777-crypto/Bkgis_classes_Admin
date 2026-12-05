import test from 'node:test';
import assert from 'node:assert/strict';
import { validateDashboard, validateSession } from '../src/utils/contracts.js';

// Synthetic contract fixtures are restricted to tests, never application data.
const fixture = () => ({
  totals: { students: 0, admissions: 0, courses: 0, teachers: 0, batches: 0, examRegistrations: 0, upcomingExams: 0, completedExams: 0, feesCollected: 0, pendingPayments: 0 },
  charts: { registrations: [], courseDistribution: [], performance: [], feeCollection: [] },
  recent: { students: [], admissions: [], exams: [], payments: [], notifications: [] },
});
test('accepts an empty institute only when every API section is explicitly supplied', () => {
  const data = fixture(); assert.equal(validateDashboard(data), data);
  delete data.totals.pendingPayments; assert.throws(() => validateDashboard(data));
});
test('rejects invalid counts and financial numbers rather than presenting misleading statistics', () => {
  for (const value of [-1, null, '1200', Infinity, NaN]) { const data = fixture(); data.totals.feesCollected = value; assert.throws(() => validateDashboard(data)); }
  const data = fixture(); data.totals.students = 2.5; assert.throws(() => validateDashboard(data));
});
test('rejects malformed chart and private activity responses', () => {
  const data = fixture(); data.charts.performance = [{ label: 'Exam', percentage: 105 }]; assert.throws(() => validateDashboard(data));
  data.charts.performance = []; data.recent.students = [null]; assert.throws(() => validateDashboard(data));
  data.recent.students = [{ id: 'a', title: 'Student', detail: '', date: 'bad-date' }]; assert.throws(() => validateDashboard(data));
});
test('requires a complete server session, a recognized role and CSRF protection', () => {
  const data = { user: { id: 'staff-1', name: 'Staff', role: 'admin' }, csrfToken: 'test-only-token' };
  assert.equal(validateSession(data), data);
  assert.throws(() => validateSession({ ...data, csrfToken: '' }));
  assert.throws(() => validateSession({ ...data, user: { ...data.user, role: 'student' } }));
  assert.throws(() => validateSession({ user: { id: 'staff-1' } }));
});
