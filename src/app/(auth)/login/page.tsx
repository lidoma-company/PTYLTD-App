'use client';
import Email from '%/email-solid.svg';
import Password from '%/password.svg';
import Anchor from '@/components/Anchor';
import Button from '@/components/Button';
import Checkbox from '@/components/Checkbox';
import ErrorMessage from '@/components/ErrorMessage';
import Input from '@/components/Input';
import api from '@/utils/api';
import { getMeAction } from '@/utils/api/actions/auth';
import useCustomMutation from '@/utils/api/hooks/useCustomMutation';
import { setCookieAction } from '@/utils/funcs/cookie';
import { Capacitor } from '@capacitor/core';
import { NativeBiometric } from '@capgo/capacitor-native-biometric';
import { zodResolver } from '@hookform/resolvers/zod';
import { rowdies } from 'fonts';
import { track } from 'next-pixels';
import { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { LoginRes, loginSchema, LoginType } from './_schemas/login.schema';

// شناسه یکتا برای ذخیره اطلاعات در Keychain / Keystore
const BIOMETRIC_SERVER = 'com.yourapp.auth';
const BIOMETRIC_ENABLED_KEY = 'biometric_enabled';

const Page = () => {
    const [canUseBiometric, setCanUseBiometric] = useState(false);
    const [isBiometricEnabled, setIsBiometricEnabled] = useState(false);
    const [showBiometricPrompt, setShowBiometricPrompt] = useState(false);
    const [isBiometricLoading, setIsBiometricLoading] = useState(false);
    const [pendingCredentials, setPendingCredentials] =
        useState<LoginType | null>(null);

    // بررسی پشتیبانی دستگاه از اثر انگشت / Face ID
    useEffect(() => {
        const checkBiometric = async () => {
            if (!Capacitor.isNativePlatform()) return;

            try {
                const result = await NativeBiometric.isAvailable();
                if (result.isAvailable) {
                    setCanUseBiometric(true);
                    setIsBiometricEnabled(
                        localStorage.getItem(BIOMETRIC_ENABLED_KEY) === 'true',
                    );
                }
            } catch {
                setCanUseBiometric(false);
            }
        };

        checkBiometric();
    }, []);

    // ذخیره توکن در sessionStorage و انتقال به صفحه اصلی
    const completeAuthAndRedirect = async (token: string) => {
        await setCookieAction('token', token);
        const isAuthenticated = await getMeAction();

        if (isAuthenticated) {
            track({ eventName: 'Login' });
            toast.success('Welcome!');
            setTimeout(() => {
                window.location.href = '/';
            }, 300);
        } else {
            toast.error('Authentication failed. Please try again.');
        }
    };

    const { mutate, isPending } = useCustomMutation<LoginType, LoginRes>({
        mutationFn: (data: LoginType) => api.auth.login(data),
        onSuccess: async (data, variables) => {
            // اگر اثر انگشت از قبل فعال بوده، اطلاعات جدید را در Keystore آپدیت کن
            if (canUseBiometric && isBiometricEnabled) {
                await NativeBiometric.setCredentials({
                    username: variables.email,
                    password: variables.password,
                    server: BIOMETRIC_SERVER,
                }).catch(() => {});
                await completeAuthAndRedirect(data.token);
                return;
            }

            // اگر دستگاه ساپورت می‌کند و هنوز فعال نشده، از کاربر سوال بپرس
            if (canUseBiometric && !isBiometricEnabled) {
                await setCookieAction('token', data.token);
                const isAuthenticated = await getMeAction();

                if (isAuthenticated) {
                    track({ eventName: 'Login' });
                    setPendingCredentials(variables);
                    setShowBiometricPrompt(true);
                } else {
                    toast.error('Authentication failed. Please try again.');
                }
                return;
            }

            await completeAuthAndRedirect(data.token);
        },
    });

    // فعال‌سازی اثر انگشت پس از اوکی دادن کاربر
    const handleEnableBiometric = async () => {
        if (!pendingCredentials) return;

        try {
            setIsBiometricLoading(true);

            // یک بار اثر انگشت را تایید می‌کنیم تا مطمئن شویم کاربر مالک دستگاه است
            await NativeBiometric.verifyIdentity({
                reason: 'فعال‌سازی ورود سریع با اثر انگشت',
                title: 'تایید اثر انگشت',
                subtitle: 'انگشت خود را روی سنسور قرار دهید',
                negativeButtonText: 'انصراف',
            });

            // ذخیره امن یوزر و پسوورد در Keystore / Keychain
            await NativeBiometric.setCredentials({
                username: pendingCredentials.email,
                password: pendingCredentials.password,
                server: BIOMETRIC_SERVER,
            });

            localStorage.setItem(BIOMETRIC_ENABLED_KEY, 'true');
            toast.success('ورود با اثر انگشت فعال شد!');
        } catch {
            toast.error('فعال‌سازی اثر انگشت لغو شد.');
        } finally {
            setPendingCredentials(null);
            setIsBiometricLoading(false);
            window.location.href = '/';
        }
    };

    // ورود مستقیم با اثر انگشت
    const handleBiometricLogin = async () => {
        try {
            setIsBiometricLoading(true);

            // ۱. باز شدن دیالوگ نیتیو اثر انگشت
            await NativeBiometric.verifyIdentity({
                reason: 'ورود به حساب کاربری',
                title: 'ورود با اثر انگشت',
                subtitle: 'انگشت خود را روی سنسور قرار دهید',
                negativeButtonText: 'انصراف',
            });

            // ۲. خواندن ایمیل و پسوورد از حافظه امن سیستم‌عامل
            const credentials = await NativeBiometric.getCredentials({
                server: BIOMETRIC_SERVER,
            });

            // ۳. ارسال درخواست لاگین به سرور
            const res = await api.auth.login({
                email: credentials.username,
                password: credentials.password,
            });

            await completeAuthAndRedirect(res.token);
        } catch {
            toast.error(
                'ورود با اثر انگشت انجام نشد. لطفاً با ایمیل و رمز عبور وارد شوید.',
            );
        } finally {
            setIsBiometricLoading(false);
        }
    };

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<LoginType>({
        resolver: zodResolver(loginSchema),
    });

    const onSubmit: SubmitHandler<LoginType> = (data) => {
        mutate(data);
    };

    // پنجره سوال برای فعال‌سازی اثر انگشت بعد از لاگین موفق
    if (showBiometricPrompt) {
        return (
            <div className='mt-10 rounded-20 border-2 border-primary p-6 text-center'>
                <p className={`text-2xl ${rowdies.className}`}>
                    فعال‌سازی اثر انگشت
                </p>
                <p className='mt-3 text-base opacity-80'>
                    آیا می‌خواهید دفعات بعد به جای وارد کردن ایمیل و رمز عبور،
                    با اثر انگشت وارد شوید؟
                </p>
                <div className='mt-6 flex gap-3'>
                    <Button
                        type='button'
                        theme='secondary'
                        shape='block'
                        className='h-14 rounded-20 border-2 border-primary'
                        isLoading={isBiometricLoading}
                        onClick={handleEnableBiometric}
                    >
                        بله، فعال شود
                    </Button>
                    <Button
                        type='button'
                        theme='accent'
                        shape='block'
                        className='h-14 rounded-20'
                        onClick={() => {
                            setPendingCredentials(null);
                            window.location.href = '/';
                        }}
                    >
                        فعلاً نه
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit(onSubmit)}>
            <p className={`text-3xl ${rowdies.className}`}>Login</p>
            <Input
                placeholder='Email'
                theme='accent'
                icon={<Email />}
                isAnimated
                className='mt-9 h-16 bg-root rounded-20 text-lg'
                {...register('email')}
            />
            <ErrorMessage errors={errors} field='email' />
            <Input
                placeholder='Password'
                theme='accent'
                icon={<Password />}
                className='mt-4 h-16 bg-root rounded-20 text-lg'
                isAnimated
                type='password'
                {...register('password')}
            />
            <ErrorMessage errors={errors} field='password' />
            <div className='mt-5.5'>
                <Checkbox size='xs' label='Remember me' />
            </div>
            <Button
                isAnimated
                theme='secondary'
                shape='block'
                className='border-2 rounded-20 border-primary mt-6 h-16 text-xl'
                type='submit'
                isLoading={isPending}
            >
                Login
            </Button>

            {canUseBiometric && isBiometricEnabled && (
                <Button
                    type='button'
                    theme='accent'
                    shape='block'
                    className='mt-4 h-16 rounded-20 border-2 border-primary text-lg'
                    isLoading={isBiometricLoading}
                    onClick={handleBiometricLogin}
                >
                    ورود با اثر انگشت
                </Button>
            )}

            <div className='mt-9'>
                {' '}
                Don&apos;t have an account ?{' '}
                <Anchor
                    theme='secondary'
                    showUnderlineOnlyOnHover
                    href='/sign-up'
                >
                    Sign up
                </Anchor>
            </div>

            <div className='mt-2'>
                <Anchor
                    theme='secondary'
                    showUnderlineOnlyOnHover
                    href='/lost-password'
                >
                    Lost your password?
                </Anchor>
            </div>
        </form>
    );
};

export default Page;
