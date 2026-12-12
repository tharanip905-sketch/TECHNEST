import PageHeader from '../components/PageHeader';
import ProjectOrderForm from '../components/ProjectOrderForm';

export default function OrderProjectPage() {
  return (
    <div>
      <PageHeader
        eyebrow="5-Step Order Session"
        title="Order Your Project"
        subtitle="Select your project, share your requirements, upload reference files, and receive your unique Order ID and confirmation via email."
      />
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <ProjectOrderForm />
      </div>
    </div>
  );
}
