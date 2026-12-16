'use client';
import { useRouter } from 'next/navigation';
import ClientSidebarHeader from '../ClientSidebarHeader';
import useCustomQuery from '@/utils/api/hooks/useCustomQuery';
import { GetMeResponse } from '@/utils/types/DTO/get-me.interface';
import api from '@/utils/api';
import { useEffect } from 'react';
import { toast } from 'sonner';

const ClientDashboardWrapper = ({
    children,
}: {
    children: React.ReactNode;
}) => {
    const router = useRouter();

    const { data, isLoading } = useCustomQuery<GetMeResponse>({
        queryFn: () => api.auth.getMe(),
        queryKey: ['GET_ME'],
    });

    useEffect(() => {
        if (!isLoading && data && !data.package && !data.user.is_writer) {
            toast.info('Access Unauthorized');
            router.replace('/');
        }
    }, [data, isLoading, router]);

    return (
        <div className='min-h-screen lg:h-screen lg:overflow-y-hidden p-5 lg:pe-0 bg-white'>
            <div className='flex relative h-full gap-x-5'>
                <ClientSidebarHeader>{children}</ClientSidebarHeader>
            </div>
        </div>
    );
};

export default ClientDashboardWrapper;
