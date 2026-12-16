import Button from '@/components/Button';
import Loading from '@/components/Loading';
import Table from '@/components/Table';
import TCell from '@/components/Table/TCell';
import Tr from '@/components/Table/Tr';
import api from '@/utils/api';
import useCustomQuery from '@/utils/api/hooks/useCustomQuery';
import useIsDemo from '@/utils/api/hooks/useIsDemo';
import { formatDate } from '@/utils/funcs/date';
import classNames from 'classnames';
import Link from 'next/link';
import { FC } from 'react';

interface Props {
    search: string;
    isPremiumPlus?: boolean;
}

const USPortfolioTable: FC<Props> = ({ search, isPremiumPlus = false }) => {
    const { isDemo } = useIsDemo();

    const { data, isLoading } = useCustomQuery({
        queryFn: () => api.usportfolio.getAll(),
        queryKey: ['USPORTFOLIOS'],
        enabled: isPremiumPlus,
    });

    if (!isPremiumPlus) return null;

    const getTextColor = (recommendation: string) =>
        classNames({
            'text-green-500': recommendation === 'Buy',
            'text-red-500': recommendation === 'Sell',
            'text-secondary': recommendation === 'Hold',
        });

    const filteredData = data?.filter((item) =>
        item.company.title.toLowerCase().includes(search.toLowerCase()),
    );

    if (isLoading) {
        return (
            <div className='flex w-full items-center justify-center py-10'>
                <Loading theme='secondary' />
            </div>
        );
    }

    if (!filteredData || filteredData.length === 0) {
        return (
            <div className='text-center py-10 text-gray-500'>
                No results found for{' '}
                <span className='font-semibold'>{search}</span>
            </div>
        );
    }

    return (
        <div className='mt-10'>
            <Table
                headData={[
                    '#',
                    'Company name',
                    'Ticker Code',
                    'Sector',
                    'Risk',
                    'Recommendation',
                    'Latest Review',
                    'Read Reports',
                ]}
                classname='max-w-7xl'
            >
                {filteredData?.map((item, i) => (
                    <Tr key={item.id}>
                        <TCell>{i + 1}</TCell>
                        <TCell>
                            {isDemo ? (
                                <div className='blur-sm select-none'>
                                    LOCKED
                                </div>
                            ) : (
                                <div>{item.company.title}</div>
                            )}
                        </TCell>
                        <TCell>
                            {isDemo ? (
                                <div className='blur-sm select-none'>
                                    LOCKED
                                </div>
                            ) : (
                                <div>{item.company.asx_code}</div>
                            )}
                        </TCell>
                        <TCell>{item.company.field}</TCell>
                        <TCell>{item.risk}</TCell>
                        <TCell>
                            <span className={getTextColor(item.recommendation)}>
                                {item.recommendation}
                            </span>
                        </TCell>
                        <TCell>{formatDate(item.updated_at)}</TCell>
                        <TCell>
                            {isDemo ? (
                                <Button theme='secondary' disabled>
                                    Read More
                                </Button>
                            ) : (
                                <Link
                                    href={`/reports/${item.company.alias_title}`}
                                >
                                    <Button theme='secondary'>Read More</Button>
                                </Link>
                            )}
                        </TCell>
                    </Tr>
                ))}
            </Table>
        </div>
    );
};

export default USPortfolioTable;
