import AuthGuard from './_components/AuthGuard';
import ClientDashboardWrapper from './_components/ClientDashboardWrapper';

export const metadata = {
    robots: {
        index: false,
        follow: false,
    },
    title: 'Dashboard',
    description: 'Admin dashboard',
};

const DashboardLayout = ({ children }: { children: React.ReactNode }) => {
    return (
        <AuthGuard>
            <ClientDashboardWrapper>{children}</ClientDashboardWrapper>
        </AuthGuard>
    );
};

export default DashboardLayout;
