/*
 * Live numbers for the home page: YouTube subscribers, views per episode of
 * Patthar se Processor Tak, and Instagram followers.
 *
 * Served at /api/stats and cached at Netlify's edge for an hour, so the APIs
 * are called at most once an hour no matter how many people visit.
 *
 * Environment variables (Netlify > Site configuration > Environment variables):
 *   YOUTUBE_API_KEY   YouTube Data API v3 key (Google Cloud console)
 *   IG_ACCESS_TOKEN   Instagram access token for @ayk.ontech
 *   IG_USER_ID        optional: Instagram Business account id, when the token
 *                     is a Facebook (Graph API) token rather than an
 *                     Instagram Login token
 * Anything missing is skipped; the page keeps its built-in numbers.
 */

const CHANNEL_ID = 'UC4kIHWfJxexS6M7W3wDnZig';
const EPISODES = [
    '84rJMTrwZPw', 'hTObYmAMNmk', 'SoDmP5R_13I', '16q97qYF68c', 'LG6UUBsPgRI', 'MYwuCAFdc-w',
    'jfomgebzpaw', 'A13EhsKxyxc', 'QXtQaM3bsmw', 'aYmsJfL3oks', 'Npf3kef0k04',
];

async function getJson(url) {
    const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) throw new Error(`${res.status} from ${new URL(url).host}`);
    return res.json();
}

async function youtube(key) {
    const base = 'https://www.googleapis.com/youtube/v3';
    const [channel, videos] = await Promise.all([
        getJson(`${base}/channels?part=statistics&id=${CHANNEL_ID}&key=${key}`),
        getJson(`${base}/videos?part=statistics&id=${EPISODES.join(',')}&key=${key}`),
    ]);
    const stats = channel.items?.[0]?.statistics;
    const episodes = {};
    for (const item of videos.items || []) episodes[item.id] = Number(item.statistics?.viewCount || 0);
    return {
        youtube: stats && !stats.hiddenSubscriberCount
            ? { subscribers: Number(stats.subscriberCount), views: Number(stats.viewCount), videos: Number(stats.videoCount) }
            : null,
        episodes: Object.keys(episodes).length ? episodes : null,
    };
}

async function instagram(token, userId) {
    const fields = 'followers_count,media_count';
    const url = userId
        ? `https://graph.facebook.com/${userId}?fields=${fields}&access_token=${token}`
        : `https://graph.instagram.com/me?fields=${fields}&access_token=${token}`;
    const data = await getJson(url);
    return typeof data.followers_count === 'number'
        ? { followers: data.followers_count, posts: data.media_count }
        : null;
}

export default async () => {
    const out = { updatedAt: new Date().toISOString(), youtube: null, instagram: null, episodes: null };
    const ytKey = process.env.YOUTUBE_API_KEY;
    const igToken = process.env.IG_ACCESS_TOKEN;

    const jobs = [];
    if (ytKey) {
        jobs.push(youtube(ytKey).then((r) => Object.assign(out, r)).catch((err) => console.error('youtube', err.message)));
    }
    if (igToken) {
        jobs.push(instagram(igToken, process.env.IG_USER_ID).then((r) => { out.instagram = r; }).catch((err) => console.error('instagram', err.message)));
    }
    await Promise.all(jobs);

    return new Response(JSON.stringify(out), {
        headers: {
            'content-type': 'application/json; charset=utf-8',
            'cache-control': 'public, max-age=300',
            'netlify-cdn-cache-control': 'public, durable, s-maxage=3600, stale-while-revalidate=86400',
        },
    });
};

export const config = { path: '/api/stats' };
