// Which classes and talks have a podcast episode, for playing with the phone locked (src/lib/sound.ts).
import podcast from '../data/podcast.json';
export const GET = () => new Response(JSON.stringify(podcast), { headers: { 'Content-Type': 'application/json' } });
