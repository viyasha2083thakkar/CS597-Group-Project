import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Send } from 'lucide-react';
import { ActionError, useStore } from '../../state/store';
import { Alert, Button, ButtonLink, Card, Field, PageHeader, inputCls } from '../../components/ui';
import { useToast } from '../../components/Toast';
import type { Job } from '../../types';

const today = () => new Date().toISOString().slice(0, 10);

export default function PostJob() {
  const { actions, currentUser } = useStore();
  const navigate = useNavigate();
  const toast = useToast();
  const [f, setF] = useState({
    title: '', location: '', workplace: 'Hybrid' as Job['workplace'], employmentType: 'Internship' as Job['employmentType'],
    description: '', qualifications: '', deadline: '', feedbackWindowDays: 10,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [general, setGeneral] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => { setF({ ...f, [k]: v }); setErrors((e) => ({ ...e, [k]: '' })); };

  const quals = f.qualifications.split('\n').map((q) => q.replace(/^[-•*]\s*/, '').trim()).filter(Boolean);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    const errs: Record<string, string> = {};
    if (f.title.trim().length < 3) errs.title = 'Enter a job title (at least 3 characters).';
    if (f.location.trim().length < 2) errs.location = 'Enter a location, e.g. “Jersey City, NJ” or “Remote (US)”.';
    if (f.description.trim().length < 30) errs.description = 'Describe the role in at least 30 characters so applicants know what it involves.';
    if (quals.length === 0) errs.qualifications = 'Add at least one qualification (one per line).';
    if (f.deadline && f.deadline < today()) errs.deadline = 'The deadline can’t be in the past.';
    setErrors(errs);
    if (Object.values(errs).some(Boolean)) {
      document.getElementById(Object.keys(errs)[0])?.focus();
      return;
    }
    setSubmitting(true);
    try {
      await new Promise((r) => setTimeout(r, 400)); // simulate network latency
      actions.postJob({ ...f, qualifications: quals, deadline: f.deadline || undefined });
      toast({ tone: 'success', title: 'Job posted', body: `${f.title.trim()} is now visible to applicants in Browse Jobs.` });
      navigate('/employer/jobs');
    } catch (err) {
      setGeneral(err instanceof ActionError ? err.message : 'The job could not be posted. Please try again.');
      setSubmitting(false);
    }
  };

  const err = (k: string) => errors[k] || null;
  const aria = (k: string) => ({ 'aria-invalid': !!errors[k], 'aria-describedby': errors[k] ? `${k}-error` : `${k}-hint` });

  return (
    <>
      <ButtonLink to="/employer/jobs" variant="ghost" size="sm" icon={ArrowLeft} className="-ml-2 mb-3">Job Postings</ButtonLink>
      <PageHeader title="Post a Job" description={`Posting as ${currentUser!.company}. Applicants will see that you send structured Employer.MD feedback.`} />
      <Card className="max-w-3xl">
        <form noValidate onSubmit={submit} className="space-y-5 p-6">
          <Field label="Job title" htmlFor="title" error={err('title')} required>
            <input id="title" className={inputCls} value={f.title} maxLength={80} onChange={(e) => set('title', e.target.value)} placeholder="e.g. Office Intern" {...aria('title')} />
          </Field>
          <div className="grid gap-5 sm:grid-cols-3">
            <div className="sm:col-span-1">
              <Field label="Location" htmlFor="location" error={err('location')} required>
                <input id="location" className={inputCls} value={f.location} maxLength={60} onChange={(e) => set('location', e.target.value)} placeholder="Jersey City, NJ" {...aria('location')} />
              </Field>
            </div>
            <Field label="Workplace" htmlFor="workplace">
              <select id="workplace" className={inputCls} value={f.workplace} onChange={(e) => set('workplace', e.target.value as Job['workplace'])}>
                <option>On-site</option><option>Hybrid</option><option>Remote</option>
              </select>
            </Field>
            <Field label="Employment type" htmlFor="etype">
              <select id="etype" className={inputCls} value={f.employmentType} onChange={(e) => set('employmentType', e.target.value as Job['employmentType'])}>
                <option>Internship</option><option>Full-time</option><option>Part-time</option><option>Contract</option>
              </select>
            </Field>
          </div>
          <Field label="Description" htmlFor="description" error={err('description')} hint={`${f.description.length}/800`} required>
            <textarea id="description" rows={4} maxLength={800} className={inputCls} value={f.description} onChange={(e) => set('description', e.target.value)}
              placeholder="What will this person do, and who will they work with?" {...aria('description')} />
          </Field>
          <Field label="Key qualifications" htmlFor="qualifications" error={err('qualifications')} hint="One per line. These help applicants — and your feedback reasons — stay specific." required>
            <textarea id="qualifications" rows={4} className={inputCls} value={f.qualifications} onChange={(e) => set('qualifications', e.target.value)}
              placeholder={'Comfortable with Microsoft Office\nOrganized, dependable communicator'} {...aria('qualifications')} />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Application deadline (optional)" htmlFor="deadline" error={err('deadline')} hint="Leave empty for a rolling deadline.">
              <input id="deadline" type="date" min={today()} className={inputCls} value={f.deadline} onChange={(e) => set('deadline', e.target.value)} {...aria('deadline')} />
            </Field>
            <Field label="Feedback commitment" htmlFor="window" hint="Shown to applicants on the job posting.">
              <select id="window" className={inputCls} value={f.feedbackWindowDays} onChange={(e) => set('feedbackWindowDays', Number(e.target.value))} aria-describedby="window-hint">
                {[7, 10, 14, 21].map((d) => <option key={d} value={d}>Feedback within {d} days</option>)}
              </select>
            </Field>
          </div>
          {general && <Alert tone="error">{general}</Alert>}
          <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-5">
            <ButtonLink to="/employer/jobs" variant="secondary">Cancel</ButtonLink>
            <Button type="submit" icon={Send} loading={submitting}>Post job</Button>
          </div>
        </form>
      </Card>
    </>
  );
}
