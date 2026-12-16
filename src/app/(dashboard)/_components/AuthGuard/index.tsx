'use client';

import { getMeAction } from '@/utils/api/actions/auth';
import { deleteCookieAction, getCookieAction } from '@/utils/funcs/cookie';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

const AuthGuard = ({ children }: { children: React.ReactNode }) => {
    const router = useRouter();
    const [isAuthorized, setIsAuthorized] = useState(false);

    useEffect(() => {
        let isMounted = true;

        const verifyAuth = async () => {
            try {
                const { value: token } = await getCookieAction('token');

                if (!token) {
                    router.replace('/login');
                    return;
                }

                const user = await getMeAction();

                if (!user) {
                    await deleteCookieAction('token');
                    router.replace('/login');
                    return;
                }

                if (isMounted) {
                    setIsAuthorized(true);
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

    if (!isAuthorized) {
        return null;
    }

    return <>{children}</>;
};

export default AuthGuard;
