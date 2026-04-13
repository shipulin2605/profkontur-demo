import EmployerStudentProfilePageClient from '@/components/pages/EmployerStudentProfilePageClient';
import { DEMO_STATIC_STUDENT_PARAMS } from '@/lib/demoData';

export function generateStaticParams() {
  return DEMO_STATIC_STUDENT_PARAMS;
}

export default function EmployerStudentProfilePage({ params }) {
  return <EmployerStudentProfilePageClient studentId={params.id} />;
}
