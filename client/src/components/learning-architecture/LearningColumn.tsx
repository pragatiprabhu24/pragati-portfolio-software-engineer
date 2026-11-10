import { motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { CourseNode } from './CourseNode';
import type { Course } from './coursesData';

interface LearningColumnProps {
  title: string;
  courses: Course[];
  side: 'left' | 'right';
  expandedId: string | null;
  hoveredId: string | null;
  reducedMotion: boolean;
  onToggleExpand: (id: string) => void;
  onHoverStart: (id: string) => void;
  onHoverEnd: () => void;
  onOpenCertificate: (course: Course) => void;
}

export function LearningColumn({
  title,
  courses,
  side,
  expandedId,
  hoveredId,
  reducedMotion,
  onToggleExpand,
  onHoverStart,
  onHoverEnd,
  onOpenCertificate,
}: LearningColumnProps) {
  return (
    <div className="flex-1">
      <motion.p
        initial={reducedMotion ? undefined : { opacity: 0, x: side === 'left' ? -30 : 30 }}
        whileInView={reducedMotion ? undefined : { opacity: 1, x: 0 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.5 }}
        className={`font-mono text-xs uppercase tracking-[0.25em] text-accent/80 ${side === 'right' ? 'lg:text-right' : ''}`}
      >
        {title}
      </motion.p>

      <div className="mt-5 space-y-2">
        {courses.map((course, i) => (
          <div key={course.id}>
            <CourseNode
              course={course}
              index={i}
              side={side}
              isExpanded={expandedId === course.id}
              isMuted={hoveredId !== null && hoveredId !== course.id}
              reducedMotion={reducedMotion}
              onToggleExpand={() => onToggleExpand(course.id)}
              onHoverStart={() => onHoverStart(course.id)}
              onHoverEnd={onHoverEnd}
              onOpenCertificate={() => onOpenCertificate(course)}
            />
            {i < courses.length - 1 && (
              <div className="flex justify-center py-1" aria-hidden="true">
                <ChevronDown size={14} className="text-accent/30" />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
