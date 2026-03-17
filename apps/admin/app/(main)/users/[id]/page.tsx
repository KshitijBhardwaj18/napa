import UserDetailsComponent from '@/components/users/UserDetailsComponent';

const UserDetailPage = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;
  return <UserDetailsComponent userId={id} />;
};

export default UserDetailPage;
