export const DATE_PARAM = 'date';
export const DEFAULT_PAGE_SIZE = 15;
const HACKER_NEWS_BASE_URL = 'https://hacker-news.firebaseio.com/v0';
const HACKER_NEWS_WEB_BASE_URL = 'https://news.ycombinator.com';
const HACKER_NEWS_API_BASE_PATH = 'https://deno-oak-hacker-api.deno-oak-hacker-api.workers.dev/api';

export class URLPaths {
  static getHackerNewsItemUrl(itemId: number): string {
    return `${HACKER_NEWS_WEB_BASE_URL}/item?id=${itemId}`;
  }

  static getPagedItemsUrl(date: string, page: number, size: number): string {
    // http://localhost:8000/api/items/2020-01-02?page=2&size=1
    return `${HACKER_NEWS_API_BASE_PATH}/items/${date}?page=${page}&size=${size}`;
  }
  public static readonly ASK_STORIES = `${HACKER_NEWS_BASE_URL}/askstories.json?print=pretty`;
  public static readonly SHOW_STORIES = `${HACKER_NEWS_BASE_URL}/showstories.json?print=pretty`;
  public static readonly JOB_STORIES = `${HACKER_NEWS_BASE_URL}/jobstories.json?print=pretty`;
}
