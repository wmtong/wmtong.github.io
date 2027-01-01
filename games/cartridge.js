/* The handhelds: Game Boy Advance and DS, for a game file from the visitor's own device. No games are included, and files never leave the browser. */
import { frame } from './frame.js';
export const title = 'Game Boy and DS';
export default host => frame(host, './cartridge.html', 'Game Boy Advance and DS player');
