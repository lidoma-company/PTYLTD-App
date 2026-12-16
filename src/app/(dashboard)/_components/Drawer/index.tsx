'use client';
import Menu from '%/menu.svg';
import Image from 'next/image';
import Link from 'next/link';

import { sidebarItemType } from '@/utils/constants/dashboard';
import { closeDrawer } from '@/utils/funcs/drawer';
import { showModal } from '@/utils/funcs/modal';
import { usePathname } from 'next/navigation';
import LogoutModal from '../Logout/LogoutModal';
const Drawer = ({ links }: { links: sidebarItemType[] }) => {
    const pathname = usePathname();
    return (
        <div className='drawer w-fit flex xl:hidden mr-2 z-50'>
            <input
                id='dashboard-drawer'
                type='checkbox'
                className='drawer-toggle'
            />
            <div className='drawer-content'>
                <label
                    htmlFor='dashboard-drawer'
                    className='btn drawer-button btn-neutral px-1'
                >
                    <Menu className='[&>path]:fill-primary' />
                </label>
            </div>
            <div className='drawer-side'>
                <label
                    htmlFor='dashboard-drawer'
                    aria-label='close sidebar'
                    className='drawer-overlay'
                ></label>
                <ul className='menu bg-base-200 text-base-content min-h-full w-60 p-5'>
                    <Link href='/'>
                        <Image
                            src={'/images/logo-dark.png'}
                            alt='PTYLTD'
                            width={165}
                            height={56}
                        />
                    </Link>

                    {links.map((item) => (
                        <Link href={item.href} key={item.href}>
                            <li
                                onClick={() => closeDrawer('dashboard-drawer')}
                                className={`mt-4 p-2 rounded-lg ${pathname === item.href ? 'bg-primary text-white' : ''}`}
                            >
                                {item.title}
                            </li>
                        </Link>
                    ))}
                    <li>
                        <button
                            type='button'
                            onClick={() => {
                                closeDrawer('dashboard-drawer');
                                showModal('logout-modal');
                            }}
                            className='cursor-pointer px-3 py-3 text-red-500 hover:bg-primary-50'
                        >
                            Log out
                        </button>
                    </li>
                </ul>
            </div>
        </div>
    );
};

export default Drawer;
