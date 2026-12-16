export interface UsPortfolioListItem {
    id: number;
    company_id: number;
    risk: string;
    recommendation: string;
    created_at: string;
    updated_at: string;
    company: UsPortfolioCompanyListItem;
}

interface UsPortfolioCompanyListItem {
    id: number;
    title: string;
    alias_title: string;
    asx_code: string;
    field: string;
}
