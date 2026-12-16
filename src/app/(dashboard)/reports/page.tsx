'use client';
import Search from '%/company-search.svg';
import Button from '@/components/Button';
import Input from '@/components/Input';
import Loading from '@/components/Loading';
import api from '@/utils/api';
import useCustomQuery from '@/utils/api/hooks/useCustomQuery';
import { GetMeResponse } from '@/utils/types/DTO/get-me.interface';
import classNames from 'classnames';
import React, { useEffect, useRef, useState } from 'react';
import ActiveTradingSignalTable from './_components/ActiveTradingSignalTable';
import DividendTable from './_components/DividendTable';
import GrowthTable from './_components/GrowthTable';
import HighConvictionTable from './_components/HighConvictionTable';
import PastInvestmentsTable from './_components/PastInvestmentsTable';
import PastTradesTable from './_components/PastTradesTable';
import USPortfolioTable from './_components/USPortfolioTable';
import './style.css';
import MacroeconomicContainer from './_components/MacroeconomicContainer';
import useIsDemo from '@/utils/api/hooks/useIsDemo';

type TabType =
    | 'DIVIDEND'
    | 'GROWTH'
    | 'HIGH'
    | 'INVESTMENTS'
    | 'SIGNALS'
    | 'TRADES'
    | 'MACROECONOMIC'
    | 'USPORTFOLIO';

const TAB_DATA: Record<
    TabType,
    { label: string; description: string; Component: React.ElementType }
> = {
    DIVIDEND: {
        label: 'Dividend Portfolio',
        description:
            'The ASX-listed companies in our Dividend Portfolio are strategically selected to deliver reliable dividend yields that significantly exceed current 10-year government bond rates, while also offering strong potential for long-term capital appreciation.',
        Component: DividendTable,
    },
    GROWTH: {
        label: 'Growth Portfolio',
        description:
            'The ASX-listed companies in our Growth Portfolio are strategically selected to deliver substantial medium- to long-term capital appreciation, driven by short- to mid-term catalysts with high probability of materialising. To manage downside risk, we apply disciplined stop-loss strategies informed by technical analysis and maintain vigilant oversight of evolving market sentiment surrounding each stock.',
        Component: GrowthTable,
    },
    HIGH: {
        label: 'High Conviction Buys Now',
        description:
            'The ASX-listed companies featured in our High Conviction Buys Now list are select opportunities from our Dividend and Growth portfolios that are currently trading within highly attractive price ranges. These selections are based on a combination of fundamental valuation metrics and technical analysis. We provide clear buy ranges and target prices for each stock and continually update these as company fundamentals, valuations, and share prices evolve.',
        Component: HighConvictionTable,
    },
        MACROECONOMIC: {
        label: 'Macroeconomic',
        description:
            'Our weekly macroeconomic reports provide a concise summary of global economic developments, central bank actions, and geopolitical events from the past week that could impact markets, with actionable takeaways to help investors make informed decisions in the week ahead.',
        Component: MacroeconomicContainer,
    },
    INVESTMENTS: {
        label: 'Past Investments',
        description:
            'Past Investments are companies that were previously included in our model portfolios but are no longer under active coverage—typically following a sell recommendation issued by our team.',
        Component: PastInvestmentsTable,
    },
    SIGNALS: {
        label: 'Active Trading Signals',
        description:
            'Active Trading Signals showcases our latest trade ideas, featuring clearly defined entry and exit points derived from rigorous technical analysis. These signals are exclusively generated for companies with strong underlying fundamentals and attractive valuations, ensuring a dual- layered approach that combines technical precision with a compelling investment thesis. Each signal includes specific stop-loss and take-profit levels, and members receive timely alerts via email and SMS whenever a stock is added to or removed from the Active Trading Signals list.',
        Component: ActiveTradingSignalTable,
    },
    TRADES: {
        label: 'Past Trades',
        description:
            'Past Trades are previously issued trading signals that have since been closed, either by reaching their target levels or exiting based on our risk management strategy.',
        Component: PastTradesTable,
    },
    USPORTFOLIO: {
        label: 'US Portfolio',
        description:
            "Our US Portfolio provides investors with targeted exposure to some of the most compelling opportunities in the world's largest and most innovative market. Focused on high-quality companies operating at the forefront of artificial intelligence (AI) and technology, the portfolio is designed to capitalise on powerful long-term growth trends driven by accelerating AI adoption, increasing technology investment, and ongoing digital transformation. We believe these companies are well positioned to deliver strong medium to long-term capital growth, supported by attractive fundamentals and identifiable catalysts that could unlock significant shareholder value.",
        Component: USPortfolioTable,
    },
};

const LockIcon = () => (
    <svg
        xmlns='http://www.w3.org/2000/svg'
        viewBox='0 0 20 20'
        fill='currentColor'
        className='w-4 h-4 text-gray-400 shrink-0'
    >
        <path
            fillRule='evenodd'
            d='M10 1a4.5 4.5 0 00-4.5 4.5V9H5a2 2 0 00-2 2v6a2 2 0 002 2h10a2 2 0 002-2v-6a2 2 0 00-2-2h-.5V5.5A4.5 4.5 0 0010 1zm3 8V5.5a3 3 0 10-6 0V9h6z'
            clipRule='evenodd'
        />
    </svg>
);

