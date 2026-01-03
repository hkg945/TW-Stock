import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";

const TWSE_BASE_URL = 'https://openapi.twse.com.tw/v1';
const TWSE_MIS_BASE = 'https://mis.twse.com.tw/stock';

/**
 * 取得 MIS Session Cookie
 */
async function getMisCookie(): Promise<string> {
  try {
    const res = await fetch(`${TWSE_MIS_BASE}/fibest.jsp`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      }
    });
    const cookie = res.headers.get('set-cookie');
    return cookie ? cookie.split(';')[0] : '';
  } catch (e) {
    console.error('Failed to get MIS cookie', e);
    return '';
  }
}

/**
 * 從 MIS 獲取即時價格 (Batch)
 */
async function fetchMisPrices(codes: string[]): Promise<Map<string, string>> {
  const map = new Map<string, string>();
  if (codes.length === 0) return map;

  const cookie = await getMisCookie();
  
  // 每批 50 檔，避免 URL 過長
  const BATCH_SIZE = 50;
  const batches = [];
  for (let i = 0; i < codes.length; i += BATCH_SIZE) {
    batches.push(codes.slice(i, i + BATCH_SIZE));
  }

  const results = await Promise.all(batches.map(async (batch) => {
    try {
      // 構建 ex_ch 參數: tse_2330.tw|tse_2317.tw
      const ex_ch = batch.map(c => `tse_${c}.tw`).join('|');
      const url = `${TWSE_MIS_BASE}/api/getStockInfo.jsp?ex_ch=${ex_ch}&_=${Date.now()}`;
      
      const res = await fetch(url, {
        headers: {
          'Cookie': cookie,
          'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
        }
      });
      
      if (!res.ok) return [];
      const json = await res.json();
      return json.msgArray || [];
    } catch (e) {
      console.error('Error fetching batch MIS data', e);
      return [];
    }
  }));

  results.flat().forEach((item: any) => {
    if (item && item.c) {
      // z: 最近成交價, y: 昨收, -: 無資料
      const price = item.z !== '-' ? item.z : item.y;
      if (price && price !== '-') {
        map.set(item.c, price);
      }
    }
  });

  return map;
}

interface StockInfo {
  Code: string;
  Name: string;
  ClosingPrice: string;
  MonthlyAveragePrice: string;
  PE: string;
  Yield: string;
  PB: string;
}

/**
 * 從證交所 API 獲取估值資料
 */
async function fetchValuationData(): Promise<any[]> {
  try {
    const response = await fetch(`${TWSE_BASE_URL}/exchangeReport/BWIBBU_ALL`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      }
    });
    if (!response.ok) throw new Error('Failed to fetch valuation');
    return await response.json();
  } catch (error) {
    console.error('Error fetching valuation:', error);
    return [];
  }
}

/**
 * 從證交所 API 獲取價格資料
 */
async function fetchPriceData(): Promise<any[]> {
  try {
    const response = await fetch(`${TWSE_BASE_URL}/exchangeReport/STOCK_DAY_AVG_ALL`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      }
    });
    if (!response.ok) throw new Error('Failed to fetch prices');
    return await response.json();
  } catch (error) {
    console.error('Error fetching prices:', error);
    return [];
  }
}

/**
 * 整合估值與價格資料
 */
async function getMergedStockData(): Promise<StockInfo[]> {
  const [valuation, prices] = await Promise.all([
    fetchValuationData(),
    fetchPriceData(),
  ]);

  // 取得所有股票代號
  const codes = valuation.map((v: any) => v.Code);
  // 取得即時價格 (MIS)
  const misPriceMap = await fetchMisPrices(codes);

  const priceMap = new Map(prices.map((p: any) => [p.Code, p]));

  const toStringOrNA = (value: unknown) => {
    if (value === null || value === undefined) return 'N/A';
    const s = String(value).trim();
    return s === '' ? 'N/A' : s;
  };
  const toStringOrZero = (value: unknown) => {
    if (value === null || value === undefined) return '0';
    const s = String(value).trim();
    return s === '' ? '0' : s;
  };

  const pickYield = (v: any) =>
    v.DividendYield ?? v.Yield ?? v.YieldPercentage ?? v.DY ?? null;
  const pickPE = (v: any) =>
    v.PEratio ?? v.PE ?? v.PriceEarningsRatio ?? null;
  const pickPB = (v: any) =>
    v.PBratio ?? v.PB ?? v.PriceBookRatio ?? null;

  const toPEString = (value: unknown) => {
    if (value === null || value === undefined) return '虧損';
    const s = String(value).trim();
    if (s === '' || s.toUpperCase() === 'N/A' || s === '-') return '虧損';
    return s;
  };

  return valuation.map((v: any) => {
    const priceInfo = priceMap.get(v.Code);
    const misPrice = misPriceMap.get(v.Code);
    
    // 優先使用 MIS 即時價格，若無則回退到 API 價格
    const finalPrice = misPrice ?? priceInfo?.ClosingPrice;

    return {
      Code: toStringOrNA(v.Code),
      Name: toStringOrNA(v.Name),
      ClosingPrice: toStringOrNA(finalPrice),
      MonthlyAveragePrice: toStringOrNA(priceInfo?.MonthlyAveragePrice),
      PE: toPEString(pickPE(v)),
      Yield: toStringOrZero(pickYield(v)),
      PB: toStringOrNA(pickPB(v)),
    };
  });
}

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // 台股選股 API
  stocks: router({
    list: publicProcedure.query(async () => {
      return await getMergedStockData();
    }),
  }),
});

export type AppRouter = typeof appRouter;
