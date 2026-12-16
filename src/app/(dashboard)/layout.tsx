'use client';

import { getMeAction } from '@/utils/api/actions/auth';
import { deleteCookieAction, getCookieAction } from '@/utils/funcs/cookie';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

const ClientDashboardWrapper = ({
    children,
}: {
    children: React.ReactNode;
}) => {
    const router = useRouter();
    const [isChecking, setIsChecking] = useState(true);
    const [isAuthorized, setIsAuthorized] = useState(false);

    useEffect(() => {
        let isMounted = true;

        const verifyAuth = async () => {
            try {
                // ۱. بررسی وجود توکن در sessionStorage
                const { value: token } = await getCookieAction('token');

                if (!token) {
                    router.replace('/login');
                    return;
                }

                // ۲. استعلام اعتبار توکن از سرور
                const user = await getMeAction();

                if (!user) {
                    await deleteCookieAction('token');
                    router.replace('/login');
                    return;
                }

                if (isMounted) {
                    setIsAuthorized(true);
                    setIsChecking(false);
                }
            } catch {
                await deleteCookieAction('token');
                router.replace('/login');
            }
        };

        verifyAuth();

        return () => {
            isMounted = false;
        };
    }, [router]);

    // تا قبل از تایید لاگین، صفحه داشبورد اصلاً رندر نمی‌شود
    if (isChecking || !isAuthorized) {
        return (
            <div className='flex h-screen w-full items-center justify-center bg-root'>
                <span className='loading loading-spinner loading-lg text-primary' />
            </div>
        );
    }

    // اینجا کدهای قبلی ClientDashboardWrapper (مثل Sidebar و Header) قرار می‌گیرند
    return <>{children}</>;
};

export default ClientDashboardWrapper;
