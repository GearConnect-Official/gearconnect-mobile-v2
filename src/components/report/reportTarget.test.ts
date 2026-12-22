import { parseReportTarget, reportHref, reportTitle } from './reportTarget';

test('reportHref ne met dans l’URL que ce qui est signalé', () => {
  expect(reportHref({ userId: 42 })).toEqual({ pathname: '/report', params: { userId: 42 } });
  expect(reportHref({ userId: 42, postId: 9 }).params).toEqual({ userId: 42, postId: 9 });
  expect(reportHref({ userId: 42, commentId: 3 }).params).toEqual({ userId: 42, commentId: 3 });
});

test('parseReportTarget lit les ids de l’URL', () => {
  expect(parseReportTarget({ userId: '42', postId: '9' })).toEqual({ userId: 42, postId: 9 });
});

test('parseReportTarget refuse un compte absent ou invalide', () => {
  expect(parseReportTarget({})).toBeNull();
  expect(parseReportTarget({ userId: 'abc', postId: '9' })).toBeNull();
  expect(parseReportTarget({ userId: '0' })).toBeNull();
});

test('reportTitle nomme ce qui est signalé', () => {
  expect(reportTitle({ userId: 42 })).toBe('Signaler un compte');
  expect(reportTitle({ userId: 42, postId: 9 })).toBe('Signaler une publication');
  expect(reportTitle({ userId: 42, commentId: 3 })).toBe('Signaler un commentaire');
});
