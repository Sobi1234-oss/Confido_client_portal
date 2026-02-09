import React, { useEffect, useMemo, useState } from 'react';

const TimeChangeEditModal = ({
  isOpen,
  onClose,
  onSave,
  isPending,
  initialData = null,
  students = [],
  allSubscriptions = [],
  sessions = [],
}: any) => {
  const [form, setForm] = useState({
    studentId: '',
    subId: '',
    currentSessionLabel: '',
    currentSessionId: '',
    newSessionId: '',
    description: '',
  });

  const [subscriptionOptions, setSubscriptionOptions] = useState<any[]>([]);

  // Initialize from incoming initialData
  useEffect(() => {
    if (initialData) {
      setForm((prev) => ({
        ...prev,
        studentId: initialData.studentId || '',
        subId: initialData.subId || '',
        newSessionId: initialData.newSessionId || '',
        description: initialData.description || '',
      }));
    }
  }, [initialData]);

  // Build helper maps to make property names flexible across APIs
  const normalizeSub = (s: any) => ({
    id: s.SUBSCRIPTION_ID ?? s.sub_id ?? s.id ?? s.subscription_id ?? s.subscriptionId,
    course: s.course ?? s.course_name ?? s.name,
    studentId: s.STUDENT_ID ?? s.Student_id ?? s.student_id ?? s.studentId,
    sessionId: s.SESSION_ID ?? s.session_id ?? s.sessionId ?? s.session,
    raw: s,
  });

  const normalizedSubscriptions = useMemo(
    () => allSubscriptions.map(normalizeSub),
    [allSubscriptions]
  );

  // When student changes: filter subscriptions and auto-select if single
  useEffect(() => {
    if (!form.studentId) {
      setSubscriptionOptions([]);
      setForm((prev) => ({ ...prev, subId: '', currentSessionLabel: '', newSessionId: '' }));
      return;
    }

    // Try to find subscriptions that reference the selected student id
    const matches = normalizedSubscriptions.filter((sub: any) => {
      if (!sub.studentId) return false;
      return String(sub.studentId) === String(form.studentId);
    });

    // If none found, try fuzzy matching by course/student name as fallback
    const fallbackMatches = matches.length ? matches : normalizedSubscriptions.filter((sub: any) => {
      const studentObj = students.find((s: any) => String(s.Student_id ?? s.student_id ?? s.id) === String(form.studentId));
      return studentObj ? (String(sub.raw?.CLIENT_ID ?? sub.raw?.client_id ?? '') === String(studentObj.client_id ?? studentObj.CLIENT_ID ?? '')) : false;
    });

    setSubscriptionOptions(fallbackMatches.length ? fallbackMatches : normalizedSubscriptions);

    // If a single subscription matched, auto-select it and set current session label + id
    if (fallbackMatches.length === 1) {
      const sub = fallbackMatches[0];
      const matchedSession = sessions?.find((s: any) => String(s.session_id ?? s.id) === String(sub.sessionId));
      const sessionLabel = matchedSession?.session_label ?? '';
      const sessionId = matchedSession?.session_id ?? matchedSession?.id ?? '';
      setForm((prev) => ({ ...prev, subId: sub.id || '', currentSessionLabel: sessionLabel || '', currentSessionId: sessionId || '' }));
    }
  }, [form.studentId, normalizedSubscriptions, students, sessions]);

  // When subscription changes, set current session and reset newSessionId
  useEffect(() => {
    if (!form.subId) {
      setForm((prev) => ({ ...prev, currentSessionLabel: '', newSessionId: '' }));
      return;
    }

    const sub = normalizedSubscriptions.find((s: any) => String(s.id) === String(form.subId));
    if (sub) {
      const matchedSession = sessions?.find((s: any) => String(s.session_id ?? s.id) === String(sub.sessionId));
      const sessionLabel = matchedSession?.session_label ?? '';
      const sessionId = matchedSession?.session_id ?? matchedSession?.id ?? '';
      setForm((prev) => ({ ...prev, currentSessionLabel: sessionLabel || '', currentSessionId: sessionId || '', newSessionId: '' }));
    }
  }, [form.subId, normalizedSubscriptions, sessions]);

  const handleChange = (key: string, value: any) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = (e?: any) => {
    e?.preventDefault?.();
    // Sanitize output to match the shape used by TimeChangeTable's updateMutation
    onSave({
      studentId: form.studentId,
      subId: form.subId,
      newSessionId: form.newSessionId,
      description: form.description,
    });
  };

  if (!isOpen) return null;

  return (
    <div className="modal show d-block" tabIndex={-1} role="dialog">
      <div className="modal-dialog modal-md modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">Edit Time Change</h5>
            <button type="button" className="btn-close" onClick={onClose} />
          </div>

          <form onSubmit={handleSubmit}>
            <div className="modal-body">
              <div className="mb-3">
                <label className="form-label small text-uppercase">Student</label>
                <select
                  className="form-select"
                  value={form.studentId}
                  onChange={(e) => handleChange('studentId', e.target.value)}
                  required
                >
                  <option value="">Select student...</option>
                  {students?.map((s: any) => (
                    <option key={s.Student_id ?? s.student_id ?? s.id} value={s.Student_id ?? s.student_id ?? s.id}>
                      {s.STUDENT_NAME ?? s.student_name ?? s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mb-3">
                <label className="form-label small text-uppercase">Subscription</label>
                <select
                  className="form-select"
                  value={form.subId}
                  onChange={(e) => handleChange('subId', e.target.value)}
                  required
                >
                  <option value="">Select subscription...</option>
                  {subscriptionOptions.map((sub: any) => (
                    <option key={sub.id} value={sub.id}>{sub.course ?? sub.raw?.course ?? 'Subscription'}</option>
                  ))}
                </select>
              </div>

              <div className="mb-3">
                <label className="form-label small text-uppercase">Current Session</label>
                <input className="form-control" value={form.currentSessionLabel || 'N/A'} readOnly />
              </div>

              <div className="mb-3">
                <label className="form-label small text-uppercase">Requested / New Session</label>
                <select
                  className="form-select"
                  value={form.newSessionId}
                  onChange={(e) => handleChange('newSessionId', e.target.value)}
                  required
                >
                  <option value="">Select new session...</option>
                  {sessions?.filter((sess:any)=> String(sess.session_id ?? sess.id) !== String(form.currentSessionId)).map((sess: any) => (
                    <option key={sess.session_id ?? sess.id} value={sess.session_id ?? sess.id}>
                      {sess.session_label ?? sess.label ?? sess.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mb-3">
                <label className="form-label small text-uppercase">Reason</label>
                <textarea className="form-control" rows={3} value={form.description} onChange={(e) => handleChange('description', e.target.value)} />
              </div>
            </div>

            <div className="modal-footer d-flex flex-column gap-2">
              <button type="submit" className="btn btn-dark w-100" disabled={isPending}>
                {isPending ? 'Saving...' : 'Save changes'}
              </button>
              <button type="button" className="btn btn-light w-100" onClick={onClose} disabled={isPending}>Cancel</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default TimeChangeEditModal;
