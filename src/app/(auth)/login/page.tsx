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
import { useEffect, useRef, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { LoginRes, loginSchema, LoginType } from './_schemas/login.schema';

const BIOMETRIC_SERVER = 'com.proactiveequities.auth';
const BIOMETRIC_ENABLED_KEY = 'biometric_enabled';

const Page = () => {
    const [canUseBiometric, setCanUseBiometric] = useState(false);
    const [isBiometricEnabled, setIsBiometricEnabled] = useState(false);
    const [showBiometricPrompt, setShowBiometricPrompt] = useState(false);
    const [isBiometricLoading, setIsBiometricLoading] = useState(false);
    const [pendingCredentials, setPendingCredentials] =
        useState<LoginType | null>(null);
    const hasAutoTriggered = useRef(false);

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

    const handleBiometricLogin = async (isAuto = false) => {
        try {
            setIsBiometricLoading(true);

            await NativeBiometric.verifyIdentity({
                reason: 'Sign in to your account',
                title: 'Biometric Login',
                subtitle: 'Confirm your fingerprint to continue',
                negativeButtonText: 'Cancel',
            });
        } catch {
            setIsBiometricLoading(false);
            if (!isAuto) {
                toast.error('Biometric verification was cancelled.');
            }
            return;
        }

        try {
            const credentials = await NativeBiometric.getCredentials({
                server: BIOMETRIC_SERVER,
            });

            const res = await api.auth.login({
                email: credentials.username,
                password: credentials.password,
            });

            await completeAuthAndRedirect(res.token);
        } catch {
            toast.error(
                'Biometric login failed. Please sign in with your email and password.',
            );
        } finally {
            setIsBiometricLoading(false);
        }
    };

    useEffect(() => {
        let isMounted = true;

        const checkAndAutoLogin = async () => {
            if (!Capacitor.isNativePlatform()) return;

            try {
                const result = await NativeBiometric.isAvailable();
                if (!result.isAvailable || !isMounted) return;

                setCanUseBiometric(true);
                const enabled =
                    localStorage.getItem(BIOMETRIC_ENABLED_KEY) === 'true';
                setIsBiometricEnabled(enabled);

                if (enabled && !hasAutoTriggered.current) {
                    hasAutoTriggered.current = true;
                    // تاخیر کوتاه برای آماده شدن کامل پنجره اندروید پس از Splash Screen
                    await new Promise((resolve) => setTimeout(resolve, 300));
                    if (isMounted) {
                        await handleBiometricLogin(true);
                    }
                }
            } catch {
                if (isMounted) setCanUseBiometric(false);
            }
        };

        checkAndAutoLogin();

        return () => {
            isMounted = false;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const { mutate, isPending } = useCustomMutation<LoginType, LoginRes>({
        mutationFn: (data: LoginType) => api.auth.login(data),
        onSuccess: async (data, variables) => {
            if (canUseBiometric && isBiometricEnabled) {
                await NativeBiometric.setCredentials({
                    username: variables.email,
                    password: variables.password,
                    server: BIOMETRIC_SERVER,
                }).catch(() => {});
                await completeAuthAndRedirect(data.token);
                return;
            }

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

    const handleEnableBiometric = async () => {
        if (!pendingCredentials) return;

        try {
            setIsBiometricLoading(true);

            await NativeBiometric.verifyIdentity({
                reason: 'Enable quick biometric login',
                title: 'Biometric Verification',
                subtitle: 'Verify your identity to enable fingerprint login',
                negativeButtonText: 'Cancel',
            });

            await NativeBiometric.setCredentials({
                username: pendingCredentials.email,
                password: pendingCredentials.password,
                server: BIOMETRIC_SERVER,
            });

            localStorage.setItem(BIOMETRIC_ENABLED_KEY, 'true');
            toast.success('Biometric login enabled!');
        } catch {
            toast.error('Biometric setup was cancelled.');
        } finally {
            setPendingCredentials(null);
            setIsBiometricLoading(false);
            window.location.href = '/';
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

    if (showBiometricPrompt) {
        return (
            <div className='mt-10 rounded-20 border-2 border-primary p-6 text-center'>
                <p className={`text-2xl ${rowdies.className}`}>
                    Enable Biometric Login
                </p>
                <p className='mt-3 text-base opacity-80'>
                    Would you like to use your fingerprint next time instead of
                    entering your email and password?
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
                        Yes, Enable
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
                        Not Now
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
                    onClick={() => handleBiometricLogin(false)}
                >
                    Login with Fingerprint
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
