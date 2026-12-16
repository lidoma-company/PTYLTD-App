'use client';

import Button from '@/components/Button';
import api from '@/utils/api';
import { getMeAction } from '@/utils/api/actions/auth';
import useCustomMutation from '@/utils/api/hooks/useCustomMutation';
import {
    BIOMETRIC_ENABLED_KEY,
    BIOMETRIC_SERVER,
} from '@/utils/funcs/biometric';
import { setCookieAction } from '@/utils/funcs/cookie';
import { Capacitor } from '@capacitor/core';
import { NativeBiometric } from '@capgo/capacitor-native-biometric';
import { rowdies } from 'fonts';
import { track } from 'next-pixels';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import VerificationInput from 'react-verification-input';
import { toast } from 'sonner';

const Page = () => {
    const router = useRouter();
    const [code, setCode] = useState('');
    const [email, setEmail] = useState<string | null>(null);
    const [showBiometricPrompt, setShowBiometricPrompt] = useState(false);
    const [isBiometricLoading, setIsBiometricLoading] = useState(false);
    const [nextUrl, setNextUrl] = useState('/');
    const [pendingCredentials, setPendingCredentials] = useState<{
        email: string;
        password: string;
    } | null>(null);

    useEffect(() => {
        if (typeof window === 'undefined') return;
        setEmail(sessionStorage.getItem('email'));
    }, []);

    const { mutateAsync, isPending } = useCustomMutation({
        mutationFn: (data) => api.auth.verifyEmail(data),
        onSuccess: async (response: any) => {
            await setCookieAction('token', response?.token);
            const isAuthenticated = await getMeAction();

            if (!isAuthenticated) {
                toast.error('Authentication failed. Please try again.');
                return;
            }

            const redirectTo = sessionStorage.getItem('redirectTo');
            const planId = sessionStorage.getItem('planId');
            const signupPassword = sessionStorage.getItem('signup_password');

            track({
                eventName: 'CompleteRegistration',
                data: {
                    method: 'email',
                    status: 'verified',
                    source: redirectTo === 'checkout' ? 'checkout' : 'direct',
                },
            });

            // پاک کردن اطلاعات موقت ثبت‌نام
            sessionStorage.removeItem('email');
            sessionStorage.removeItem('signup_password');
            sessionStorage.removeItem('redirectTo');
            sessionStorage.removeItem('planId');

            toast.success(response?.message ?? 'Email verified successfully!');

            const targetUrl =
                redirectTo === 'checkout' ? `/pricing?planId=${planId}` : '/';

            // بررسی امکان فعال‌سازی اثر انگشت روی موبایل
            if (Capacitor.isNativePlatform() && email && signupPassword) {
                try {
                    const result = await NativeBiometric.isAvailable();
                    if (result.isAvailable) {
                        setPendingCredentials({
                            email,
                            password: signupPassword,
                        });
                        setNextUrl(targetUrl);
                        setShowBiometricPrompt(true);
                        return;
                    }
                } catch {
                    // اگر سنسور در دسترس نبود مستقیم ریدایرکت شود
                }
            }

            router.replace(targetUrl);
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
            router.replace(nextUrl);
        }
    };

    const handleVerifyEmail = async () => {
        if (!code || code.length !== 6) return toast.error('Code is invalid');
        if (!email) return toast.error('Email not found');
        await mutateAsync({
            email,
            otp: code,
        });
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
                            router.replace(nextUrl);
                        }}
                    >
                        Not Now
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div>
            <p className={`text-3xl ${rowdies.className}`}>
                Email Verification
            </p>

            <p className='text-primary-5 max-w-lg mt-6'>
                We’ve sent a verification link to your email address. Please
                check your inbox.
            </p>

            <div className='mt-5'>
                <VerificationInput
                    onChange={(e) => setCode(e)}
                    classNames={{
                        container: '',
                        character: '!input !input-accent !font-bold !text-xl',
                        characterSelected:
                            '!outline-1 !outline-accent !font-bold !text-xl outline-offset-1',
                        characterFilled:
                            '!outline-1 !outline-accent !font-bold !text-xl outline-offset-1',
                    }}
                />
            </div>

            <Button
                isAnimated
                isLoading={isPending}
                theme='secondary'
                shape='block'
                className='border-2 rounded-20 border-primary mt-6 h-16 text-xl'
                onClick={handleVerifyEmail}
            >
                Verify Now
            </Button>
        </div>
    );
};

export default Page;