const Page = () => {
    const [activeTab, setActiveTab] = useState<TabType>('DIVIDEND');
    const [search, setSearch] = useState('');
    const [tooltipPos, setTooltipPos] = useState<{
        top: number;
        left: number;
    } | null>(null);
    const lockedTabRef = useRef<HTMLButtonElement | null>(null);

    const { me, isDemo, isLoading } = useIsDemo();

    const isPremiumPlus = isDemo || me?.package?.package === 'Premium+';

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (
                lockedTabRef.current &&
                !lockedTabRef.current.contains(e.target as Node)
            ) {
                setTooltipPos(null);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () =>
            document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        if (!isLoading && !isPremiumPlus && activeTab === 'USPORTFOLIO') {
            setActiveTab('DIVIDEND');
        }
    }, [isLoading, isPremiumPlus, activeTab]);

    const showTooltip = (el: HTMLElement) => {
        const rect = el.getBoundingClientRect();
        setTooltipPos({
            top: rect.top - 8, // نمایش بالای تب
            left: rect.left + rect.width / 2,
        });
    };

    if (isLoading) {
        return (
            <div className='w-full h-full grid place-items-center'>
                <Loading theme='secondary' size='xl' />
            </div>
        );
    }

    const ActiveComponent = TAB_DATA[activeTab].Component;

    return (
        <div className='w-full'>
            <div
                role='tablist'
                className='tabs tabs-border flex flex-nowrap overflow-x-auto w-full [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] pb-1'
            >
                {(Object.keys(TAB_DATA) as TabType[]).map((tabKey) => {
                    const isLocked = tabKey === 'USPORTFOLIO' && !isPremiumPlus;
                    const isActive = activeTab === tabKey;

                    return (
                        <button
                            key={tabKey}
                            ref={isLocked ? lockedTabRef : null}
                            type='button'
                            role='tab'
                            aria-selected={isActive}
                            onMouseEnter={(e) => {
                                if (isLocked) showTooltip(e.currentTarget);
                            }}
                            onMouseLeave={() => {
                                if (isLocked) setTooltipPos(null);
                            }}
                            onClick={(e) => {
                                if (isLocked) {
                                    e.preventDefault();
                                    if (tooltipPos) {
                                        setTooltipPos(null);
                                    } else {
                                        showTooltip(e.currentTarget);
                                    }
                                    return;
                                }
                                setActiveTab(tabKey);
                            }}
                            className={classNames(
                                'tab beforbg-secondary whitespace-nowrap shrink-0 px-4 flex items-center gap-2 transition-opacity',
                                {
                                    'tab-active text-secondary': isActive,
                                    'opacity-60 cursor-not-allowed': isLocked,
                                },
                            )}
                        >
                            <span>{TAB_DATA[tabKey].label}</span>
                            {isLocked && <LockIcon />}
                        </button>
                    );
                })}
            </div>

            {tooltipPos && (
                <div
                    style={{
                        top: tooltipPos.top,
                        left: tooltipPos.left,
                        transform: 'translate(-50%, -100%)',
                    }}
                    className='fixed z-50 flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-white bg-slate-900/95 backdrop-blur-md border border-secondary/40 rounded-xl shadow-xl pointer-events-none whitespace-nowrap animate-in fade-in zoom-in-95 duration-150'
                >
                    <span className='flex items-center justify-center w-5 h-5 rounded-full bg-secondary/20 text-secondary shrink-0'>
                        <svg
                            xmlns='http://www.w3.org/2000/svg'
                            viewBox='0 0 20 20'
                            fill='currentColor'
                            className='w-3.5 h-3.5'
                        >
                            <path
                                fillRule='evenodd'
                                d='M10.868 2.884c-.321-.772-1.415-.772-1.736 0l-1.83 4.401-4.753.381c-.833.067-1.171 1.107-.536 1.651l3.62 3.102-1.106 4.637c-.194.813.691 1.456 1.405 1.02L10 15.591l4.069 2.485c.713.436 1.598-.207 1.404-1.02l-1.106-4.637 3.62-3.102c.635-.544.297-1.584-.536-1.65l-4.752-.382-1.831-4.401z'
                                clipRule='evenodd'
                            />
                        </svg>
                    </span>

                    <span className='text-gray-200'>
                        Exclusively for{' '}
                        <span className='px-1.5 py-0.5 mx-0.5 text-[11px] font-bold bg-secondary text-white rounded-md shadow-sm'>
                            Premium+
                        </span>{' '}
                        members
                    </span>

                    <div className='absolute left-1/2 -bottom-1.5 -translate-x-1/2 w-2.5 h-2.5 bg-slate-900 border-r border-b border-secondary/40 rotate-45' />
                </div>
            )}

            <div className='bg-white rounded-20 relative overflow-hidden p-5 mt-4'>
                {activeTab !== 'MACROECONOMIC' && (
                    <Input
                        placeholder='Company Search...'
                        theme='accent'
                        icon={
                            <Button theme='secondary' shape='circle'>
                                <Search />
                            </Button>
                        }
                        iconReverse
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className='py-4 h-18 rounded-full max-w-md'
                        size='lg'
                    />
                )}

                {/*Macroeconomics title*/}
                <div>
                    {activeTab === 'MACROECONOMIC' && (
                        <h1 className='font-bold text-secondary text-lg'>
                            Weekly Macroeconomic Reports
                        </h1>
                    )}
                </div>

                <div className='mt-5 flex items-center gap-8 flex-col lg:flex-row text-gray-700 leading-relaxed'>
                    {TAB_DATA[activeTab].description}
                </div>

                <div className='mt-6'>
                    {activeTab === 'USPORTFOLIO' && !isPremiumPlus ? null : (
                        <ActiveComponent
                            search={search}
                            isPremiumPlus={isPremiumPlus}
                        />
                    )}
                </div>
            </div>
        </div>
    );
};

export default Page;
