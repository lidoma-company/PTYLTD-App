import api from '@/utils/api';
import useCustomQuery from '@/utils/api/hooks/useCustomQuery';
import { checkIsDemo } from '@/utils/funcs/demo.ts';
import { GetMeResponse } from '@/utils/types/DTO/get-me.interface';

const useIsDemo = () => {
    const { data: me, isLoading } = useCustomQuery<GetMeResponse>({
        queryFn: () => api.auth.getMe(),
        queryKey: ['GET_ME'],
    });

    return {
        me,
        isDemo: checkIsDemo(me),
        isLoading,
    };
};

export default useIsDemo;
