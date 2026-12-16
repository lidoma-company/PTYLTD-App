import Spinner from '@/app/loading';
import api from '@/utils/api';
import useCustomQuery from '@/utils/api/hooks/useCustomQuery';
import { CompanyReports } from '@/utils/types/DTO/company-reports.interface';
import { rowdies } from 'fonts';
import React from 'react';
import ReportBox from '../company/detail/_components/ReportBox';
import Loading from '@/components/Loading';

const MacroeconomicContainer = () => {
    const { data, isLoading } = useCustomQuery<CompanyReports[]>({
        queryFn: () => api.reports.getCompanyReports('macroeconomics'),
        queryKey: ['COMPANY_REPORTS', 'macroeconomics'],
    });

    const company = data?.[0].company;

    if (isLoading) {
        return (
            <div className='flex w-full items-center justify-center py-10'>
                <Loading theme='secondary' />
            </div>
        );
    }

    if (!data) {
        return (
            <div>
                <p className={`text-2xl ${rowdies.className} text-center`}>
                    No Report Found for this company
                </p>
            </div>
        );
    }

    return (
        <div>
            <div className='grid gap-10.5 lg:grid-cols-2'>
                {data.map((item) => (
                    <ReportBox
                        key={item.id}
                        alias_title={item.alias_title}
                        company={item.company}
                        company_id={item.company_id}
                        content={item.content}
                        created_at={item.created_at}
                        description={item.description}
                        id={item.id}
                        title={item.title}
                        type={item.type}
                        updated_at={item.updated_at}
                        user={item.user}
                        user_id={item.user_id}
                        company_aLias='macroeconomics'
                    />
                ))}
            </div>
        </div>
    );
};

export default MacroeconomicContainer;
