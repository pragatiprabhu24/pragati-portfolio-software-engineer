import { ExternalLink, X } from 'lucide-react';
import { Modal } from '@/components/Modal';
import type { Course } from './coursesData';

interface CertificateModalProps {
  course: Course | null;
  onClose: () => void;
}

const TITLE_ID = 'certificate-modal-title';

export function CertificateModal({ course, onClose }: CertificateModalProps) {
  return (
    <Modal open={course !== null} onClose={onClose} titleId={TITLE_ID}>
      {course && (
        <div className="text-center">
          <p id={TITLE_ID} className="font-heading text-xl font-semibold text-fg">
            {course.title}
          </p>
          {course.provider && <p className="mt-1 text-sm text-fg-muted">{course.provider}</p>}

          <div className="mt-6 flex aspect-[4/3] items-center justify-center rounded-xl border border-border bg-bg">
            {course.certificateUrl ? (
              <img
                src={course.certificateUrl}
                alt={`${course.title} certificate`}
                loading="lazy"
                className="h-full w-full rounded-xl object-contain"
              />
            ) : (
              <p className="px-6 text-sm text-fg-muted">Certificate preview not available.</p>
            )}
          </div>

          {course.year && <p className="mt-4 font-mono text-xs text-fg-muted">Completed {course.year}</p>}

          <div className="mt-6 flex items-center justify-center gap-3">
            {course.certificateUrl && (
              <a
                href={course.certificateUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 rounded-full border border-accent bg-accent/10 px-5 py-2.5 text-sm font-semibold text-accent transition-colors hover:bg-accent hover:text-bg"
              >
                <ExternalLink size={14} aria-hidden="true" />
                View Certificate
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              className="flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-sm font-medium text-fg-muted transition-colors hover:border-accent/40 hover:text-fg"
            >
              <X size={14} aria-hidden="true" />
              Close
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}
