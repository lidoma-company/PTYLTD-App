import { GetMeResponse } from '@/utils/types/DTO/get-me.interface';

const DEMO_EMAIL = 'demo@demo.com';

export const checkIsDemo = (me?: GetMeResponse | null): boolean =>
    me?.user.email === DEMO_EMAIL;
