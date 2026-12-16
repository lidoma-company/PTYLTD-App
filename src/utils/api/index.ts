import { LoginRes, LoginType } from '@/app/(auth)/login/_schemas/login.schema';
import { SignupType } from '@/app/(auth)/sign-up/_schemas/sign-up.schema';
import axios from 'axios';
import { toast } from 'sonner';
import { baseURL } from '../constants/global';
import { getCookieAction } from '../funcs/cookie';
import { ActiveTradeSignal } from '../types/DTO/active-trade-signal.interface';
import { BookmarksList } from '../types/DTO/bookmarks.interface';
import { CompanyReports } from '../types/DTO/company-reports.interface';
import { Dividends } from '../types/DTO/dividends.interface';
import { GetMeResponse } from '../types/DTO/get-me.interface';
import { Growths } from '../types/DTO/growths.interface';
import { HighConviction } from '../types/DTO/high-conviction.interface';
import { ApiError } from '../types/DTO/http-errors-interface';
import { Note } from '../types/DTO/notes.interface';
import { Notification } from '../types/DTO/notifications.interface';
import { PastInvestment } from '../types/DTO/past-investment.interface';
import { PastTrades } from '../types/DTO/past-trades.interface';
import { AdminReport } from '../types/DTO/reports.interface';
import { SingleTicket, Ticket } from '../types/DTO/tickets.interface';
import { UsPortfolioListItem } from '../types/DTO/usportfolio.interface';
import {
    errorHandler,
    networkErrorStrategy,
    unhandledExceptionStrategy,
} from './http-error-strategies';

const httpService = axios.create({
    baseURL,
    headers: {
        Accept: 'application/json',
        'Content-Type': 'multipart/form-data',
    },
    // withCredentials حذف شد
});

httpService.interceptors.response.use(
    (response) => {
        return response.data.data;
    },
    (error) => {
        if (error?.response) {
            const statusCode = error?.response?.status;
            if (statusCode >= 400) {
                const errorData: ApiError = error.response?.data;
                if (!!error?.response?.data?.errors) {
                    Object.entries(error?.response?.data?.errors).map(
                        ([key, value]) => toast.error(`${key}: ${value}`),
                    );
                }
                const handler =
                    errorHandler[statusCode] || unhandledExceptionStrategy;
                handler(errorData);
            }
        } else {
            // نمایش پیام دقیق‌تر در صورت بروز خطای شبکه یا CORS
            console.error('Network/CORS Error:', error?.message);
            networkErrorStrategy();
        }
    },
);
httpService.interceptors.request.use(
    async (config) => {
        const { value: token } = await getCookieAction('token');
        if (token) {
            config.headers.authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    },
);

// --------------------------------------- //
const auth = {
    signUp: (data: SignupType): Promise<void> =>
        httpService.post('/register', data),
    login: (data: LoginType): Promise<LoginRes> =>
        httpService.post('/login', data),
    getMe: (): Promise<GetMeResponse> => httpService.get('/dashboard'),
    logout: (): Promise<void> => httpService.get('/logout'),
    sendOtp: (data: any) => httpService.post('/send/otp', data),
    verifyOtp: (data: any) => httpService.post('/verify-mobile', data),
    verifyEmail: (data: any) => httpService.post('/verify-email', data),
    editProfile: (data: any) => httpService.post('/edit/profile', data),
    editPassword: (data: any) =>
        httpService.post('/edit/password', { ...data, _method: 'PUT' }),
    forgotPassword: (data: any) => httpService.post('/forget/password', data),
    verifyForgotPassword: (data: any) =>
        httpService.post('/verify/forget/password', data),
    resetPassword: (data: any) =>
        httpService.post('/reset/password', { ...data, _method: 'PUT' }),
};
// --------------------------------------- //

// --------------------------------------- //
const notifications = {
    getAll: (): Promise<Notification[]> => httpService.get('/notifications'),
    readAll: () => httpService.get('/read/all/notifications'),
};
// --------------------------------------- //

// --------------------------------------- //
const tickets = {
    getTickets: (): Promise<Ticket[]> => httpService.get('/user/tickets'),
    addTicket: (data: any): Promise<void> =>
        httpService.post('/send/ticket', data),
    getTicket: (id: string): Promise<SingleTicket> =>
        httpService.get(`/user/ticket/${id}`),

    userAnswer: (data: any): Promise<void> =>
        httpService.post('/user/answer/ticket', data),

    closeTicket: (id: number) => httpService.get(`/user/close/ticket/${id}`),
};
// --------------------------------------- //

// --------------------------------------- //
const bookmarks = {
    list: (): Promise<BookmarksList[]> => httpService.get('/bookmarks'),
};
// --------------------------------------- //

// --------------------------------------- //
const notes = {
    list: (): Promise<Note[]> => httpService.get('/notes'),
    delete: (id: number): Promise<void> =>
        httpService.delete(`/delete/note/${id}`),
};
// --------------------------------------- //

// --------------------------------------- //
const reports = {
    getOne: (alias: string): Promise<AdminReport> =>
        httpService.get(`/report/${alias}`),
    getCompanyReports: (alias: string): Promise<CompanyReports[]> =>
        httpService.get(`/reports/company/${alias}`),
};
// --------------------------------------- //

// --------------------------------------- //
const dividends = {
    getAll: (): Promise<Dividends[]> => httpService.get('/dividends'),
};
// --------------------------------------- //

// --------------------------------------- //
const growths = {
    getAll: (): Promise<Growths[]> => httpService.get('/growths'),
};
// --------------------------------------- //

// --------------------------------------- //
const highConviction = {
    getAll: (): Promise<HighConviction[]> =>
        httpService.get('/high/convictions'),
};
// --------------------------------------- //

// --------------------------------------- //
const pastInvestments = {
    getAll: (): Promise<PastInvestment[]> =>
        httpService.get('/past/investments'),
};
// --------------------------------------- //

// --------------------------------------- //
const pastTrades = {
    getAll: (): Promise<PastTrades[]> => httpService.get('/past/trades'),
};
// --------------------------------------- //

// --------------------------------------- //
const activeTradeSignals = {
    getAll: (): Promise<ActiveTradeSignal[]> =>
        httpService.get('/active/trade/signals'),
};
// --------------------------------------- //

// --------------------------------------- //
const payment = {
    getAll: () => httpService.get('/payments'),
};
// --------------------------------------- //

// --------------------------------------- //
const usportfolio = {
    getAll: (): Promise<UsPortfolioListItem[]> =>
        httpService.get('/us-portfolios'),
};
// --------------------------------------- //

const api = {
    auth,
    notifications,
    tickets,
    bookmarks,
    notes,
    reports,
    dividends,
    growths,
    highConviction,
    pastInvestments,
    pastTrades,
    activeTradeSignals,
    payment,
    usportfolio,
};

export default api;
