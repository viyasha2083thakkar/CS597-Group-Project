import { Link } from 'react-router-dom';
import { Briefcase, CalendarClock, MapPin, Plus, Users } from 'lucide-react';
import { useStore } from '../../state/store';
import { Badge, ButtonLink, Card, EmptyState, PageHeader } from '../../components/ui';
import { fmtDate, isPastDeadline, plural } from '../../lib/format';

export default function JobPostings() {
  const { state, currentUser } = useStore();
  const me = currentUser!;
  const jobs = state.jobs.filter((j) => j.employerId === me.id).sort((a, b) => b.postedAt.localeCompare(a.postedAt));

  return (
    <>
      <PageHeader title="Job Postings" description={`Roles ${me.company} is hiring for. New postings appear right away in Browse Jobs for applicants.`}
        actions={<ButtonLink to="/employer/jobs/new" icon={Plus} size="lg">Post a Job</ButtonLink>} />

      {jobs.length === 0 ? (
        <Card><EmptyState icon={Briefcase} title="No job postings yet" description="Post a job so applicants can find it and apply." action={<ButtonLink to="/employer/jobs/new" icon={Plus}>Post a Job</ButtonLink>} /></Card>
      ) : (
        <ul className="space-y-3">
          {jobs.map((j) => {
            const apps = state.applications.filter((a) => a.jobId === j.id);
            const pending = apps.filter((a) => a.reviewStatus === 'pending').length;
            const closed = isPastDeadline(j.deadline);
            return (
              <li key={j.id}>
                <Card as="article" className="flex flex-wrap items-center gap-4 p-5">
                  <div className="min-w-[240px] flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-semibold text-ink">{j.title}</h2>
                      {closed ? <Badge tone="neutral">Closed</Badge> : <Badge tone="success">Open</Badge>}
                    </div>
                    <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-600">
                      <span className="inline-flex items-center gap-1"><MapPin className="size-4 text-slate-400" aria-hidden />{j.location} · {j.workplace} · {j.employmentType}</span>
                      <span className="inline-flex items-center gap-1"><CalendarClock className="size-4 text-slate-400" aria-hidden />Posted {fmtDate(j.postedAt)} · {j.deadline ? `${closed ? 'Closed' : 'Apply by'} ${fmtDate(j.deadline)}` : 'Rolling deadline'}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-700">
                    <Users className="size-4 text-slate-400" aria-hidden />{plural(apps.length, 'applicant')}
                    {pending > 0 && <Badge tone="warning">{pending} pending</Badge>}
                  </div>
                  <Link to={`/employer/applications?job=${j.id}`} className="text-sm font-semibold text-brand hover:underline" aria-label={`View applications for ${j.title}`}>View applications →</Link>
                </Card>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
