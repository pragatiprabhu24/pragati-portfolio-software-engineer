import { FolderKanban, Briefcase, Sparkles, Mail } from 'lucide-react';
import { useProjects } from '@/api/projects';
import { useExperiences } from '@/api/experiences';
import { useSkills } from '@/api/skills';
import { useMessages } from '@/api/messages';

interface StatCardProps {
  label: string;
  value: string | number;
  icon: typeof FolderKanban;
}

function StatCard({ label, value, icon: Icon }: StatCardProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
      <div className="flex items-center gap-3">
        <div className="rounded-lg bg-blue-50 p-2 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
          <Icon size={20} />
        </div>
        <div>
          <p className="text-2xl font-semibold text-slate-900 dark:text-slate-100">{value}</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
        </div>
      </div>
    </div>
  );
}

export function Dashboard() {
  const { data: projects = [] } = useProjects();
  const { data: experiences = [] } = useExperiences();
  const { data: skills = [] } = useSkills();
  const { data: messages = [] } = useMessages();

  return (
    <div>
      <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Dashboard</h1>
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Projects" value={projects.length} icon={FolderKanban} />
        <StatCard label="Experience entries" value={experiences.length} icon={Briefcase} />
        <StatCard label="Skills" value={skills.length} icon={Sparkles} />
        <StatCard label="Messages" value={messages.length} icon={Mail} />
      </div>
    </div>
  );
}
