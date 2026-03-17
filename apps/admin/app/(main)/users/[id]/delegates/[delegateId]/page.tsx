import DelegateDetailsComponent from '@/components/users/DelegateDetailsComponent';

const DelegateDetailPage = async ({ params }: { params: Promise<{ id: string; delegateId: string }> }) => {
  const { id, delegateId } = await params;
  return <DelegateDetailsComponent delegateId={delegateId} userId={id} />;
};

export default DelegateDetailPage;
