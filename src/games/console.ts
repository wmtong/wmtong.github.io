/* The television: Super Nintendo and Genesis games from the visitor's own device. No games are included. */
import type { GameModule } from '../types';
import { frame } from './frame';
export const title = 'TV console';
const open: GameModule['default'] = (host) => frame(host, 'console.html', 'Television game console');
export default open;
