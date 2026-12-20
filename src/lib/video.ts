/** Turns a YouTube / Facebook / uploaded video URL into something we can embed. */
export function videoEmbed(url: string): { type: 'iframe' | 'file'; src: string; thumb?: string } | null {
  try {
    if (url.startsWith('/uploads/')) return { type: 'file', src: url };
    const u = new URL(url);
    if (u.protocol !== 'https:') return null;
    const host = u.hostname.replace(/^www\.|^m\./, '');
    let id = '';
    if (host === 'youtu.be') id = u.pathname.slice(1);
    else if (host === 'youtube.com') id = u.searchParams.get('v') || (u.pathname.match(/^\/(shorts|embed)\/([\w-]{6,})/)?.[2] ?? '');
    if (id && /^[\w-]{6,20}$/.test(id)) return { type: 'iframe', src: `https://www.youtube-nocookie.com/embed/${id}`, thumb: `https://i.ytimg.com/vi/${id}/hqdefault.jpg` };
    if (host === 'facebook.com' || host === 'fb.watch') return { type: 'iframe', src: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url)}&show_text=false` };
    if (/\.(mp4|webm)$/i.test(u.pathname)) return { type: 'file', src: url };
    return null;
  } catch { return null; }
}
