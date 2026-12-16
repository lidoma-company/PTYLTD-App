'use client';
import {
    sidebarItemType,
    userDashboardSidebar,
} from '@/utils/constants/dashboard';
import { usePathname } from 'next/navigation';
import React from 'react';
import Header from '../Header';
import LogoutModal from '../Logout/LogoutModal';
import Sidebar from '../Sidebar';

const ClientSidebarHeader = ({ children }: { children: React.ReactNode }) => {
    const pathname = usePathname();

    const sidebarLinks: sidebarItemType[] = userDashboardSidebar;

    return (
        <>
            <Sidebar links={sidebarLinks} />
            <div className='flex flex-col w-full'>
                <Header links={sidebarLinks} />
                <div className='bg-netural-4 p-5 rounded-20 lg:overflow-y-auto h-full mt-5'>
                    {children}
                </div>
            </div>

            <LogoutModal />
        </>
    );
};

export default ClientSidebarHeader;
