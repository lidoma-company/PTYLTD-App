import Button from '@/components/Button';
import Loading from '@/components/Loading';
import Table from '@/components/Table';
import TCell from '@/components/Table/TCell';
import Tr from '@/components/Table/Tr';
import api from '@/utils/api';
import useCustomQuery from '@/utils/api/hooks/useCustomQuery';
import useIsDemo from '@/utils/api/hooks/useIsDemo';
import { ActiveTradeSignal } from '@/utils/types/DTO/active-trade-signal.interface';
import Link from 'next/link';
import React from 'react';

interface ActiveTradingSignalTableProps {
    search: string;
}

const ActiveTradingSignalTable: React.FC<ActiveTradingSignalTableProps> = ({
    search,
}) => {
    const { me, isDemo } = useIsDemo();
    const { data, isLoading } = useCustomQuery<ActiveTradeSignal[]>({
        queryFn: () => api.activeTradeSignals.getAll(),
        queryKey: ['ACTIVE_TRADE_SIGNALS', search],
        enabled: !!me,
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
                    'ASX Code',
                    'Average Daily Trade Value',
                    'Buy Up To',
                    'Take Profit Above',
                    'Stop Loss Below',
                    'Upside Potential',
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
                        <TCell>
                            $
                            {Number(
                                item.average_daily_trade_value,
                            ).toLocaleString()}
                        </TCell>
                        <TCell>${item.buy_up_to}</TCell>
                        <TCell>${item.take_profit_above}</TCell>
                        <TCell>${item.stop_loss_below}</TCell>
                        <TCell>
                            <span
                                className={`${
                                    +item.upside_potential > 0
                                        ? 'text-green-500'
                                        : 'text-red-500'
                                }`}
                            >
                                {item.upside_potential}%
                            </span>
                        </TCell>
                        <TCell>
                            {isDemo ? (
                                <Button theme='secondary' disabled>
                                    Read More
                                </Button>
                            ) : (
                                <Link
                                    href={`/reports/company?alias=${item.company.alias_title}`}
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

export default ActiveTradingSignalTable;
