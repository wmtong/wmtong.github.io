/* The handhelds: Game Boy Advance and DS, for a game file from the visitor's own device. No games are included, and files never leave the browser. */
import type { GameModule } from '../types';
import { frame } from './frame';
export const title = 'Game Boy and DS';
const open: GameModule['default'] = (host) => frame(host, 'cartridge.html', 'Game Boy Advance and DS player');
export default open;
