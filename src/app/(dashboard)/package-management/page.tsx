'use client';

import classNames from 'classnames';
import { rowdies } from 'fonts';
import PackageCard from '../_components/PackageCard';
import Calendar from '%/clarity_date-solid.svg';
import api from '@/utils/api';
import useCustomQuery from '@/utils/api/hooks/useCustomQuery';
import { GetMeResponse } from '@/utils/types/DTO/get-me.interface';
import Image from 'next/image';
import Button from '@/components/Button';
import Link from 'next/link';
import Loading from '@/components/Loading';

const Page = () => {
    const { data, isLoading } = useCustomQuery<GetMeResponse>({
        queryFn: () => api.auth.getMe(),
        queryKey: ['GET_ME'],
    });

    if (isLoading)
        return (
            <div className='flex items-center justify-center h-40'>
                <Loading theme='secondary' size='lg' />
            </div>
        );

    const currentPackage = data?.package?.package ?? '';
    const isCurrentPremiumPlus = currentPackage.toLowerCase() === 'premium+';

    const nextPackage: any =
        currentPackage.toLowerCase() === 'premium' ? 'Premium+' : 'Premium';
    const isNextPremiumPlus = nextPackage.toLowerCase() === 'premium+';

    const upgradeCardClasses = classNames(
        'relative overflow-hidden h-48 w-full lg:w-[449px] px-9 py-4 rounded-3xl bg-gradient-to-r z-[1] flex items-center justify-center',
        {
            'from-secondary via-secondary-4 via-50% to-secondary':
                nextPackage === 'Premium',
            'from-[#1E3A8A] via-[#38BDF8] via-50% to-[#1E40AF] shadow-lg shadow-blue-500/25':
                isNextPremiumPlus,
            'from-primary-7 via-[#ACACAC] via-50% to-primary-8':
                nextPackage === 'Standard',
        },
    );

    return (
        <div className='py-8'>
            <div className='flex justify-center relative'>
                <PackageCard
                    userPackage={{
                        package: currentPackage,
                        id: data?.package?.id ?? 0,
                    }}
                />
                <div className='absolute h-0.5 rounded-full bottom-1/2 translate-y-1/2 z-0 left-0 right-0 bg-secondary/50'></div>
            </div>

            <div className='grid grid-cols-1 mx-auto lg:grid-cols-2 gap-16 mt-16 justify-items-center'>
                <div className='h-49 w-full lg:w-[449px] px-9 py-11 rounded-20 flex items-center justify-center border border-gray-300 shadow bg-white overflow-hidden'>
                    <div className='z-10 flex flex-col justify-center items-center'>
                        <Calendar />
                        <p
                            className={`${rowdies.className} mt-6 text-primary-9 lg:z-10 font-black text-xl whitespace-nowrap`}
                        >
                            Purchase Date:{' '}
                            <span className='text-secondary'>
                                {new Date(
                                    data?.package?.created_at as any,
                                ).toLocaleDateString('en-US', {
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric',
                                })}
                            </span>
                        </p>
                    </div>
                </div>
                <div className='h-49 w-full lg:w-[449px] px-9 py-11 rounded-20 flex items-center justify-center border border-gray-300 shadow bg-white overflow-hidden'>
                    <div className='z-10 flex flex-col justify-center items-center'>
                        <Calendar />
                        <p
                            className={`${rowdies.className} mt-6 text-primary-9 lg:z-10 font-black text-xl whitespace-nowrap`}
                        >
                            Registered on:{' '}
                            <span className='text-secondary'>
                                {new Date(
                                    data?.user?.created_at as any,
                                ).toLocaleDateString('en-US', {
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric',
                                })}
                            </span>
                        </p>
                    </div>
                </div>
                <div className='h-49 w-full lg:w-[449px] px-9 py-11 rounded-20 flex items-center justify-center border border-gray-300 shadow bg-white overflow-hidden'>
                    <div className='z-10 flex flex-col justify-center items-center'>
                        <Calendar />
                        <p
                            className={`${rowdies.className} mt-6 text-primary-9 lg:z-10 font-black text-xl whitespace-nowrap`}
                        >
                            Valid until :{' '}
                            <span className='text-secondary'>
                                {new Date(
                                    ((data?.package?.expired_at as any) *
                                        1000) as any,
                                ).toLocaleDateString('en-US', {
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric',
                                })}
                            </span>
                        </p>
                    </div>
                </div>

                {!isCurrentPremiumPlus && (
                    <div className={upgradeCardClasses}>
                        <div className='absolute inset-0 shimmer rounded-3xl pointer-events-none' />

                        <div className='relative z-10 flex flex-col items-center'>
                            <div className='size-16 rounded-full bg-white shrink-0 flex items-center justify-center relative'>
                                <Image
                                    alt={nextPackage}
                                    src={`/images/${nextPackage.toLowerCase()}.gif`}
                                    width={85}
                                    height={85}
                                    className={classNames(
                                        'h-[75px] w-[75px] absolute shrink-0 object-contain',
                                        {
                                            '!w-[105px]':
                                                nextPackage === 'Premium' ||
                                                isNextPremiumPlus,
                                        },
                                    )}
                                />
                            </div>

                            <p
                                className={`${rowdies.className} mt-2 block text-white font-bold whitespace-nowrap`}
                            >
                                You Can Upgrade your account to {nextPackage}
                            </p>

                            <Link href={'/pricing'} className='mt-2.5'>
                                <Button
                                    variant='outline'
                                    isAnimated
                                    theme='neutral'
                                    className='border-none'
                                >
                                    upgrade account
                                </Button>
                            </Link>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Page;
